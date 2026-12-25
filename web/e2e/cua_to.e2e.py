"""
Kiểm trình duyệt trang Kệ của tớ (trước là Khu vườn) trong "Căn phòng của tớ" (/tien-bo/vuon, docs/27, docs/30). Dữ liệu GIẢ từ `npm run seed:demo`.
Chạy từ web/:
  PYTHONUTF8=1 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/cua_to.e2e.py
Mặc định tự seed CSDL tạm và mở `next start` cổng 3484 (cần `npm run build` trước). Đặt LAC_E2E_BASE để dùng máy chủ đang chạy
(CSDL của máy chủ đó phải đã seed). Ảnh lưu ở LAC_E2E_OUT (mặc định thư mục tạm).
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright
from _wordcount import count_words

PORT = 3484
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
WEB = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
OUT = os.environ.get("LAC_E2E_OUT") or tempfile.mkdtemp(prefix="lac-cuato-shots-")
CHILD = "demo-child"
VINE = "[aria-label='Kệ của tớ']"  # docs/34: khu vườn thành kệ
ZOOM = "html { font-size: 200% !important; }"
results = []


def check(name, ok, detail=""):
    results.append(bool(ok))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def start_server():
    db = os.path.join(tempfile.mkdtemp(prefix="lac-cuato-"), "e2e.sqlite")
    env = dict(os.environ, LAC_DB=db, LAC_SESSION_SECRET=secrets.token_hex(32))
    env.pop("NODE_ENV", None)
    subprocess.run("node scripts/seed-demo.ts", shell=True, cwd=WEB, env=env, check=True, stdout=subprocess.DEVNULL)
    env["NODE_ENV"] = "production"
    p = subprocess.Popen(f"npx next start -p {PORT}", shell=True, cwd=WEB, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try:
            urllib.request.urlopen(BASE + "/api/health", timeout=2)
            return p
        except Exception:
            time.sleep(1)
    stop_server(p)
    raise SystemExit("Máy chủ không lên")


def stop_server(p):
    if p is None:
        return
    if os.name == "nt":
        subprocess.run(f"taskkill /PID {p.pid} /T /F", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else:
        p.terminate()


def api(ctx, method, path, body=None):
    r = ctx.request.fetch(BASE + path, method=method, data=json.dumps(body) if body is not None else None, headers={"content-type": "application/json"})
    try:
        return r.status, r.json()
    except Exception:
        return r.status, None


def go(page, zoom=False, wait=1200):
    page.goto(BASE + "/tien-bo/vuon")
    page.wait_for_load_state("networkidle")
    page.wait_for_selector(f"{VINE}, [data-empty-shelf]", timeout=60000)
    if zoom:
        page.add_style_tag(content=ZOOM)
    page.wait_for_timeout(wait)


def shot(page, name):
    w, h = page.viewport_size["width"], page.viewport_size["height"]
    full = page.evaluate("Math.max(document.documentElement.scrollHeight, ...[...document.querySelectorAll('main,.main')].map(e => e.scrollHeight))")
    page.set_viewport_size({"width": w, "height": min(max(int(full) + 90, h), 6000)})
    page.wait_for_timeout(300)
    page.screenshot(path=os.path.join(OUT, name + ".png"))
    page.set_viewport_size({"width": w, "height": h})


def layout_ok(page, tag):
    over = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    check(f"{tag}: không tràn ngang", over <= 1, f"{over}px")
    small = page.evaluate("""() => [...document.querySelectorAll('main a[href], main button, .main a[href], .main button')].filter((e) => {
      const r = e.getBoundingClientRect(); return r.width > 0 && (r.width < 43.5 || r.height < 43.5);
    }).map((e) => (e.getAttribute('aria-label') || e.innerText || e.tagName).slice(0, 30))""")
    check(f"{tag}: vùng chạm từ 44px", not small, ", ".join(small[:4]))


def main():
    srv = None if os.environ.get("LAC_E2E_BASE") else start_server()
    os.makedirs(OUT, exist_ok=True)
    errors = []
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()

            def context(width):
                c = b.new_context(viewport={"width": width, "height": 844})
                c.on("page", lambda p: p.on("pageerror", lambda e: errors.append(str(e))))
                return c

            kid_ctx = context(390)
            st, _ = api(kid_ctx, "POST", "/api/auth/child-login", {"login": "demo-be", "pin": "1357"})
            check("Bé đăng nhập tài khoản demo", st in (200, 201), str(st))
            kid = kid_ctx.new_page()
            # demo mặc định: đồng ý hồ sơ đã bật bởi seed
            go(kid)
            tiles = kid.locator(f"{VINE} button")
            arts = set(kid.eval_on_selector_all(f"{VINE} img", "els => els.map(e => e.getAttribute('src').split('/').pop())"))
            check("Kệ có hình của nhiều loại việc, và khối Toán", len(arts) >= 5 and kid.locator(f"{VINE} button[data-type=lesson] svg").count() >= 1, ", ".join(sorted(arts)))
            check("Mọi hình trong vườn tải được", kid.eval_on_selector_all(f"{VINE} img", "els => els.every(e => e.complete && e.naturalWidth > 0)"))
            days = kid.locator(f"{VINE} > li").count()
            check("Lúc đầu tối đa bốn ngày, có 'Xem thêm'", days <= 4 and kid.get_by_role("button", name="Xem thêm").count() == 1, f"{days} ngày")
            words = count_words(kid)["ui_words"]
            check("Ít chữ: tối đa 80 từ (docs/29 mục 9; trang Khu vườn)", words <= 80, f"{words} từ")
            body = kid.inner_text("body").lower()
            check("Không điểm, xếp hạng, chuỗi ngày, nhãn năng lực, chữ 'sai'", not re.search(r"điểm|xếp hạng|chuỗi|giỏi quá|yếu|so với bạn|\bsai\b", body))
            adult = lambda: kid.get_by_role("link", name=re.compile("Tìm người lớn")).count() == 1
            garden_ok = adult()
            kid.goto(BASE + "/tien-bo"); kid.locator("[data-room]").wait_for(timeout=60000)
            check("Phòng không còn nút Lịch sử; 'Lạc là AI' ở phòng, 'Tìm người lớn' ở cả phòng và vườn", kid.get_by_role("button", name="Lịch sử", exact=True).count() == 0 and kid.get_by_role("link", name=re.compile("Lạc là AI")).count() == 1 and adult() and garden_ok)
            go(kid)
            layout_ok(kid, "390")
            shot(kid, "cuato-390")
            first = tiles.first
            first.focus()
            kid.keyboard.press("Enter")
            kid.wait_for_timeout(300)
            panel = kid.locator("[data-zoom]")  # docs/34: chạm vật thì phóng to thành thẻ
            check("Bàn phím mở được một vật: thẻ có tên và ngày", panel.count() == 1 and "Hôm" in panel.inner_text(), panel.inner_text().replace("\n", " ") if panel.count() else "")
            shot(kid, "cuato-390-mo")
            kid.keyboard.press("Escape"); kid.wait_for_timeout(300)
            check("Esc đóng lại được", panel.count() == 0)
            kid.get_by_role("button", name="Xem thêm").click()
            kid.wait_for_timeout(500)
            check("Xem thêm hiện các ngày cũ hơn", kid.locator(f"{VINE} > li").count() > days)
            lesson = kid.locator(f"{VINE} button[data-type=lesson][aria-label*='chia']")
            check("Có bài toán chia trong vườn", lesson.count() >= 1)
            kid.get_by_role("button", name="Xem lại").click()
            kid.wait_for_timeout(300)
            groups = kid.locator("#lich-su-chi-tiet summary").all_inner_texts()
            check("Xem lại có đủ bốn phép, gồm Chia", all(any(n in g for g in groups) for n in ("Cộng", "Trừ", "Nhân", "Chia")), " | ".join(groups))
            kid.locator("#lich-su-chi-tiet summary", has_text="Chia").click()
            check("Mở nhóm Chia: có nút Báo sai", kid.locator("#lich-su-chi-tiet details[open]").get_by_role("button", name="Báo sai").count() >= 1)

            kid.set_viewport_size({"width": 360, "height": 780})
            go(kid)
            layout_ok(kid, "360")
            shot(kid, "cuato-360")
            for w in (390, 360):
                kid.set_viewport_size({"width": w, "height": 844})
                go(kid, zoom=True)
                layout_ok(kid, f"{w} chữ 200%")
                shot(kid, f"cuato-{w}-200")

            # ---------- gần trống và trống (chặn API, dữ liệu giả) ----------
            kid.set_viewport_size({"width": 390, "height": 844})
            _, listed = api(kid_ctx, "GET", "/api/tasks?from=%s&to=%s" % (time.strftime("%Y-%m-%d", time.localtime(time.time() - 14 * 86400)), time.strftime("%Y-%m-%d")))
            done = [t for t in listed["tasks"] if t["status"] == "parent_confirmed"][:1]
            no_lessons = {"child_id": CHILD, "domain": "math", "as_of": 0, "rule": {"version": "v", "enabled": False, "approved": False}, "tracks": [], "limitations": []}
            kid.route("**/api/learning/*/profile**", lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(no_lessons)))
            current = {"tasks": done}
            kid.route("**/api/tasks?**", lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(current)))
            go(kid)
            check("Gần trống: một vật việc làm, câu ấm áp, không ô trống", kid.locator(f"{VINE} button[data-type=task]").count() == 1 and kid.locator(f"{VINE} button[data-type=lesson]").count() == 0 and re.search(r"con (tự|đã|làm xong)", kid.locator("[data-praise]").inner_text()) is not None)
            shot(kid, "cuato-it")
            current = {"tasks": []}
            go(kid)
            # docs/34: kệ trống vẫn có hai lối có hình. Truyện, tranh, chuyện món thích không thuộc việc nên vẫn còn nếu có.
            check("Trống: hai lối 'Vẽ một bức', 'Chơi với Lạc', không vật giả", kid.locator(f"{VINE} button[data-type=task]").count() == 0 and (kid.locator(VINE).count() == 1 or kid.locator("[data-empty-shelf] a img").count() == 2))
            shot(kid, "cuato-trong")
            kid.unroute("**/api/learning/*/profile**")
            kid.unroute("**/api/tasks?**")

            # ---------- tắt đồng ý hồ sơ học tập ----------
            parent_ctx = context(390)
            api(parent_ctx, "POST", "/api/auth/login", {"login": "demo-phuhuynh", "pin": "246810"})
            st, _ = api(parent_ctx, "PATCH", f"/api/consent/{CHILD}", {"purpose": "learning_profile", "status": "revoked", "policy_version": "p0.1"})
            check("Ba mẹ tắt lưu hồ sơ học tập", st == 200, str(st))
            off_ctx = context(390)
            api(off_ctx, "POST", "/api/auth/child-login", {"login": "demo-be", "pin": "1357"})
            off = off_ctx.new_page()
            requested = []
            off.on("request", lambda r: requested.append(r.url))
            go(off)
            while off.get_by_role("button", name="Xem thêm").count():
                off.get_by_role("button", name="Xem thêm").click()
            labels = off.eval_on_selector_all(f"{VINE} button", "els => els.map(e => e.getAttribute('aria-label'))")
            check("Tắt quyền: vườn chỉ còn việc không thuộc học tập", len(labels) > 0 and not any(x.startswith(("Toán", "Học bài", "Đọc sách")) for x in labels), f"{len(labels)} hình")
            check("Tắt quyền: không có 'Xem lại' bài Toán", off.get_by_role("button", name="Xem lại").count() == 0)
            layout_ok(off, "tắt quyền")
            shot(off, "cuato-tat")
            api(parent_ctx, "PATCH", f"/api/consent/{CHILD}", {"purpose": "learning_profile", "status": "granted", "policy_version": "p0.1"})
            check("Không lỗi trang", not errors, " | ".join(errors[:3]))
            b.close()
    finally:
        stop_server(srv)
    print(f"\n{sum(results)}/{len(results)} đạt · ảnh ở {OUT}")
    sys.exit(0 if all(results) else 1)


main()
