"""
Kiểm trình duyệt cho các sửa FE theo docs/reports/danh-gia-codex-nguoi-a.md (BL-02, BL-03, H-04, H-05, H-07, M-06, M-07, M-08).
Không thêm gói npm: dùng Playwright cho Python (pip install playwright; playwright install chromium).

Chạy (từ thư mục web/, sau khi `npm run build`):
    python e2e/review_fe.e2e.py            # tự mở `next start` trên cổng 3457 với CSDL tạm, rồi tắt đúng tiến trình đó
    LAC_E2E_BASE=http://localhost:3000 python e2e/review_fe.e2e.py   # dùng máy chủ đã chạy sẵn (CSDL tạm của bạn)
Dữ liệu giả, một gia đình tạo mới mỗi lần chạy. Ảnh chụp màn hình lưu ở LAC_E2E_OUT (mặc định thư mục tạm).
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright

PORT = 3457
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
OUT = os.environ.get("LAC_E2E_OUT") or tempfile.mkdtemp(prefix="lac-e2e-")
WIDTHS = [(360, 780), (768, 1024), (1280, 800)]
results = []


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def start_server():
    if os.environ.get("LAC_E2E_BASE"):
        return None
    env = dict(os.environ, LAC_DB=os.path.join(tempfile.mkdtemp(prefix="lac-db-"), "e2e.sqlite"), LAC_SESSION_SECRET=secrets.token_hex(32), NODE_ENV="production")
    p = subprocess.Popen(f"npx next start -p {PORT}", shell=True, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try:
            urllib.request.urlopen(BASE + "/api/health", timeout=2); return p
        except Exception:
            try:
                urllib.request.urlopen(BASE + "/", timeout=2); return p
            except Exception:
                time.sleep(1)
    p.terminate(); raise SystemExit("Máy chủ không lên")


def stop_server(p):
    if p is None:
        return
    if os.name == "nt":
        subprocess.run(f"taskkill /PID {p.pid} /T /F", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        p.terminate()


def api(ctx, method, path, body=None, headers=None):
    r = ctx.request.fetch(BASE + path, method=method, data=json.dumps(body) if body is not None else None,
                          headers={"content-type": "application/json", **(headers or {})})
    try: data = r.json()
    except Exception: data = None
    if r.status < 300 and path in ("/api/auth/register", "/api/auth/login"):
        sync_pin_flag(ctx)
    return r.status, data


def sync_pin_flag(ctx):
    """R9-04: cờ PIN của tab gắn với gia đình + hạn phiên của cookie ba mẹ ({familyId, epoch}); bài này không kiểm PIN nên đặt cờ đúng định dạng
    mỗi khi cookie ba mẹ đổi (đăng ký/đăng nhập bằng API). Init-script đặt SAU ghi đè cái trước, nên luôn khớp cookie hiện tại."""
    r = ctx.request.fetch(BASE + "/api/auth/me", method="GET")
    if r.status != 200:
        return
    me = r.json()
    if me.get("role") != "parent":
        return
    flag = json.dumps({"familyId": me["familyId"], "epoch": me["expiresAt"]})
    ctx.add_init_script("try { sessionStorage.setItem('lac-tab-pin', %s) } catch (e) {}" % json.dumps(flag))


def layout_report(page, label):
    """Không tràn ngang; nút/ô nhập chính cao >= 44px; chữ đoạn văn >= 16px."""
    r = page.evaluate("""() => {
      const vis = (e) => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden'; };
      const small = [...document.querySelectorAll('button.btn, a.btn, input.input, select.input, textarea.input')].filter(vis).filter((e) => e.getBoundingClientRect().height < 44).map((e) => (e.textContent || e.className).trim().slice(0, 30));
      const tiny = [...document.querySelectorAll('main p:not(.small):not(.muted):not(.role-banner), main label')].filter(vis).filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16).map((e) => e.textContent.trim().slice(0, 30));
      return { over: document.documentElement.scrollWidth - window.innerWidth, small, tiny };
    }""")
    check(f"{label}: không tràn ngang", r["over"] <= 1, f"dư {r['over']}px")
    check(f"{label}: nút/ô nhập >= 44px", not r["small"], ", ".join(r["small"][:4]))
    check(f"{label}: chữ chính >= 16px", not r["tiny"], ", ".join(r["tiny"][:4]))


ANN_PROBLEM = "Hà có 15 kẹo, Hà cho bạn 6 kẹo. Hà còn mấy kẹo?"
ANN_DRAFT = "Chữ nháp riêng của Ann chưa gửi"
BAG_ITEMS = "main section[aria-label='Cặp ngày mai'] button[aria-pressed]"  # lúc hỏi môn, nút môn cũng khớp: kiểm thêm data-testid=bag


def bag_state(page):
    """(chữ trong trang Soạn cặp, số món đã vào cặp, có đang hỏi môn không)."""
    page.goto(BASE + "/chuan-bi-cap"); page.wait_for_load_state("networkidle"); page.wait_for_timeout(1500)
    return (page.locator("main").last.inner_text(), page.locator(BAG_ITEMS + "[aria-pressed=true]").count(), page.get_by_role("button", name="Nghỉ học").count() == 1)


def history(page):
    """Mở Khu vườn > "Xem lại" (nếu có) và mọi nhóm bên trong. Trả (chữ cả trang, số bài Toán xem lại được)."""
    page.goto(BASE + "/tien-bo/vuon"); page.wait_for_load_state("networkidle"); page.wait_for_timeout(2000)
    if page.get_by_role("button", name="Xem lại", exact=True).count():
        page.get_by_role("button", name="Xem lại", exact=True).click(); page.wait_for_timeout(500)
        page.evaluate("() => document.querySelectorAll('#lich-su-chi-tiet details').forEach((d) => { d.open = true })")
        closed = page.locator("#lich-su-chi-tiet button[aria-expanded=false]")
        while closed.count():
            closed.first.click(); page.wait_for_timeout(200)
    return page.locator("main").last.text_content(), page.locator("#lich-su-chi-tiet article").count()


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get('LAC_E2E_CHROME')  # đường dẫn chrome nếu bản Playwright chưa tải đúng phiên
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            ctx = b.new_context(viewport={"width": 1280, "height": 800})
            page = ctx.new_page()
            login = "e2e" + secrets.token_hex(4); pin = "123456"
            st, _ = api(ctx, "POST", "/api/auth/register", {"login": login, "pin": pin, "familyName": "Nhà E2E"})
            check("đăng ký gia đình", st == 201, str(st))
            kids = {}
            for name in ("Ann", "Bo"):
                st, d = api(ctx, "POST", "/api/family/children", {"nickname": name, "age": 9})
                kids[name] = d["child"]["id"]
                for purpose in ("guidance", "photo", "learning_profile"):
                    s2, _ = api(ctx, "PATCH", f"/api/consent/{kids[name]}", {"purpose": purpose, "status": "granted", "policy_version": "p0.1"})
                    assert s2 == 200, s2
            from datetime import date, timedelta
            due30 = (date.today() + timedelta(days=30)).isoformat()
            st, t = api(ctx, "POST", "/api/tasks", {"child_id": kids["Ann"], "title": "Việc của Ann tháng sau", "kind": "hoc", "due_date": due30, "assign": True}, {"idempotency-key": secrets.token_hex(8)})
            check("tạo việc ngày +30", st in (200, 201), str(st))

            # Responsive: các màn phụ huynh đã sửa
            for w, h in WIDTHS:
                page.set_viewport_size({"width": w, "height": h})
                for path in ("/phu-huynh", "/phu-huynh/giao-viec", "/phu-huynh/ho-so", "/phu-huynh/giao-may"):
                    page.goto(BASE + path); page.wait_for_load_state("networkidle")
                    layout_report(page, f"{path} @{w}")
                    page.screenshot(path=os.path.join(OUT, f"{path.strip('/').replace('/', '_')}_{w}.png"), full_page=True)

            page.set_viewport_size({"width": 1280, "height": 800})
            # M-07: việc +30 ngày vẫn hiện trong danh sách sau khi tải lại
            # (Giao diện mới: Hôm nay chỉ liệt kê việc của NGÀY đang xem; việc +30 xem bằng ngày đó, vẫn nằm trong cửa sổ đã tải.)
            page.goto(BASE + "/phu-huynh?ngay=" + due30); page.wait_for_load_state("networkidle"); page.wait_for_timeout(1200)
            check("M-07: việc ngày +30 hiện trong danh sách của ngày đó sau khi tải lại", page.get_by_text("Việc của Ann tháng sau").count() > 0)

            # BL-02: tắt quyền ảnh qua UI phải đi PATCH /api/consent/:id
            page.goto(BASE + "/phu-huynh/ho-so"); page.wait_for_load_state("networkidle")
            seen = []
            page.on("request", lambda r: seen.append((r.method, r.url.replace(BASE, ""))) if "/consent" in r.url else None)
            page.get_by_role("switch", name=re.compile("Đọc ảnh")).click()
            page.wait_for_timeout(800)
            check("BL-02: tắt quyền gọi PATCH /api/consent/:id", any(m == "PATCH" and p.startswith("/api/consent/") for m, p in seen), str(seen))
            check("BL-02: không gọi PUT .../consents", not any(m == "PUT" for m, _ in seen))
            st, d = api(ctx, "GET", f"/api/consent/{kids['Ann']}")
            photo = [x for x in d["purposes"] if x["purpose"] == "photo"][0]["status"]
            check("BL-02: máy chủ ghi revoked", photo == "revoked", photo)
            check("BL-02: công tắc đồng ý hiện đúng trạng thái tắt", page.get_by_role("switch", name=re.compile("Đọc ảnh")).get_attribute("aria-checked") == "false")
            page.get_by_role("switch", name=re.compile("Đọc ảnh")).click(); page.wait_for_timeout(800)

            # H-07: xóa hồ sơ tiến bộ gọi API thật
            page.on("request", lambda r: seen.append((r.method, r.url.replace(BASE, ""))) if "deletion" in r.url else None)
            page.goto(BASE + "/phu-huynh/ho-so/du-lieu"); page.wait_for_load_state("networkidle")  # xóa dữ liệu nằm ở màn riêng
            page.get_by_role("button", name="Xóa hồ sơ tiến bộ").click()
            page.get_by_role("button", name="Xác nhận xóa hồ sơ tiến bộ").click()
            page.wait_for_timeout(1500)
            check("H-07: gọi POST .../deletion-requests", any(m == "POST" and "deletion-requests" in p for m, p in seen), str([s for s in seen if "deletion" in s[1]]))
            body = page.locator("main").inner_text()
            check("H-07: giao diện báo trạng thái xóa thật", ("Đã xóa hồ sơ tiến bộ trên máy chủ" in body) or ("một phần" in body) or ("Đang xóa" in body), body[-300:].replace("\n", " ")); page.screenshot(path=os.path.join(OUT, "H07.png"), full_page=True)

            # H-05: đăng xuất lỗi mạng không được báo như đã đăng xuất
            page.goto(BASE + "/phu-huynh"); page.wait_for_load_state("networkidle")
            page.route("**/api/auth/logout", lambda r: r.abort())
            page.get_by_role("button", name="Menu").click(); page.get_by_role("button", name="Đăng xuất").click()
            page.wait_for_timeout(1500)
            check("H-05: lỗi mạng -> báo chưa đăng xuất, ở lại trang", page.get_by_text("chưa đăng xuất").count() > 0 and "/dang-nhap" not in page.url, page.url)
            page.unroute("**/api/auth/logout")
            page.get_by_role("button", name="Menu").click(); page.get_by_role("button", name="Đăng xuất").click()
            page.wait_for_url("**/dang-nhap**", timeout=8000)
            check("H-05: thử lại được, đăng xuất thật", "/dang-nhap" in page.url)

            # H-04: phản hồi muộn của Ann không ghi đè khi đã chuyển sang Bo
            api(ctx, "POST", "/api/auth/login", {"login": login, "pin": pin})
            due0 = date.today().isoformat()
            api(ctx, "POST", "/api/tasks", {"child_id": kids["Ann"], "title": "Việc hôm nay của Ann", "kind": "hoc", "due_date": due0, "assign": True}, {"idempotency-key": secrets.token_hex(8)})
            page.goto(BASE + "/phu-huynh"); page.wait_for_load_state("networkidle")
            page.evaluate("sessionStorage.setItem('lac-active-child', %s)" % json.dumps(kids["Ann"]))
            page.reload(); page.wait_for_load_state("networkidle")
            check("H-04: Ann đang hiện việc của Ann", page.get_by_text("Việc hôm nay của Ann").count() > 0)
            def slow(route):
                if f"child_id={kids['Ann']}" in route.request.url:
                    time.sleep(2.5)
                route.continue_()
            page.route("**/api/tasks?*", slow)
            page.evaluate("window.dispatchEvent(new Event('focus'))")  # kích hoạt tải lại việc của Ann (chậm)
            page.wait_for_timeout(200)
            page.get_by_label("Chọn con đang xem").select_option(kids["Bo"])
            page.wait_for_timeout(4500)
            check("H-04: việc của Ann không lẫn sang Bo", page.get_by_text("Việc hôm nay của Ann").count() == 0)
            page.unroute("**/api/tasks?*")

            # BL-03 + M-08 + M-06 với phiên trẻ
            def hand_over(name):
                page.goto(BASE + "/phu-huynh/giao-may?cach=chung"); page.wait_for_load_state("networkidle")
                if page.locator("select.input").count(): page.locator("select.input").first.select_option(kids[name]) if False else None
                page.get_by_role("button", name=f"Giao máy cho {name}").click()
                page.wait_for_url(BASE + "/", timeout=8000)

            page.goto(BASE + "/phu-huynh/giao-may?cach=chung"); page.wait_for_load_state("networkidle")
            page.get_by_label("Con nào dùng máy?").select_option(kids["Ann"])
            page.get_by_role("button", name="Giao máy cho Ann").click()
            page.wait_for_url(BASE + "/", timeout=8000)
            # docs/32: bỏ "Tập thử". Cách ly BL-03 kiểm trên dữ liệu còn gắn từng bé: cặp đã soạn, "Xem lại" ở Khu vườn, chữ đang gõ.
            page.goto(BASE + "/chuan-bi-cap"); page.wait_for_load_state("networkidle"); page.wait_for_timeout(1200)
            if page.get_by_role("button", name="Toán", exact=True).count():
                page.get_by_role("button", name="Toán", exact=True).click()
                page.get_by_role("button", name="Xong", exact=True).click(); page.wait_for_timeout(1200)
            has_bag = page.locator(BAG_ITEMS).count() > 0  # mai là Chủ nhật thì không có đồ để soạn
            if has_bag:
                page.locator(BAG_ITEMS).first.click(); page.wait_for_timeout(1500)
                check("BL-03: Ann đã bỏ một món vào cặp", bag_state(page)[1] == 1)
            else:
                print("BỎ QUA phần cặp: mai nghỉ học")
            page.goto(BASE + "/hoi-bai/luyen?go=1"); page.wait_for_load_state("networkidle"); page.wait_for_timeout(1000)
            page.locator("textarea").fill(ANN_PROBLEM)
            page.get_by_role("button", name="Xong", exact=True).click(); page.wait_for_timeout(2000)
            page.get_by_role("button", name="Bỏ qua").click(); page.wait_for_timeout(700)
            page.get_by_role("button", name="Trừ").click(); page.wait_for_timeout(1500)
            page.get_by_role("button", name="Dừng", exact=True).click(); page.wait_for_timeout(1000)
            text, n_hist = history(page)
            check("BL-03: Ann xem lại được bài vừa làm (mục trên máy và trên máy chủ)", "Hà có 15 kẹo" in text and n_hist >= 1, f"{n_hist} bài")
            page.goto(BASE + "/hoi-bai/luyen?go=1"); page.wait_for_load_state("networkidle"); page.wait_for_timeout(1000)
            page.locator("textarea").fill(ANN_DRAFT)
            keys = page.evaluate("Object.keys(sessionStorage)")
            check("BL-03: khóa lưu gắn với trẻ", all(":" in k for k in keys if k.startswith("lac-local-v1") or k.startswith("lac-cap-guide")) and any(kids["Ann"] in k for k in keys), str(keys))
            check("BL-03: không còn khóa dùng chung cũ", "lac-local-v1" not in keys and "lac-cap-guide" not in keys)
            # trả máy: phải xóa dữ liệu của Ann
            page.goto(BASE + "/"); page.wait_for_load_state("networkidle")  # BE02: nút Trả máy nằm ở đầu Nhà
            page.locator("button.handback").first.click()
            page.wait_for_url("**/dang-nhap**", timeout=8000)
            keys = page.evaluate("Object.keys(sessionStorage)")
            check("BL-03: trả máy xóa dữ liệu cục bộ của trẻ", not any(k.startswith("lac-local-v1") or k.startswith("lac-cap-guide") for k in keys), str(keys))
            # Bo không thấy phiên của Ann
            api(ctx, "POST", "/api/auth/login", {"login": login, "pin": pin})
            page.goto(BASE + "/phu-huynh/giao-may?cach=chung"); page.wait_for_load_state("networkidle")
            page.get_by_label("Con nào dùng máy?").select_option(kids["Bo"])
            # M-08: tải việc lỗi lúc giao máy -> con thấy lỗi + Thử lại, không phải "chưa giao việc"
            page.route("**/api/tasks?*", lambda r: r.abort())
            page.get_by_role("button", name="Giao máy cho Bo").click()
            page.wait_for_url(BASE + "/", timeout=15000)
            page.goto(BASE + "/viec-hom-nay") if False else None
            page.wait_for_timeout(3000)
            page.get_by_role("link", name="Việc hôm nay").first.click() if page.get_by_role("link", name="Việc hôm nay").count() else page.goto(BASE + "/viec-hom-nay")
            page.wait_for_timeout(1500)
            txt = page.locator("main").inner_text()
            check("M-08: tải việc lỗi -> báo lỗi, không báo 'chưa giao việc'", ("chưa tải được" in txt) and ("chưa giao việc nào" not in txt), txt[:500].replace("\n", " "))
            page.screenshot(path=os.path.join(OUT, "M08.png"), full_page=True)
            page.unroute("**/api/tasks?*")
            page.get_by_role("button", name="Thử lại").first.click(); page.wait_for_timeout(1500)
            txt = page.locator("main").inner_text()
            check("M-08: bấm Thử lại thì tải lại được", "chưa tải được" not in txt, txt[:100].replace("\n", " "))
            text, packed, asking = bag_state(page)
            no_bag = page.get_by_test_id("bag").count() == 0
            check("BL-03: Bo không thấy cặp của Ann (đang được hỏi môn từ đầu, không món nào trong cặp)", (asking and no_bag and packed == 0) if has_bag else packed == 0, f"{packed} món; hỏi môn={asking}")
            text, n_hist = history(page)
            check("BL-03: Bo không thấy bài hay lịch sử của Ann ở Khu vườn", "Hà có 15 kẹo" not in text and ANN_DRAFT not in text and n_hist == 0, f"{n_hist} bài; {text[:120]}")
            page.goto(BASE + "/hoi-bai/luyen?go=1"); page.wait_for_load_state("networkidle"); page.wait_for_timeout(1000)
            check("BL-03: Bo không thấy chữ Ann đang gõ", page.locator("textarea").count() == 1 and page.locator("textarea").input_value() == "" and "Hà có 15 kẹo" not in page.content())
            keys = page.evaluate("Object.keys(sessionStorage)")
            check("BL-03: phiên của Bo không còn khóa nào mang mã của Ann", not any(kids["Ann"] in k for k in keys), str(keys))
            # quay lại Ann: dữ liệu của Ann vẫn còn (cách ly, không phải xóa nhầm)
            page.goto(BASE + "/"); page.wait_for_load_state("networkidle")
            page.locator("button.handback").first.click()
            page.wait_for_url("**/dang-nhap**", timeout=8000)
            api(ctx, "POST", "/api/auth/login", {"login": login, "pin": pin})
            page.goto(BASE + "/phu-huynh/giao-may?cach=chung"); page.wait_for_load_state("networkidle")
            page.get_by_label("Con nào dùng máy?").select_option(kids["Ann"])
            page.get_by_role("button", name="Giao máy cho Ann").click()
            page.wait_for_url(BASE + "/", timeout=8000)
            if has_bag:
                check("BL-03: trở lại Ann thì cặp của Ann vẫn còn", bag_state(page)[1] == 1)
            text, n_hist = history(page)
            check("BL-03: trở lại Ann thì bài Toán đã lưu trên máy chủ vẫn xem lại được", n_hist >= 1 and ANN_DRAFT not in text, f"{n_hist} bài")
            # M-06 chạy tiếp trong phiên của Bo như trước
            page.goto(BASE + "/"); page.wait_for_load_state("networkidle")
            page.locator("button.handback").first.click()
            page.wait_for_url("**/dang-nhap**", timeout=8000)
            api(ctx, "POST", "/api/auth/login", {"login": login, "pin": pin})
            page.goto(BASE + "/phu-huynh/giao-may?cach=chung"); page.wait_for_load_state("networkidle")
            page.get_by_label("Con nào dùng máy?").select_option(kids["Bo"])
            page.get_by_role("button", name="Giao máy cho Bo").click()
            page.wait_for_url(BASE + "/", timeout=8000)

            # M-06: mở bài ôn lỗi không được tự gọi lại vô hạn
            calls = []
            page.route("**/api/media/problems", lambda r: (calls.append(1), r.abort())[1])
            page.goto(BASE + "/hoi-bai/luyen?on=1"); page.wait_for_timeout(6000)
            n = len(calls)
            page.wait_for_timeout(3000)
            check("M-06: không tự lặp request khi lỗi", len(calls) == n and n <= 4, f"{n} -> {len(calls)}")
            check("M-06: có nút Thử lại thủ công", page.get_by_role("button", name="Thử lại").count() > 0)
            for w, h in WIDTHS:
                page.set_viewport_size({"width": w, "height": h}); page.wait_for_timeout(200)
                layout_report(page, f"/hoi-bai(lỗi) @{w}")
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh: {OUT}")
    sys.exit(1 if fails else 0)


main()
