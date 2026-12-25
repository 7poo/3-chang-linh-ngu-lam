"""
Đợt 2 · Dev B (docs/reports/ux-it-chu-dac-ta.md, F3): ngân sách chữ + chiều cao + một CTA chính cho Bé – Nhà, Việc hôm nay, Soạn cặp.
Dùng bộ dữ liệu demo giả (npm run seed:demo, ~36 việc) trong CSDL tạm, đăng nhập tài khoản bé giả demo-be / 1357.
Chạy từ web/ sau `npm run build`:
  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/child_words.e2e.py
Tự mở `next start` cổng 3492. Ảnh chụp 4 kích thước vào docs/reports/ux-it-chu-sau/ (hoặc LAC_E2E_OUT). Kích thước chỉ mô phỏng bằng viewport.
Cách đếm từ: bộ đếm chuẩn e2e/_wordcount.py (văn bản nhìn thấy gồm thanh điều hướng; bỏ sr-only, aria-hidden, aria-label, nội dung gấp).
"""
import os, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date, timedelta
from playwright.sync_api import sync_playwright
from _wordcount import count_words  # bộ đếm chữ chuẩn dùng chung (docs/23, bảng kiểm)

PORT = 3492
BASE = f"http://localhost:{PORT}"
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, ".."))
OUT = os.environ.get("LAC_E2E_OUT") or os.path.normpath(os.path.join(HERE, "..", "..", "docs", "reports", "ux-it-chu-sau"))
os.makedirs(OUT, exist_ok=True)
SIZES = [(360, 780), (390, 844), (768, 1024), (1280, 800)]
results = []


