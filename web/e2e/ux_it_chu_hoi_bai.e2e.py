"""
Đợt 2 · Bé – Hỏi bài (docs/reports/ux-it-chu-dac-ta.md, mục B7, F3; BE05, BE08–13): ngân sách chữ từng bước, chiều cao <= 1,5 viewport,
một CTA chính, nhập sai vẫn thấy đề và lựa chọn ở 390x844, trình duyệt không chứa đáp án; ảnh chụp từng bước ở 4 kích thước.
Dữ liệu giả: bộ demo (npm run seed:demo) trong CSDL tạm, tài khoản bé giả demo-be / 1357. Không dùng dữ liệu thật.
Chạy từ web/ sau `npm run build`:
  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/ux_it_chu_hoi_bai.e2e.py
Tự mở `next start` cổng 3494. Ảnh lưu ở docs/reports/ux-it-chu-sau/ (hoặc LAC_E2E_OUT). Kích thước chỉ mô phỏng bằng viewport (có cảm ứng ở <= 768px).
Cách đếm từ (F3): tách khoảng trắng văn bản NHÌN THẤY của cả trang (gồm thanh điều hướng); bỏ .sr-only, aria-label, nội dung gấp,
đề toán (.question: nội dung đề phải giữ đủ nghĩa) và nút số của bàn phím (ký hiệu, không phải chữ).
"""
import base64, os, re, secrets, subprocess, sys, tempfile, time, urllib.parse, urllib.request
from playwright.sync_api import sync_playwright
from _wordcount import count_words  # bộ đếm chữ chuẩn dùng chung (docs/23, bảng kiểm)

PORT = 3494
BASE = f"http://localhost:{PORT}"
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, ".."))
OUT = os.environ.get("LAC_E2E_OUT") or os.path.normpath(os.path.join(HERE, "..", "..", "docs", "reports", "ux-it-chu-sau"))
os.makedirs(OUT, exist_ok=True)
SIZES = [(360, 780), (390, 844), (768, 1024), (1280, 800)]
QUESTION = "An có 13 quả cam, được tặng thêm 4 quả cam. An có tất cả bao nhiêu quả cam?"
PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==")
results = []
# Ngân sách chữ (từ giao diện, gồm thanh điều hướng): bước chọn nguồn theo F3 (<= 24); các bước học mang thêm dữ kiện/gợi ý nên nới (đặt trong tài liệu kết quả).
BUDGET = {"choose": 24, "input": 24, "confirm": 24, "photo": 24, "photoFail": 24, "read": 32, "plan": 32, "calc": 32, "hint": 46, "check": 26, "quiz": 32, "done": 24}


# đề bài và bàn phím số là nội dung/điều khiển nhập của người dùng: đếm riêng (user_content_words), không tính vào chữ giao diện
USER_SEL = ['.question', '[aria-label="Bàn phím số"]']
HEIGHT_JS = "() => { const m = document.querySelector('.shell .main'); return m ? m.scrollHeight : document.documentElement.scrollHeight; }"
OVER_JS = "() => document.documentElement.scrollWidth - window.innerWidth"
CTA_JS = """() => [...document.querySelectorAll('[data-cta]')].filter((e) => e.checkVisibility()).length"""
NAV_TOP_JS = "() => { const r = document.querySelector('.rail').getBoundingClientRect(); return r.width >= window.innerWidth * 0.8 ? r.top : window.innerHeight; }"  # thanh dưới (điện thoại) hoặc mép màn hình (thanh bên)


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def start_server():
    db = os.path.join(tempfile.mkdtemp(prefix="lac-hoibai-"), "e2e.sqlite")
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


def to_input(C):
    go(C, "/hoi-bai/luyen?go=1", 700)
    C.locator("textarea").fill(QUESTION)


