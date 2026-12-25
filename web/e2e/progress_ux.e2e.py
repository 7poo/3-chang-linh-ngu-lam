"""
Kiểm trình duyệt màn Tiến bộ của ba mẹ (docs/27: bốn góc nhìn) và vài ca của bé "Của tớ" mà e2e/cua_to.e2e.py chưa phủ (trống, tắt quyền, 1280, thanh dưới).
Có LAC_E2E_BASE thì dùng máy chủ đang chạy (phải dùng CSDL tạm vừa seed). Dữ liệu GIẢ từ `npm run seed:demo` (CSDL tạm).
Chạy từ web/ sau `npm run build`:
  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/progress_ux.e2e.py
Tự seed CSDL tạm, mở `next start` cổng 3482 rồi tắt đúng tiến trình đó. Ảnh lưu ở docs/reports/ux-it-chu-sau/.
Ca: ngân sách chữ, chiều cao, số đếm khớp, chạm cột/mầm, lọc phép tính, thiếu dữ liệu (API giả), thu hồi quyền, đổi trẻ bỏ phản hồi muộn.
Từ docs/28, docs/29: màn đầu là cuốn sổ (tháng); biểu đồ docs/27 nằm trong môn Toán (MATH) và Kĩ năng (LIVING).
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright
from _wordcount import count_words  # bộ đếm chữ chuẩn dùng chung (docs/23, bảng kiểm)

PORT = 3482
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.abspath(os.path.join(HERE, ".."))
SHOTS = os.environ.get("LAC_E2E_OUT") or os.path.abspath(os.path.join(HERE, "..", "..", "docs", "reports", "ux-it-chu-sau"))
LOGIN, PIN, CHILD = "demo-phuhuynh", "246810", "demo-child"
VINE = "[aria-label='Kệ của tớ']"
OPEN = "document.querySelectorAll('#lich-su-hanh-trinh details[data-fold]').forEach((d) => d.open = true)"
# mọi dấu trên đường dấu chân, kể cả số "+n" đã gấp
MARKS = """() => document.querySelectorAll('button[data-obs]').length + [...document.querySelectorAll('[data-kind] button')].filter((b) => /^\\+\\d+$/.test(b.innerText)).reduce((a, b) => a + Number(b.innerText.slice(1)), 0)"""
# docs/29 mục 9: đếm từ giao diện trong nội dung trang, không tính lời người dùng viết; số ngày trên lịch không phải từ.
BOOK_WORDS = r"""() => { const m = document.querySelector('main, .main').cloneNode(true); const w = document.createElement('div'); document.body.appendChild(w); w.appendChild(m);
  m.querySelectorAll('[data-user-text], .sr-only, select').forEach((e) => e.remove()); const t = m.innerText; w.remove(); return t.split(/\s+/).filter((x) => /\p{L}/u.test(x)).length; }"""
results = []
BOOK = "/phu-huynh/tien-bo"
MATH = BOOK + "?xem=thang&mang=hoc_tap&mon=lam-bai"
LIVING = BOOK + "?xem=thang&mang=ki_nang&mon=viec"
URLS = {"study": (MATH, "Kiến thức"), "effort": (MATH, "Khi gặp khó"), "living": (LIVING, "Nếp tự lập"), "balance": (LIVING, "Cân bằng")}


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def start_server():
    if os.environ.get("LAC_E2E_BASE"):
        return None
    db = os.path.join(tempfile.mkdtemp(prefix="lac-prog-"), "e2e.sqlite")
    env = dict(os.environ, LAC_DB=db, LAC_SESSION_SECRET=secrets.token_hex(32))
    env.pop("NODE_ENV", None)
    subprocess.run("node scripts/seed-demo.ts", shell=True, cwd=WEB, env=env, check=True, stdout=subprocess.DEVNULL)
    env["NODE_ENV"] = "production"
    p = subprocess.Popen(f"npx next start -p {PORT}", shell=True, cwd=WEB, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try:
            urllib.request.urlopen(BASE + "/api/health", timeout=2); return p
        except Exception:
            time.sleep(1)
    stop_server(p); raise SystemExit("Máy chủ không lên")


def stop_server(p):
    if p is None: return
    if os.name == "nt": subprocess.run(f"taskkill /PID {p.pid} /T /F", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else: p.terminate()


def api(ctx, method, path, body=None):
    r = ctx.request.fetch(BASE + path, method=method, data=json.dumps(body) if body is not None else None, headers={"content-type": "application/json"})
    try: data = r.json()
    except Exception: data = None
    return r.status, data



HEIGHT = """() => Math.max(document.documentElement.scrollHeight, ...Array.from(document.querySelectorAll('.main, main')).map(e => e.scrollHeight))"""


def go(page, path, wait=1200):
    page.goto(BASE + path); page.wait_for_load_state("networkidle"); page.wait_for_timeout(wait)


def overflow(page):
    return page.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth + 1")


def shot(page, name):
    os.makedirs(SHOTS, exist_ok=True)
    w = page.viewport_size["width"]; h = page.viewport_size["height"]
    page.screenshot(path=os.path.join(SHOTS, f"{name}-{w}x{h}.png"), full_page=False)
    page.add_style_tag(content=".parent-nav{position:static !important}")
    page.screenshot(path=os.path.join(SHOTS, f"{name}-{w}x{h}-full.png"), full_page=True)


def grant(ctx, status):
    return api(ctx, "PATCH", f"/api/consent/{CHILD}", {"purpose": "learning_profile", "status": status, "policy_version": "p0.1"})[0]


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            ctx = b.new_context(viewport={"width": 390, "height": 844})
            assert api(ctx, "POST", "/api/auth/login", {"login": LOGIN, "pin": PIN})[0] == 200
            _, prof = api(ctx, "GET", f"/api/learning/{CHILD}/profile?domain=math")
            entries = {h["observation_id"]: h["local_day"] for t in prof["tracks"] for h in t["history"]}
            check("Dữ liệu demo có lịch sử học (nhiều lượt, nhiều ngày)", len(entries) >= 5 and len(set(entries.values())) >= 2, f"{len(entries)} lượt / {len(set(entries.values()))} ngày")
            page = ctx.new_page()

            # ---------- ba mẹ ----------
            go(page, "/phu-huynh/tien-bo", 2200)
            if page.locator("input[type=password]").count() == 0 and page.get_by_role("link", name="Nhập mã PIN").count():
                page.get_by_role("link", name="Nhập mã PIN").click(); page.wait_for_timeout(800)
            if page.locator("input[type=password]").count():
                page.locator("input").first.fill(LOGIN); page.locator("input[type=password]").first.fill(PIN)
                page.get_by_role("button", name="Đăng nhập").last.click(); page.wait_for_timeout(2500)
                go(page, "/phu-huynh/tien-bo", 2200)

            import datetime
            def since(n): return [d for d in entries.values() if d >= (datetime.date.today() - datetime.timedelta(days=n - 1)).isoformat()]
            w, h = count_words(page)["ui_words"], page.evaluate(HEIGHT)
            check("PH Tiến bộ 390x844: ≤90 từ nội dung ở Tháng (docs/29 mục 9; trừ 8 chữ thanh điều hướng)", page.evaluate(BOOK_WORDS) <= 90, f"{page.evaluate(BOOK_WORDS)} từ")
            switch = page.get_by_role("group", name="Xem theo").bounding_box()
            check("PH Tiến bộ: chọn Ngày/Tháng/Năm nằm trong màn đầu; đủ sáu ngăn mảng", switch["y"] + switch["height"] < 844 and page.locator("[data-door]").count() == 6, str(switch))
            check("PH Tiến bộ: không thẻ bước lặp mặc định, không chữ 'Chưa đủ dữ liệu', không biểu đồ Toán ở màn đầu", "Chưa đủ dữ liệu" not in page.inner_text("body") and page.locator("details, button[data-obs]").count() == 0)
            shot(page, "ph-tien-bo")
            go(page, MATH, 1800)
            check("PH Kiến thức: có đường dấu chân và nút 7/28 ngày", page.locator("button[data-obs]").count() > 0 and page.get_by_role("button", name="7 ngày").count() == 1)
            check("Số đếm khớp: số dấu (kể cả phần gấp) = số lần làm 7 ngày trong dữ liệu", page.evaluate(MARKS) == len(since(7)), f"{page.evaluate(MARKS)} / {len(since(7))}")
            shot(page, "ph-hoc-tap")
            mark = page.locator("button[data-obs]").first
            oid = mark.get_attribute("data-obs"); box = mark.bounding_box()
            mark.click(); page.wait_for_timeout(300)
            check("Chạm dấu (≥44 px) mở đúng lần làm đó", box["width"] >= 44 and box["height"] >= 44 and page.locator("[role=dialog] li[data-obs]").count() == 1 and page.locator(f"[role=dialog] li[data-obs='{oid}']").count() == 1, str(box))
            page.keyboard.press("Escape"); page.wait_for_timeout(200)
            names = page.locator("[data-kind] h3").all_inner_texts()
            order = ["Cộng", "Trừ", "Nhân", "Chia", "Chọn phép tính"]
            check("Hàng theo dạng bài, thứ tự cố định, không xếp hạng", names == [n for n in order if n in names] and len(names) >= 3, str(names))
            check("Mỗi hàng có dòng mô tả sự kiện, không phần trăm", all(re.search(r"Còn ít bài|3 bài gần đây: ", r.inner_text()) for r in page.locator("[data-kind]").all()) and "%" not in page.inner_text("main"))
            page.get_by_role("button", name="28 ngày").click(); page.wait_for_timeout(500)
            check("Chọn 28 ngày: đủ dấu của 28 ngày, trang không tràn ngang", page.evaluate(MARKS) == len(since(28)) and not overflow(page), f"{page.evaluate(MARKS)} / {len(since(28))}")
            check("Kiến thức 28 ngày ≤1300 px", page.evaluate(HEIGHT) <= 1300, f"{page.evaluate(HEIGHT)}px")
            shot(page, "ph-tien-bo-28")
            page.get_by_role("button", name="7 ngày").click()
            page.get_by_role("button", name="Xem lịch sử").click(); page.wait_for_timeout(400)
            groups = page.locator("details[class*=grp]")
            check("Lịch sử: nhóm theo phép tính, gập mặc định", groups.count() >= 1 and all(not g.get_attribute("open") for g in groups.all()) and page.locator("details[class*=grp] article:visible").count() == 0)
            heads = " | ".join(page.locator("details[class*=grp] summary").all_inner_texts())
            check("Lịch sử có đủ bốn phép, gồm Chia", all(n in heads for n in ("Cộng", "Trừ", "Nhân", "Chia")), heads)
            groups.first.locator("summary").click(); page.wait_for_timeout(200)
            check("Lịch sử: mở nhóm thấy lượt có nút Báo sai", page.locator("details[class*=grp][open] article").count() >= 1 and page.get_by_role("button", name="Báo sai").count() >= 1)
            shot(page, "ph-tien-bo-lich-su")
            page.get_by_role("button", name="Chi tiết: Về cuốn sổ này").click(); page.wait_for_timeout(300)
            check("ⓘ: giải thích nằm trong bảng trượt, đóng bằng Escape", page.locator("[role=dialog]").count() == 1 and "Không phải điểm" in page.locator("[role=dialog]").inner_text())
            page.keyboard.press("Escape"); page.wait_for_timeout(200)
            check("ⓘ: đóng rồi trả tiêu điểm về nút", "Chi tiết" in (page.evaluate("document.activeElement.getAttribute('aria-label')") or ""))

            for vw, vh, nm in [(360, 780, "ph-360"), (1280, 800, "ph-1280")]:
                page.set_viewport_size({"width": vw, "height": vh}); go(page, BOOK, 1500)
                check(f"PH Sổ {vw}: không tràn", not overflow(page))
                go(page, MATH, 1500)
                check(f"PH Tiến bộ {vw}x{vh}: không tràn ngang, có đường dấu chân", not overflow(page) and page.locator("button[data-obs]").count() > 0, f"{page.evaluate(HEIGHT)}px")
                shot(page, nm)
            page.set_viewport_size({"width": 390, "height": 844})
            # chữ 200%: cả bốn mục không tràn ngang
            for key in ["study", "effort", "living", "balance"]:
                url, title = URLS[key]
                go(page, url, 1500)
                page.add_style_tag(content="html{font-size:200% !important} body{font-size:2rem !important}")
                page.wait_for_timeout(300)
                check(f"200% trước khi chuyển sang {key}: không tràn ngang", not overflow(page))
                page.get_by_role("group", name="Góc nhìn").get_by_role("button", name=title).click(); page.wait_for_timeout(400)
                check(f"200% mục {key}: không tràn ngang", not overflow(page))

            # trạng thái thiếu dữ liệu (API giả): chưa có hoạt động, ít hoạt động
            empty = dict(prof, tracks=[])
            page.route("**/api/learning/*/profile**", lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(empty)))
            go(page, MATH, 1500)
            no_math = page.locator("button[data-obs]").count() == 0 and "Chưa có bài Toán" in page.inner_text("main")
            go(page, LIVING, 1500)
            check("Không Toán nhưng có việc: Kĩ năng hiện lịch việc, Toán không biểu đồ", no_math and page.locator("[aria-label='Lịch việc'] [data-day]").count() > 0)
            page.route("**/api/tasks?from*", lambda r: r.fulfill(status=200, content_type="application/json", body='{"tasks":[]}'))
            go(page, MATH, 1500)
            check("Trống cả hai: hình mầm, không biểu đồ, không nút lịch sử rỗng", page.locator("img[src*='seed']").count() == 1 and "Chưa có bài Toán" in page.inner_text("body") and page.locator("button[data-obs], [data-path], [data-branch], #open-history").count() == 0)
            page.unroute("**/api/tasks?from*")
            shot(page, "ph-tien-bo-chua-co")
            few = json.loads(json.dumps(prof)); keep = None
            for t in few["tracks"]:
                if t["history"] and keep is None and t["track_id"].startswith("CALC"): keep = t
            keep["history"] = sorted(keep["history"], key=lambda h: h["local_day"])[-1:]
            few["tracks"] = [keep]
            page.unroute("**/api/learning/*/profile**")
            page.route("**/api/learning/*/profile**", lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(few)))
            go(page, MATH, 1500)
            page.get_by_role("button", name="28 ngày").click(); page.wait_for_timeout(300)
            check("Ít hoạt động: một dấu thật, 'Còn ít bài', không kết luận xu hướng", page.locator("button[data-obs]").count() == 1 and "Còn ít bài" in page.inner_text("main") and "xu hướng" not in page.inner_text("body"))
            shot(page, "ph-tien-bo-it")
            page.unroute("**/api/learning/*/profile**")

            # ---------- bé ----------
            st, _ = api(ctx, "POST", f"/api/family/children/{CHILD}/session", {"ttlMinutes": 30, "purposes": ["guidance", "photo", "learning_profile"]})
            check("Cấp phiên máy chung cho bé", st in (200, 201), str(st))
            kid = ctx.new_page()
            go(kid, "/tien-bo", 2200)
            last = kid.get_by_role("link", name=re.compile("Lạc là AI"))  # docs/32: liên kết cuối trang còn "Lạc là AI"; Tìm người lớn lên đầu trang
            nav_top = kid.evaluate("document.querySelector('nav.rail').getBoundingClientRect().top")
            kid.evaluate("() => { window.scrollTo(0, document.body.scrollHeight); document.querySelectorAll('main,.main').forEach((e) => e.scrollTop = e.scrollHeight) }")
            lastlink = last.bounding_box()
            adult = kid.get_by_role("link", name="Tìm người lớn", exact=True)
            check("Bé: liên kết cuối không bị thanh dưới che, đầu trang có Tìm người lớn", lastlink["y"] + lastlink["height"] <= nav_top + 1 and adult.count() == 1, f"{lastlink['y'] + lastlink['height']:.0f} <= {nav_top:.0f}")
            go(kid, "/tien-bo/vuon", 1800)  # docs/32 6.7: lịch sử là khối gập "Xem lại" trong Khu vườn
            xem = kid.get_by_role("button", name="Xem lại", exact=True)
            xem.click(); kid.wait_for_timeout(400)
            check("Xem lại của bé: mở ra danh sách tại chỗ", xem.get_attribute("aria-expanded") == "true" and kid.locator("#lich-su-chi-tiet details").count() > 0)
            shot(kid, "be-lich-su")
            for vw, vh, nm in [(1280, 800, "be-1280")]:
                kid.set_viewport_size({"width": vw, "height": vh}); go(kid, "/tien-bo", 1500)
                check(f"Bé {vw}x{vh}: không tràn ngang", not overflow(kid))
                shot(kid, nm)
            kid.set_viewport_size({"width": 390, "height": 844})
            # chưa có hoạt động của bé (API giả)
            kid.route("**/api/learning/*/profile**", lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(empty)))
            kid.route("**/api/tasks?**", lambda r: r.fulfill(status=200, content_type="application/json", body='{"tasks":[]}'))
            go(kid, "/tien-bo/vuon", 1500)
            check("Bé chưa có hoạt động: không việc hay bài giả trên kệ, không vòng/cột giả", kid.locator(f"{VINE} button[data-type=task], {VINE} button[data-type=lesson]").count() == 0 and kid.locator("[data-cabinet]").count() == 1)
            shot(kid, "be-cua-to-chua-co")
            kid.unroute("**/api/learning/*/profile**")
            kid.unroute("**/api/tasks?**")

            # ---------- thu hồi quyền ----------
            api(ctx, "POST", "/api/auth/login", {"login": LOGIN, "pin": PIN})
            check("Thu hồi quyền lưu tiến bộ", grant(ctx, "revoked") == 200)
            go(page, MATH, 1500)
            tx = page.inner_text("body")
            check("PH thu hồi quyền: 'Đang tắt lưu', Lạc + khóa, nút tới quyền, không biểu đồ/số", "Đang tắt lưu" in tx and page.get_by_role("link", name="Quản lý quyền").count() == 1 and page.locator("#open-history, button[data-obs], [data-path], [data-branch]").count() == 0 and "Lần làm" not in tx)
            check("PH thu hồi quyền: không tự bật lại", api(ctx, "GET", f"/api/consent/{CHILD}")[0] == 200 and "revoked" in json.dumps(api(ctx, "GET", f"/api/consent/{CHILD}")[1]))
            shot(page, "ph-tien-bo-tat")
            api(ctx, "POST", f"/api/family/children/{CHILD}/session", {"ttlMinutes": 30, "purposes": ["guidance", "photo"]})
            go(kid, "/tien-bo/vuon", 1500)
            while kid.get_by_role("button", name="Xem thêm").count():
                kid.get_by_role("button", name="Xem thêm").click(); kid.wait_for_timeout(200)
            labels = kid.eval_on_selector_all(f"{VINE} button", "els => els.map(e => e.getAttribute('aria-label') || '')")
            check("Bé thu hồi quyền: không còn hình thuộc học tập, không 'Xem lại' bài học, vẫn có Tìm người lớn", not any(x.startswith(("Toán", "Học bài", "Đọc sách")) for x in labels) and kid.get_by_role("button", name="Xem lại").count() == 0 and kid.locator("#lich-su-chi-tiet").count() == 0 and kid.get_by_role("link", name="Tìm người lớn", exact=True).count() == 1)
            shot(kid, "be-tat")
            go(kid, "/tien-bo", 1500)
            check("Bé thu hồi quyền: căn phòng vẫn có lối Khu vườn (nơi xem lại) và Lạc là AI", kid.get_by_role("link", name=re.compile("Kệ của tớ")).count() == 1 and kid.get_by_role("link", name=re.compile("Lạc là AI")).count() == 1)
            api(ctx, "POST", "/api/auth/login", {"login": LOGIN, "pin": PIN})
            grant(ctx, "granted")
            b.close()
    finally:
        stop_server(srv)
    bad = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(bad)}/{len(results)} đạt")
    sys.exit(1 if bad else 0)


main()