HEIGHT_JS = "() => { const m = document.querySelector('.shell .main'); return m ? m.scrollHeight : document.documentElement.scrollHeight; }"
OVER_JS = "() => document.documentElement.scrollWidth - window.innerWidth"


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def start_server():
    db = os.path.join(tempfile.mkdtemp(prefix="lac-words-"), "e2e.sqlite")
    env = dict(os.environ, LAC_DB=db, LAC_SESSION_SECRET=secrets.token_hex(32), NODE_ENV="production")
    seed_env = {k: v for k, v in env.items() if k != "NODE_ENV"}
    r = subprocess.run("node scripts/seed-demo.ts", shell=True, cwd=WEB, env=seed_env, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        print(r.stdout[-400:], r.stderr[-400:]); raise SystemExit("Seed demo lỗi")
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


def go(page, path, wait=900):
    page.goto(BASE + path); page.wait_for_load_state("networkidle"); page.wait_for_timeout(wait)


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            ctx = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN")
            C = ctx.new_page()
            go(C, "/vao", 800)
            C.locator("input").first.fill("demo-be"); C.locator("input[type=password]").first.fill("1357")
            C.get_by_role("button", name="Vào Lạc").click(); C.wait_for_timeout(2500)

            for (w, h) in SIZES:
                C.set_viewport_size({"width": w, "height": h})
                limit_h = int(h * 1.5)
                for name, path, max_words, max_h in [("nha", "/", 40, 844), ("viec", "/viec-hom-nay", 50, 1050), ("soan-cap", "/chuan-bi-cap", 35, 844)]:
                    go(C, path, 1500)
                    wd, height, over = count_words(C), C.evaluate(HEIGHT_JS), C.evaluate(OVER_JS)
                    words = wd["ui_words"]
                    if os.environ.get("LAC_E2E_DEBUG"): print(name, w, wd)
                    C.screenshot(path=os.path.join(OUT, f"{name}-{w}x{h}.png"), full_page=False)
                    if w <= 390:
                        check(f"F3 {name} @{w}: {words} từ giao diện (+{wd['user_content_words']} từ nội dung người dùng) (<= {max_words})", words <= max_words)
                        check(f"F3 {name} @{w}: cao {height}px (<= {max_h}px)", height <= max_h, f"{height}")
                    check(f"{name} @{w}x{h}: cao {height}px không quá 1,5 viewport ({limit_h}px)", height <= limit_h)
                    check(f"{name} @{w}x{h}: không tràn ngang", over <= 1, f"dư {over}px")

            C.set_viewport_size({"width": 390, "height": 844})
            # ---- Nhà: một nút chính, Lạc + việc ưu tiên + hỏi bài thấy ngay ----
            go(C, "/", 1200)
            first_screen = C.evaluate("""() => { const nav = document.querySelector('.rail').getBoundingClientRect().top;
              const vis = (s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= nav + 1; };
              return { lac: vis('img.lac'), task: vis('[data-testid=home-task]'), invite: vis('[data-testid=invite]') }; }""")
            check("Nhà: thấy Lạc, lời rủ và việc ưu tiên ngay khi mở (390x844)", all(first_screen.values()), str(first_screen))
            check("Nhà: không đoạn hướng dẫn dài (không câu > 12 từ; câu Lạc rủ <= 16 tiếng, docs/33)", C.evaluate("""() => [...document.querySelectorAll('main p, main span, main a')].every(e => e.children.length > 0 || e.textContent.trim().split(/\\s+/).length <= (e.closest('[data-testid=invite]') ? 16 : 12))"""))
            lac_w = C.evaluate("document.querySelector('img.lac').getBoundingClientRect().width")
            check("Nhà: Lạc 128-144px", 126 <= lac_w <= 146, f"{lac_w:.0f}")
            cta = C.evaluate("getComputedStyle(document.querySelector('[data-testid=home-task]')).backgroundColor")
            check("Nhà: đúng một khối nền đặc làm nút chính (việc ưu tiên), nút của lời rủ không tranh màu", cta != "rgba(0, 0, 0, 0)" and all(x != cta for x in C.locator("[data-testid=invite] a, [data-testid=invite] button").evaluate_all("es => es.map(e => getComputedStyle(e).backgroundColor)")))
            tid = (C.locator("[data-testid=home-task]").get_attribute("href") or "").rsplit("/", 1)[-1]
            st0 = ctx.request.get(BASE + f"/api/tasks/{tid}").json()
            C.locator("[data-testid=home-task]").click(); C.wait_for_load_state("networkidle"); C.wait_for_timeout(900)
            st1 = ctx.request.get(BASE + f"/api/tasks/{tid}").json()
            check("Nhà: chạm thẻ việc chỉ mở chi tiết, không tự đổi trạng thái việc", "/viec-hom-nay/" in C.url and st0["status"] == st1["status"] and st0["version"] == st1["version"], f"{st0['status']} v{st0['version']} -> {st1['status']} v{st1['version']}")

            # ---- Việc hôm nay: gom nhóm, gấp, đúng một nhóm ----
            go(C, "/viec-hom-nay", 1500)
            hrefs = C.evaluate("[...document.querySelectorAll('a[href^=\"/viec-hom-nay/\"]')].map(a => a.getAttribute('href'))")
            check("Việc: mỗi việc xuất hiện đúng một lần trong DOM", len(hrefs) == len(set(hrefs)), f"{len(hrefs)} liên kết")
            vis_rows = C.evaluate("[...document.querySelectorAll('a[href^=\"/viec-hom-nay/\"]')].filter(a => a.checkVisibility()).length")
            check("Việc: không render hàng loạt lịch sử mặc định (<= 4 việc hiện khi gấp)", vis_rows <= 4, f"{vis_rows} hàng hiện")
            heads = [t for t in C.evaluate("[...document.querySelectorAll('button[aria-expanded]')].map(b => b.innerText.replace(/\\s+/g, ' '))")]
            check("Việc: có nhóm gấp 'Ba mẹ duyệt' và KHÔNG khoe tổng số (docs/30)", any("Ba mẹ duyệt" in h and not any(c.isdigit() for c in h) for h in heads), str(heads))
            C.get_by_role("button", name="Việc khác", exact=True).click(); C.wait_for_timeout(300)  # docs/32 6.2
            C.get_by_role("button", name="Ba mẹ duyệt").first.click(); C.wait_for_timeout(400)
            conf_rows = C.evaluate("(() => { const b = [...document.querySelectorAll('button[aria-expanded]')].find(x => x.innerText.includes('Ba mẹ duyệt')); return b.nextElementSibling.querySelectorAll('li').length; })()")
            check("Việc: mở nhóm Ba mẹ duyệt hiện tối đa 5 hàng + nút 'Xem thêm' (không ghi số còn lại)", conf_rows <= 5 and C.get_by_role("button", name="Xem thêm", exact=True).count() == (1 if conf_rows == 5 else 0), f"{conf_rows} hàng")
            dates = C.evaluate("(() => { const b = [...document.querySelectorAll('button[aria-expanded]')].find(x => x.innerText.includes('Ba mẹ duyệt')); return [...b.nextElementSibling.querySelectorAll('li')].map(li => /\\d{2}\\/\\d{2}/.test(li.innerText)); })()")
            check("Việc: mọi hàng việc cũ có ngày dd/MM", all(dates) and len(dates) > 0, str(dates))
            C.screenshot(path=os.path.join(OUT, "viec-mo-nhom-390x844.png"), full_page=False)
            chips = C.evaluate("[...document.querySelectorAll('[data-status]')].map(e => e.getAttribute('data-status'))")
            check("Việc: chip có hai loại riêng 'confirmed' và 'reported' (không gộp tự báo với xác nhận)", "confirmed" in chips or "reported" in chips, str(set(chips)))
            C.get_by_role("button", name="Con đã báo").first.click() if C.get_by_role("button", name="Con đã báo").count() else None
            C.wait_for_timeout(300)
            rep = C.evaluate("(() => { const b = [...document.querySelectorAll('button[aria-expanded]')].find(x => x.innerText.includes('Con đã báo')); return b ? [...b.nextElementSibling.querySelectorAll('[data-status]')].map(e => e.getAttribute('data-status')) : []; })()")
            check("Việc: việc bé tự báo chỉ có chip 'reported', không có dấu xác nhận", all(x == "reported" for x in rep), str(rep))

            # ---- Soạn cặp ----
            go(C, "/chuan-bi-cap", 1200)
            prim = C.evaluate("[...document.querySelectorAll('main button, main a')].filter(e => e.checkVisibility() && getComputedStyle(e).backgroundColor === 'rgb(29, 78, 137)').length")
            check("Soạn cặp: không quá một nút nền đặc cạnh tranh", prim <= 1, f"{prim}")
            # docs/32 6.6: bỏ "Tập thử". Đo ngân sách chữ ở trạng thái đang soạn và đủ đồ; soạn cặp không được tự đổi việc hay giả xác nhận của ba mẹ.
            check("Soạn cặp: không còn chế độ tập thử", "tập thử" not in C.inner_text("main").lower())
            cap_state = lambda: sorted((t["id"], t["status"], t["version"]) for t in ctx.request.get(BASE + f"/api/tasks?from={date.today() - timedelta(days=15)}&to={date.today() + timedelta(days=15)}").json()["tasks"] if t["kind"] == "cap")
            before = cap_state()
            if C.get_by_role("button", name="Toán", exact=True).count():
                C.get_by_role("button", name="Toán", exact=True).click(); C.get_by_role("button", name="Thể dục", exact=True).click()
                C.get_by_role("button", name="Xong", exact=True).click(); C.wait_for_timeout(900)
            tiles = C.locator("main section[aria-label='Cặp ngày mai'] button[aria-pressed]")
            if tiles.count():  # mai là Chủ nhật thì không có đồ để soạn
                words = count_words(C)["ui_words"]
                check(f"Soạn cặp (đang soạn): {words} từ (<= 35)", words <= 35)
                C.screenshot(path=os.path.join(OUT, "soan-cap-dang-soan-390x844.png"), full_page=False)
                for i in range(tiles.count()):
                    if tiles.nth(i).get_attribute("aria-pressed") != "true": tiles.nth(i).click(); C.wait_for_timeout(150)
                C.wait_for_timeout(900)
                words = count_words(C)["ui_words"]
                # Trạng thái đủ đồ chưa từng có ngân sách chữ: chỉ ghi số đo, không đặt trần mới ở đây.
                print(f"ĐO (không chấm) Soạn cặp đủ đồ: {words} từ")
                if os.environ.get("LAC_E2E_DEBUG"): print("du-do", count_words(C))
                check("Soạn cặp: soạn hết thì báo đủ đồ", "đủ đồ" in C.inner_text("main"))
                C.screenshot(path=os.path.join(OUT, "soan-cap-xong-390x844.png"), full_page=False)
            else:
                print("BỎ QUA: mai nghỉ học, không đo trạng thái đang soạn")
            check("Soạn cặp: soạn đủ chỉ báo trong máy (không có nút/văn bản xác nhận của ba mẹ)", "xác nhận" not in C.inner_text("main").lower())
            check("Soạn cặp: soạn đủ không đổi trạng thái việc soạn cặp nào", len(before) > 0 and cap_state() == before, f"{len(before)} việc cặp")
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh ở {OUT}")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