def measure(C, key, tag, shots=True):
    """Đo một bước: từ, chiều cao, CTA, tràn ngang; chụp ảnh. Trả về dict."""
    C.wait_for_timeout(500)
    vp = C.viewport_size
    wd, height, over, cta = count_words(C, user_selectors=USER_SEL), C.evaluate(HEIGHT_JS), C.evaluate(OVER_JS), C.evaluate(CTA_JS)
    if os.environ.get("LAC_E2E_DEBUG"): print(key, vp, wd)
    if shots: C.screenshot(path=os.path.join(OUT, f"hoi-bai-{tag}-{vp['width']}x{vp['height']}.png"), full_page=False)
    return dict(words=wd["ui_words"], height=height, over=over, cta=cta, vp=vp)


def verify(key, m, tag):
    w, h = m["vp"]["width"], m["vp"]["height"]
    # docs/33: màn rộng luôn hiện thanh bên, nay có thêm tab "Chơi" = đúng một từ. Điện thoại ẩn thanh nên giữ nguyên trần.
    cap = BUDGET[key] + (1 if w >= 768 else 0)
    check(f"F3 hỏi bài/{tag} @{w}x{h}: {m['words']} từ (<= {cap})", m["words"] <= cap)
    check(f"hỏi bài/{tag} @{w}x{h}: cao {m['height']}px <= 1,5 viewport ({int(h * 1.5)}px)", m["height"] <= int(h * 1.5))
    check(f"hỏi bài/{tag} @{w}x{h}: tối đa một CTA chính (có {m['cta']})", m["cta"] <= 1)
    check(f"hỏi bài/{tag} @{w}x{h}: không tràn ngang", m["over"] <= 1, f"dư {m['over']}px")


