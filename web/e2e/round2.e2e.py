"""
Kiểm trình duyệt vòng 2 phần FE (docs/reports/danh-gia-codex-nguoi-a-vong2.md): N-07, N-11, M-07, M-10, N-06 (route liệt kê được giả lập
nếu máy chủ chưa có), kèm bố cục 360/768/1280px, mạng chậm, nhiều gia đình và nhiều tab.
Chạy từ web/ sau `npm run build`:  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/round2.e2e.py
Tự mở `next start` cổng 3459 với CSDL tạm rồi tắt đúng tiến trình đó. LAC_E2E_BASE để dùng máy chủ có sẵn. Dữ liệu giả.
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date, timedelta
from playwright.sync_api import sync_playwright

PORT = 3459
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
            time.sleep(1)
    stop_server(p); raise SystemExit("Máy chủ không lên")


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
    r = page.evaluate("""() => {
      const vis = (e) => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden'; };
      const small = [...document.querySelectorAll('button.btn, a.btn, input.input, select.input, textarea.input')].filter(vis).filter((e) => e.getBoundingClientRect().height < 44).map((e) => (e.textContent || e.className).trim().slice(0, 30));
      return { over: document.documentElement.scrollWidth - window.innerWidth, small };
    }""")
    check(f"{label}: không tràn ngang", r["over"] <= 1, f"dư {r['over']}px")
    check(f"{label}: nút/ô nhập >= 44px", not r["small"], ", ".join(r["small"][:4]))


def make_family(ctx, names, prefix="r2"):
    login = prefix + secrets.token_hex(4)
    st, _ = api(ctx, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà R2"})
    assert st == 201, st
    kids = {}
    for n in names:
        _, d = api(ctx, "POST", "/api/family/children", {"nickname": n, "age": 9})
        kids[n] = d["child"]["id"]
        for p in ("guidance", "photo", "learning_profile"):
            assert api(ctx, "PATCH", f"/api/consent/{kids[n]}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})[0] == 200
    return login, kids


def clean_dom(page):
    """HTML của body không kể script/style (RSC payload không phải nội dung hiển thị), gồm cả thuộc tính ARIA."""
    return page.evaluate("""() => { const c = document.body.cloneNode(true); c.querySelectorAll('script,style,noscript').forEach((e) => e.remove()); return c.outerHTML; }""")


def fake_deletion(child_id, scope="child_all", status="partial", rid="rq-1"):
    return {"id": rid, "child_id": child_id, "scope": scope, "status": status, "requested_at": "2026-12-22T01:00:00Z", "completed_at": None, "attempts": 1,
            "provider_confirmation": "pending", "steps": [{"step": "media", "status": "done", "error_code": None}, {"step": "tasks", "status": "failed", "error_code": "x"}]}


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()

            # ---------------- gia đình X (2 con) và gia đình Y (cô lập) ----------------
            ctx = b.new_context(viewport={"width": 390, "height": 800})
            ctx.add_init_script("try { sessionStorage.removeItem('lac-tab-identity') } catch (e) {}")  # R5-03: bài này đổi cookie bằng API sau lưng tab (mô phỏng nhập lại PIN); tab không giữ danh tính cũ
            page = ctx.new_page()
            login, kids = make_family(ctx, ["Ann", "Bo"])
            due = date.today().isoformat()
            _, t_ann = api(ctx, "POST", "/api/tasks", {"child_id": kids["Ann"], "title": "Việc riêng của Ann", "kind": "hoc", "due_date": due, "assign": True}, {"idempotency-key": secrets.token_hex(8)})

            ctxY = b.new_context(viewport={"width": 390, "height": 800})
            ctxY.add_init_script("try { sessionStorage.removeItem('lac-tab-identity') } catch (e) {}")  # R5-03: bài này đổi cookie bằng API sau lưng tab (mô phỏng nhập lại PIN); tab không giữ danh tính cũ
            pageY = ctxY.new_page()
            loginY, kidsY = make_family(ctxY, ["Yen"], "r2y")
            pageY.goto(BASE + "/phu-huynh"); pageY.wait_for_load_state("networkidle")
            check("nhiều gia đình: gia đình Y không thấy con/việc của gia đình X", pageY.get_by_text("Ann").count() == 0 and pageY.get_by_text("Việc riêng của Ann").count() == 0)

            # ---------------- N-07 feedback: phản hồi muộn sau khi đổi trẻ ----------------
            page.goto(BASE + "/phu-huynh"); page.wait_for_load_state("networkidle")
            page.evaluate("sessionStorage.setItem('lac-active-child', %s)" % json.dumps(kids["Ann"]))
            page.reload(); page.wait_for_load_state("networkidle")
            page.locator("main ul > li > button", has_text="Việc riêng của Ann").first.click()
            page.wait_for_load_state("networkidle")
            def slow_fb(route):
                time.sleep(2.5); route.continue_()
            page.route("**/api/tasks/*/feedback", slow_fb)
            page.get_by_label("Lời nhắn ngắn").fill("Cố lên con")
            page.get_by_role("button", name="Gửi lời nhắn").click()
            page.wait_for_timeout(300)
            page.get_by_role("link", name="Hôm nay").first.click()  # đi bằng liên kết: giữ nguyên bộ nhớ ứng dụng
            page.wait_for_load_state("networkidle")
            page.get_by_label("Chọn con đang xem").select_option(kids["Bo"])
            page.wait_for_timeout(4500)
            page.unroute("**/api/tasks/*/feedback")
            check("N-07: lời nhắn muộn của Ann không đưa việc của Ann vào danh sách của Bo", page.get_by_text("Việc riêng của Ann").count() == 0)
            _, srvT = api(ctx, "GET", f"/api/tasks/{t_ann['id']}")
            check("N-07: lời nhắn vẫn được máy chủ lưu cho Ann", any("Cố lên con" in f["text"] for f in srvT["feedback"]), str(srvT["feedback"]))

            # ---------------- N-07 dispute: con làm bài, phụ huynh báo sai rồi đổi trẻ khi mạng chậm ----------------
            st, _ = api(ctx, "POST", f"/api/family/children/{kids['Ann']}/session", {"ttlMinutes": 30, "purposes": ["guidance", "photo", "learning_profile"]})
            page.goto(BASE + "/hoi-bai/luyen?on=1"); page.wait_for_load_state("networkidle")
            page.get_by_role("button", name="Cộng").click(); page.wait_for_timeout(700)
            page.get_by_label("13 + 4 bằng bao nhiêu?").fill("17")
            page.get_by_role("button", name="Thử kết quả").click(); page.wait_for_timeout(1500)
            api(ctx, "POST", "/api/auth/login", {"login": login, "pin": "123456"})
            page.goto(BASE + "/phu-huynh/tien-bo?xem=thang&mang=hoc_tap&mon=lam-bai"); page.wait_for_load_state("networkidle")  # docs/28: Lịch sử nằm trong môn Toán
            page.evaluate("sessionStorage.setItem('lac-active-child', %s)" % json.dumps(kids["Ann"]))
            page.reload(); page.wait_for_load_state("networkidle")
            disputes = []
            def slow_dp(route):
                disputes.append(1); time.sleep(2.5); route.continue_()
            page.route("**/api/learning/observations/*/disputes", slow_dp)
            page.get_by_role("button", name="Xem lịch sử").click()
            page.locator("details summary", has_text="lần làm").first.click()
            page.get_by_role("button", name="Báo sai").first.click()
            page.get_by_role("button", name="Đúng, báo sai").first.click()
            page.wait_for_timeout(300)
            page.get_by_label("Chọn con đang xem").select_option(kids["Bo"])
            page.wait_for_timeout(4500)
            page.unroute("**/api/learning/observations/*/disputes")
            check("N-07: đã gửi báo sai", len(disputes) == 1, str(len(disputes)))
            check("N-07: thông báo báo sai của Ann không hiện trên màn của Bo", page.get_by_text("Đã ghi nhận. Bài này không còn được tính").count() == 0)

            # ---------------- M-07: màn sửa việc ----------------
            page.get_by_label("Chọn con đang xem").select_option(kids["Ann"]); page.wait_for_timeout(800)
            page.goto(BASE + f"/phu-huynh/viec/{t_ann['id']}"); page.wait_for_load_state("networkidle")
            page.locator("details summary", has_text="Sửa việc").click()
            far = (date.today() + timedelta(days=60)).isoformat()
            lim = (date.today() + timedelta(days=45)).isoformat()
            check("M-07: ô ngày có max đúng cửa sổ giao việc", page.get_by_label("Ngày dự kiến").get_attribute("max") == lim, str(page.get_by_label("Ngày dự kiến").get_attribute("max")))
            page.get_by_label("Ngày dự kiến").fill(far)
            page.get_by_role("button", name="Lưu thay đổi").click()
            page.wait_for_timeout(500)
            check("M-07: ngày +60 bị chặn, báo rõ lý do", page.get_by_text("Chỉ giao được trong 45 ngày tới").count() > 0)
            _, srvd = api(ctx, "GET", f"/api/tasks/{t_ann['id']}")
            check("M-07: máy chủ không nhận ngày ngoài cửa sổ", srvd["due_date"] == due, srvd["due_date"])
            page.get_by_label("Ngày dự kiến").fill(lim)
            page.get_by_role("button", name="Lưu thay đổi").click(); page.wait_for_timeout(1000)
            _, srvd = api(ctx, "GET", f"/api/tasks/{t_ann['id']}")
            check("M-07: ngày +45 lưu được", srvd["due_date"] == lim, srvd["due_date"])
            for w, h in WIDTHS:
                page.set_viewport_size({"width": w, "height": h}); page.wait_for_timeout(200)
                layout_report(page, f"sửa việc @{w}")
            page.set_viewport_size({"width": 390, "height": 800})

            # ---------------- N-06 (route liệt kê giả lập): banner, khôi phục sau tải lại, DeletionPanel ----------------
            real_list = api(ctx, "GET", "/api/consent/deletion-requests")[0]
            check("N-06: (thông tin) route liệt kê thật của máy chủ", True, f"HTTP {real_list}")
            state = {"items": [fake_deletion("child-da-an", "child_all", "partial", "rq-hidden"), fake_deletion(kids["Ann"], "media", "failed", "rq-media")]}
            def list_route(route):
                route.fulfill(status=200, content_type="application/json", body=json.dumps({"requests": state["items"]}))
            def retry_route(route):
                rid = route.request.url.split("/deletion-requests/")[1].split("/")[0]
                state["items"] = [i for i in state["items"] if i["id"] != rid]
                route.fulfill(status=200, content_type="application/json", body=json.dumps({**fake_deletion("x", "child_all", "done", rid), "status": "done", "steps": []}))
            page.route("**/api/consent/deletion-requests", list_route)
            page.route("**/api/consent/deletion-requests/*/retry", retry_route)
            page.goto(BASE + "/phu-huynh"); page.wait_for_load_state("networkidle")
            body = page.locator("main").inner_text()
            check("N-06: yêu cầu của hồ sơ đã ẩn hiện ở khu ba mẹ sau khi tải lại", "Yêu cầu xóa chưa xong" in body and "Một hồ sơ đã ẩn" in body, body[:200].replace("\n", " "))
            for w, h in WIDTHS:
                page.set_viewport_size({"width": w, "height": h}); page.wait_for_timeout(200)
                layout_report(page, f"yêu cầu xóa dang dở @{w}")
                page.screenshot(path=os.path.join(OUT, f"n06_{w}.png"), full_page=True)
            page.set_viewport_size({"width": 390, "height": 800})
            page.goto(BASE + "/phu-huynh/ho-so/du-lieu"); page.wait_for_load_state("networkidle")  # xóa dữ liệu ở màn riêng
            panel = page.locator("main").inner_text()
            check("N-06: DeletionPanel khôi phục yêu cầu 'ảnh và đề' dang dở của con đang xem", "chưa xong sau nhiều lần thử" in panel and "Thử lại" in panel, panel[-300:].replace("\n", " "))
            page.locator("li", has_text="Một hồ sơ đã ẩn").get_by_role("button", name="Thử lại").click()
            page.wait_for_timeout(800)
            check("N-06: Thử lại yêu cầu của hồ sơ đã ẩn: xong thì biến khỏi danh sách", page.locator("li", has_text="Một hồ sơ đã ẩn").count() == 0)
            page.unroute("**/api/consent/deletion-requests"); page.unroute("**/api/consent/deletion-requests/*/retry")

            # ---------------- M-10: đáp án không có trong DOM/ARIA khi đang hỏi ----------------
            api(ctx, "POST", f"/api/family/children/{kids['Ann']}/session", {"ttlMinutes": 30, "purposes": ["guidance", "photo", "learning_profile"]})
            page.goto(BASE + "/hoi-bai/luyen?on=1"); page.wait_for_load_state("networkidle")
            page.get_by_role("button", name="Cộng").click(); page.wait_for_timeout(700)  # sang bước tính kết quả
            ans = re.compile(r"(^|\D)17(\D|$)")
            leaked = []
            for lvl in range(0, 4):
                txt = re.sub(r"13 \+ 4|Gợi ý \d", "", clean_dom(page))
                if ans.search(re.sub(r"<[^>]*>", " ", txt)) or re.search(r'aria-[a-z]+="[^"]*(^|\D)17(\D|")', txt):
                    leaked.append(lvl)
                if lvl < 3:
                    page.get_by_role("button", name=re.compile("^Gợi ý")).first.click(); page.wait_for_timeout(250)
            check("M-10: mức hỏi 0-3 không có '17' trong DOM/ARIA", not leaked, f"lộ ở mức {leaked}")
            page.get_by_role("button", name="Giúp tớ").click(); page.get_by_role("button", name="Xem cách làm").click(); page.wait_for_timeout(300)
            check("M-10: chỉ sau khi bấm Xem cách làm mới hiện kết quả", ans.search(re.sub(r"<[^>]*>", " ", clean_dom(page))) is not None)

            # ---------------- N-11: dữ liệu cục bộ của phiên cũ sau 401 + biệt danh ----------------
            keys = page.evaluate("Object.keys(sessionStorage)")
            check("N-11: có khóa cục bộ gắn trẻ và epoch phiên", any(k.startswith("lac-local-v1:") and k.count(":") >= 3 for k in keys), str(keys))
            check("N-11: không còn khóa biệt danh dùng chung của tab", "lac-child-name" not in keys, str(keys))
            page.goto(BASE + "/"); page.wait_for_load_state("networkidle"); page.wait_for_timeout(600)  # trang Hỏi bài mới không còn câu chào có tên; kiểm ở Nhà
            check("N-11: biệt danh lấy từ máy chủ", page.get_by_text("Ann").count() > 0)
            api(ctx, "POST", "/api/auth/logout")  # phiên chấm dứt ở máy chủ trong khi tab vẫn còn dữ liệu cục bộ
            page.reload(); page.wait_for_load_state("networkidle"); page.wait_for_timeout(500)
            keys = page.evaluate("Object.keys(sessionStorage)")
            check("N-11: khởi động gặp 401 thì xóa mọi dữ liệu cục bộ của phiên cũ", not any(k.startswith("lac-local-v1") or k.startswith("lac-cap-guide") for k in keys), str(keys))

            # ---------------- nhiều tab + mạng chậm ----------------
            api(ctx, "POST", "/api/auth/login", {"login": login, "pin": "123456"})
            tab2 = ctx.new_page()
            page.goto(BASE + "/phu-huynh"); page.wait_for_load_state("networkidle")
            page.evaluate("sessionStorage.setItem('lac-active-child', %s)" % json.dumps(kids["Ann"]))
            tab2.goto(BASE + "/phu-huynh"); tab2.wait_for_load_state("networkidle")
            tab2.evaluate("sessionStorage.setItem('lac-active-child', %s)" % json.dumps(kids["Bo"]))
            page.reload(); page.wait_for_load_state("networkidle"); tab2.reload(); tab2.wait_for_load_state("networkidle")
            sel1 = page.get_by_label("Chọn con đang xem").input_value(); sel2 = tab2.get_by_label("Chọn con đang xem").input_value()
            check("nhiều tab: mỗi tab giữ con đang xem riêng", sel1 == kids["Ann"] and sel2 == kids["Bo"], f"{sel1} / {sel2}")
            tab2.close()
            def slow_all(route):
                time.sleep(1.2); route.continue_()
            page.route("**/api/**", slow_all)
            for w, h in WIDTHS:
                page.set_viewport_size({"width": w, "height": h})
                page.goto(BASE + "/phu-huynh/giao-viec"); page.wait_for_load_state("networkidle")
                page.get_by_role("group", name="Chọn loại việc").get_by_role("button", name="Chuẩn bị cặp").click()
                page.get_by_role("button", name="Ngày khác", exact=True).click(); page.wait_for_timeout(200)
                check(f"mạng chậm @{w}: màn giao việc hiện đủ ô", page.get_by_label("Ngày dự kiến").count() == 1)
                layout_report(page, f"giao việc (mạng chậm) @{w}")
            page.unroute("**/api/**")
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh: {OUT}")
    sys.exit(1 if fails else 0)


main()