def run_size(b, w, h, bodies):
    touch = w <= 768
    ctx = b.new_context(viewport={"width": w, "height": h}, locale="vi-VN", has_touch=touch, is_mobile=touch)
    C = ctx.new_page()
    seen = []
    C.on("response", lambda r: seen.append(r) if r.url.endswith(".js") and "/_next/static/" in r.url else None)
    go(C, "/vao", 800)
    C.locator("input").first.fill("demo-be"); C.locator("input[type=password]").first.fill("1357")
    C.get_by_role("button", name="Vào Lạc").click(); C.wait_for_timeout(2500)
    main = (w, h) == (390, 844)

    # ---- màn đầu: chưa bật ảnh thì là ô gõ đề (docs/32 6.5)
    go(C, "/hoi-bai/luyen", 900)
    m = measure(C, "choose", "1-dau"); verify("choose", m, "màn đầu")
    C.get_by_role("button", name="Gõ đề").click(); C.wait_for_timeout(500)  # docs/34: màn đầu là ba lối
    m = measure(C, "input", "1b-go"); verify("input", m, "màn gõ đề")
    if main or h == 780:
        check(f"hỏi bài/chọn @{w}x{h}: không cần cuộn để chọn nguồn nào (cao {m['height']}px <= {h}px)", m["height"] <= h, f"{m['height']}")
        nav = C.evaluate(NAV_TOP_JS)
        bottoms = [C.get_by_role("button", name=n).first.bounding_box() for n in ("Xong", "Đề mẫu")]
        check(f"hỏi bài/chọn @{w}x{h}: cả hai lối nằm trên thanh dưới", all(bb and bb["y"] + bb["height"] <= nav + 1 for bb in bottoms), str([bb and round(bb['y'] + bb['height']) for bb in bottoms]))
    if main:
        check("hỏi bài/chọn: Lạc nói một câu mời gõ đề", C.locator("[data-testid=lac-say]").inner_text().strip() == "Con gõ đề vào đây nhé.")
        check("hỏi bài/chọn: không có nút Dừng khi chưa có phiên", C.get_by_role("button", name="Dừng").count() == 0)
        box, done = C.locator("textarea").bounding_box(), C.get_by_role("button", name="Xong", exact=True).bounding_box()
        check("hỏi bài/chọn: ô gõ đề cao >= 96px (docs/34: thấp hơn trước), nút Xong cao >= 64px", box["height"] >= 96 and done["height"] >= 63.5, f"{box['height']:.0f} {done['height']:.0f}")
        cta = C.evaluate("() => document.querySelector('main [data-cta], [data-cta]').innerText.trim()")
        check("hỏi bài/chọn: CTA chính không dẫn vào luồng đọc ảnh chưa nối", cta == "Xong", cta)
        check("hỏi bài/chọn: Reader tắt: không còn Chụp bài/Chọn ảnh", C.get_by_role("button", name="Chụp bài").count() == 0 and C.get_by_role("button", name="Chọn ảnh").count() == 0)
        no_long = C.evaluate("""() => [...document.querySelectorAll('main p, main span, main button')].every(e => e.children.length > 0 || e.textContent.trim().split(/\\s+/).length <= 12)""")
        check("hỏi bài/chọn: không câu nào dài hơn 12 từ", no_long)

    # ---- Reader tắt: URL ảnh trực tiếp vẫn ra Gõ đề, không dẫn vào upload
    for u in ("/hoi-bai/luyen?anh=chup", "/hoi-bai/luyen?anh=chon"):
        go(C, u, 700)
        m = measure(C, "input", "2-anh-url-" + u[-4:]); verify("input", m, "URL ảnh -> gõ đề")
        check(f"hỏi bài @{w}x{h}: Reader tắt, vào thẳng {u} ra ô Gõ đề, không có ô chọn ảnh", C.locator("textarea").count() == 1 and C.locator("input[type=file]").count() == 0)
        check(f"hỏi bài @{w}x{h}: {u} nói rõ đọc ảnh chưa sẵn sàng", "chưa sẵn sàng" in C.inner_text("main"))

    # ---- xác nhận đề (đề đến từ liên kết, bé không tự gõ ở đây)
    go(C, "/hoi-bai/luyen?de=" + urllib.parse.quote(QUESTION), 900)
    m = measure(C, "confirm", "4-xac-nhan"); verify("confirm", m, "xác nhận đề")
    if main:
        names = [x.strip() for x in C.evaluate("[...document.querySelectorAll('main button, main [type=submit]')].filter(e => e.checkVisibility()).map(e => e.innerText)")]
        check("hỏi bài/xác nhận: có đúng hai nút Đúng và Sửa", "Đúng" in names and "Sửa" in names, str(names))
        big = C.locator(".question").first.evaluate("e => parseFloat(getComputedStyle(e).fontSize)")
        check("hỏi bài/xác nhận: đề hiện to (>= 22px)", big >= 22, f"{big}px")
    # ---- gõ đề rồi Xong là vào bài luôn
    to_input(C)
    m = measure(C, "input", "3-go-de"); verify("input", m, "gõ đề")
    C.get_by_role("button", name="Xong", exact=True).click(); C.wait_for_timeout(1500)
    check(f"hỏi bài/gõ đề @{w}x{h}: vào bài luôn, không hỏi 'Đúng đề chưa'", C.get_by_role("button", name="Đúng", exact=True).count() == 0 and C.get_by_role("button", name="Bỏ qua", exact=True).count() == 1)

    # ---- đọc hiểu đề (docs/31): con chạm câu hỏi, rồi chạm các số
    m = measure(C, "read", "4b-doc-de"); verify("read", m, "đọc hiểu đề")
    C.get_by_role("button", name="An có tất cả bao nhiêu quả cam?").click(); C.wait_for_timeout(300)
    C.get_by_role("button", name="Số 13").click(); C.get_by_role("button", name="Số 4", exact=True).click(); C.wait_for_timeout(900)

    # ---- chọn phép tính + dữ kiện chấm
    m = measure(C, "plan", "5-chon-phep"); verify("plan", m, "chọn phép tính")
    if main:
        check("hỏi bài/phép tính: dữ kiện là số + chấm (13 chấm và 4 chấm)", C.evaluate("[...document.querySelectorAll('[data-testid=facts] i')].length") == 17)
        ops = [C.get_by_role("button", name=n).first.bounding_box() for n in ("Cộng", "Trừ", "Nhân")]
        check("hỏi bài/phép tính: ba nút lớn cao >= 72px", all(o["height"] >= 72 for o in ops), str([round(o["height"]) for o in ops]))
        check("hỏi bài/phép tính: không lộ phép đúng hay kết quả trong DOM", "17" not in re.sub(r"13|\b4\b", "", C.inner_text("main")) and "13 + 4" not in C.inner_text("main"))
    # nhập sai: vẫn thấy đề + lựa chọn
    C.get_by_role("button", name="Trừ").click(); C.wait_for_timeout(1200)
    m = measure(C, "hint", "6-sai-phep"); verify("hint", m, "sai phép tính + gợi ý")
    C.evaluate("document.querySelector('.shell .main').scrollTop = 0")  # đo bố cục từ đầu trang (Playwright tự cuộn khi bấm)
    nav = C.evaluate(NAV_TOP_JS)
    q = C.locator(".question").first.bounding_box()
    ops = [C.get_by_role("button", name=n).first.bounding_box() for n in ("Cộng", "Trừ", "Nhân")]
    ok_view = q["y"] >= 0 and all(o["y"] >= 0 and o["y"] + o["height"] <= nav + 1 for o in ops)
    check(f"hỏi bài/sai phép @{w}x{h}: vẫn thấy đề và đủ ba lựa chọn trên thanh dưới", ok_view, f"đề y={q['y']:.0f}; lựa chọn đáy={[round(o['y'] + o['height']) for o in ops]} nav={nav:.0f}")
    check(f"hỏi bài/sai phép @{w}x{h}: Lạc bình tĩnh + gợi ý bóng đèn, không đỏ gắt", C.locator("[data-testid=lac-say]").count() == 1 and C.locator("[data-testid=hint]").count() == 1 and "Chưa đúng" in C.inner_text("main"))
    color = C.locator("[data-table] p[role=status]").evaluate("e => getComputedStyle(e).borderTopColor")
    check(f"hỏi bài/sai phép @{w}x{h}: khung lời Lạc không dùng màu đỏ", not re.match(r"rgb\((1[7-9]\d|2\d\d), ?\d{1,2}, ?\d{1,2}\)", color), color)

    # ---- tính kết quả
    C.get_by_role("button", name="Cộng").click(); C.wait_for_timeout(1200)
    m = measure(C, "calc", "7-tinh"); verify("calc", m, "tính kết quả")
    pad = C.get_by_role("group", name="Bàn phím số")
    if touch:
        check(f"hỏi bài/tính @{w}x{h}: cảm ứng có bàn phím số trên màn hình", pad.is_visible())
        if pad.is_visible():
            keys = pad.get_by_role("button").all()
            check(f"hỏi bài/tính @{w}x{h}: phím số cao >= 48px", all(k.bounding_box()["height"] >= 48 for k in keys), str([round(k.bounding_box()['height']) for k in keys][:4]))
            pad.get_by_role("button", name="1", exact=True).click(); pad.get_by_role("button", name="8", exact=True).click()
            check(f"hỏi bài/tính @{w}x{h}: bấm phím số điền vào ô", C.get_by_label("13 + 4 bằng bao nhiêu?").input_value() == "18")
    else:
        check(f"hỏi bài/tính @{w}x{h}: máy tính cũng có bàn phím số bấm được (docs/34)", pad.is_visible())
        C.get_by_label("13 + 4 bằng bao nhiêu?").fill("18")
    C.get_by_role("button", name="Thử kết quả").click(); C.wait_for_timeout(1200)
    m = measure(C, "hint", "8-sai-ket-qua"); verify("hint", m, "sai kết quả")
    C.evaluate("document.querySelector('.shell .main').scrollTop = 0")
    nav = C.evaluate(NAV_TOP_JS)
    qb = C.locator(".question").first.bounding_box(); ib = C.get_by_label("13 + 4 bằng bao nhiêu?").bounding_box()
    check(f"hỏi bài/sai kết quả @{w}x{h}: vẫn thấy đề và ô nhập trên thanh dưới", qb["y"] >= 0 and ib["y"] + ib["height"] <= nav + 1, f"đề y={qb['y']:.0f}, ô đáy={ib['y'] + ib['height']:.0f}, nav={nav:.0f}")
    check(f"hỏi bài/sai kết quả @{w}x{h}: ô nhập được xóa để thử lại, không lộ kết quả", C.get_by_label("13 + 4 bằng bao nhiêu?").input_value() == "" and "17" not in re.sub(r"13|\b4\b", "", C.inner_text("main")))
    ib2 = C.get_by_label("13 + 4 bằng bao nhiêu?")
    if touch:
        for d in ("1", "7"): pad.get_by_role("button", name=d, exact=True).click()
    else:
        ib2.fill("17")
    C.get_by_role("button", name="Thử kết quả").click(); C.wait_for_timeout(1500)

    # ---- đúng
    m = measure(C, "check", "9-dung"); verify("check", m, "trả lời đúng")
    body = C.inner_text("main")
    check(f"hỏi bài/đúng @{w}x{h}: hiện phép tính 13 + 4 = 17 và một câu của Lạc", C.locator("[data-testid=eq]").inner_text().strip() == "13 + 4 = 17" and C.locator("[data-testid=lac-say]").count() == 1, body[:160].replace("\n", " "))
    check(f"hỏi bài/đúng @{w}x{h}: có hai nút Xong rồi / Thử thêm, không tự mở bài mới", C.get_by_role("button", name="Xong rồi").count() == 1 and C.get_by_role("button", name="Thử thêm").count() == 1)
    C.get_by_role("button", name="Thử thêm").click(); C.wait_for_timeout(600)
    m = measure(C, "quiz", "10-cau-nho"); verify("quiz", m, "câu nhỏ")
    check(f"hỏi bài/câu nhỏ @{w}x{h}: có Bỏ qua", C.get_by_role("button", name="Bỏ qua", exact=True).count() == 1)
    if touch:
        C.get_by_role("group", name="Bàn phím số").get_by_role("button", name="5", exact=True).click()
    else:
        C.locator("[data-testid=num-input]").fill("5")
    C.get_by_role("button", name="Trả lời").click(); C.wait_for_timeout(1000)
    check(f"hỏi bài/câu nhỏ @{w}x{h}: máy chủ chấm, Lạc một câu, giải thích gấp sau 'Vì sao?'", C.get_by_text("Đúng rồi").count() >= 1 and C.get_by_text("Vì sao?").count() == 1 and not C.locator("details.why p, details p").first.is_visible())
    C.get_by_role("button", name="Kết thúc").click(); C.wait_for_timeout(700)
    m = measure(C, "done", "11-xong"); verify("done", m, "xong")

    # ---- dừng chủ động: có nút Dừng khi đã có phiên
    go(C, "/hoi-bai/luyen?on=2", 1200)
    check(f"hỏi bài/học @{w}x{h}: có nút Dừng khi đã có việc", C.get_by_role("button", name="Dừng").count() == 1)
    C.get_by_role("button", name="Dừng").click(); C.wait_for_timeout(900)
    measure(C, "done", "12-dung")
    check(f"hỏi bài/dừng @{w}x{h}: Lạc nói một câu, lối về Nhà", C.get_by_text("mình nghỉ ở đây").count() == 1 and C.get_by_role("link", name="Về Nhà").count() >= 1)

    # ---- xem đề mẫu
    go(C, "/hoi-bai/luyen?mau=1", 900)
    measure(C, "input", "13-de-mau")
    for r in seen:
        try: bodies.append(r.text())
        except Exception: pass
    ctx.close()


def main():
    srv = start_server()
    bodies = []
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            for (w, h) in SIZES:
                run_size(b, w, h, bodies)
            # trình duyệt không chứa đáp án: mọi tệp JS đã tải trong các lượt trên
            blob = "\n".join(bodies)
            bad = [s for s in ("Ví dụ khác, không phải đáp án", "Vậy kết quả là", "26 + 17 = 43", "13 + 4 = 17", "understandingCheck", "Gộp 3 quả và 2 quả", "Gộp 3 và 2", "Tính từng bước nhỏ", "Dùng phép cộng") if s in blob]
            check(f"hỏi bài: {len(bodies)} lượt tải JS của trình duyệt không chứa đáp án/gợi ý/giải thích theo bài", len(bodies) > 5 and not bad, str(bad))
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
