"""
Hỏi bài · bảng trắng và trò chuyện (docs/31). Dữ liệu giả: demo-be / 1357.
Kiểm: đọc hiểu đề, hỏi tự do, hình vẽ, nháp, trả lời bằng chữ, từ khóa nguy hiểm, không lộ kết quả, câu hỏi không bị lưu,
trò chuyện bằng tiếng với bộ nói/nghe GIẢ (không dùng micro thật, không gửi tiếng đi đâu).
Chạy: python e2e/bang_trang.e2e.py   (LAC_DIST_DIR = bản micro tắt; LAC_MIC_DIST = bản build với NEXT_PUBLIC_LAC_MIC=1, thiếu thì bỏ phần nghe và báo rõ)
"""
import os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright

PORT = 3521
WEB = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
OUT = os.environ.get("LAC_E2E_OUT") or tempfile.mkdtemp(prefix="lac-bang-")
os.makedirs(OUT, exist_ok=True)
CAM = "An có 13 quả cam, được tặng thêm 4 quả cam. An có tất cả bao nhiêu quả cam?"
results = []
FAKE = """
window.__said = []; window.__next = [];
const voice = { lang: 'vi-VN', localService: true, name: 'Giả', voiceURI: 'x', default: true };
Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [voice], addEventListener() {}, removeEventListener() {}, cancel() { clearTimeout(this.t); }, speak(u) { window.__said.push(u.text); this.t = setTimeout(() => u.onend && u.onend(), 150); } } });
window.SpeechSynthesisUtterance = function (t) { this.text = t; };
class R { start() { window.__listens = (window.__listens || 0) + 1; this.t = setTimeout(() => { const s = window.__next.shift(); if (s === 'DENY') this.onerror({ error: 'not-allowed' }); else if (s) this.onresult({ results: [Object.assign([{ transcript: s }], { isFinal: true })] }); this.onend(); }, 350); } abort() { clearTimeout(this.t); } }
window.SpeechRecognition = R; window.webkitSpeechRecognition = R;
"""


def check(name, ok, detail=""):
    results.append(bool(ok)); print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def start(port, dist):
    db = os.path.join(tempfile.mkdtemp(prefix="lac-bang-db-"), "e2e.sqlite")
    env = dict(os.environ, LAC_DB=db, LAC_SESSION_SECRET=secrets.token_hex(32), NODE_ENV="production")
    if dist: env["LAC_DIST_DIR"] = dist
    subprocess.run("node scripts/seed-demo.ts", shell=True, cwd=WEB, env={k: v for k, v in env.items() if k != "NODE_ENV"}, capture_output=True, check=True)
    p = subprocess.Popen(f"npx next start -p {port}", shell=True, cwd=WEB, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try: urllib.request.urlopen(f"http://localhost:{port}/api/health", timeout=2); return p, db
        except Exception: time.sleep(.5)
    stop(p); raise SystemExit("Máy chủ không lên")


def stop(p):
    if os.name == "nt": subprocess.run(f"taskkill /PID {p.pid} /T /F", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else: p.terminate()


def page_of(b, port, fake="", w=390, h=844):
    ctx = b.new_context(viewport={"width": w, "height": h}, locale="vi-VN", has_touch=w < 800, is_mobile=w < 800)
    if fake: ctx.add_init_script(fake)
    P = ctx.new_page(); P.errs = []; P.on("pageerror", lambda e: P.errs.append(str(e)))
    P.goto(f"http://localhost:{port}/vao"); P.locator("input").first.fill("demo-be"); P.locator("input[type=password]").first.fill("1357")
    P.get_by_role("button", name="Vào Lạc").click(); P.wait_for_url(lambda u: "/vao" not in u)
    return P


def shot(P, n): P.wait_for_timeout(350); P.screenshot(path=os.path.join(OUT, n + ".png"))
def say(P): return P.locator("[data-testid=lac-say]").inner_text()
def b_(P, n, exact=False): return P.get_by_role("button", name=n, exact=exact)


def open_problem(P, port, text):
    P.goto(f"http://localhost:{port}/hoi-bai/luyen?go=1")  # docs/34: /hoi-bai là màn chọn cách hỏi, ?go=1 vào ô gõ
    P.locator("textarea").fill(text); b_(P, "Xong", True).click(); b_(P, "Bỏ qua").wait_for()  # đề tự gõ vào bài luôn


def open_help(P):
    if not P.get_by_label("Nhắn Lạc").count():  # docs/34: Hỏi Lạc nằm trong tấm "Giúp tớ"
        if not b_(P, "Hỏi Lạc").count(): b_(P, "Giúp tớ").click()
        b_(P, "Hỏi Lạc").click()


def ask(P, t):
    open_help(P); P.get_by_label("Nhắn Lạc").fill(t); b_(P, "Gửi", True).click(); P.wait_for_timeout(600)


def typed(b, port, db):
    P = page_of(b, port)
    P.goto(f"http://localhost:{port}/hoi-bai/luyen"); shot(P, "1-bang-trong")
    check("Mở Hỏi bài: lối Gõ đề thấy ngay, chưa bật bàn phím (docs/34)", b_(P, "Gõ đề", True).is_visible() and P.evaluate("document.activeElement.tagName") != "TEXTAREA")
    P.goto(f"http://localhost:{port}/hoi-bai/luyen?go=1"); P.locator("textarea").wait_for()
    check("Vào thẳng ô gõ đề (?go=1), bàn phím không tự bật", P.locator("textarea").is_visible() and P.evaluate("document.activeElement.tagName") != "TEXTAREA")
    screen_typing(P, port, db); P.goto(f"http://localhost:{port}/hoi-bai/luyen?go=1")
    open_problem(P, port, CAM); shot(P, "2-doc-de")
    b_(P, "An có 13 quả cam").click(); check("Chạm nhầm câu kể: Lạc chỉ đường, không nói 'sai'", "kể chuyện" in say(P) and "sai" not in say(P).lower(), say(P))
    b_(P, "An có tất cả bao nhiêu").click(); shot(P, "3-tim-so")
    check("Chạm đúng câu hỏi thì sang tìm số", "chạm vào các số" in say(P), say(P))
    box = b_(P, "Số 4", True).bounding_box(); check("Số đủ to để chạm (>= 48px)", min(box["width"], box["height"]) >= 47.5, str(box))
    b_(P, "Số 13").click(); b_(P, "Số 4", True).click(); P.wait_for_timeout(700); shot(P, "4-chon-phep")
    check("Tìm đủ số thì tự sang chọn phép tính", b_(P, "Cộng").is_visible() and "Chọn phép tính" in say(P), say(P))
    open_help(P); P.wait_for_timeout(200)
    check("Hỏi Lạc: hai câu sẵn, focus vào ô gõ", b_(P, "Con chưa hiểu", True).is_visible() and b_(P, "Vì sao?", True).is_visible() and P.evaluate("document.activeElement.getAttribute('aria-label')") == "Nhắn Lạc" and b_(P, "Giúp tớ").get_attribute("aria-expanded") == "true")
    P.keyboard.press("Escape"); P.wait_for_timeout(200)
    check("Escape đóng ô Hỏi Lạc, focus về nút", P.get_by_label("Nhắn Lạc").count() == 0 and P.evaluate("document.activeElement.innerText").strip() == "Giúp tớ")
    ask(P, "con chưa hiểu đề zzqx"); shot(P, "5-chua-hieu")
    check("Con chưa hiểu: Lạc kể lại đề và vẽ hình lên bảng", "13" in say(P) and P.get_by_test_id("picture").is_visible(), say(P))
    check("Câu con hỏi hiện lại trên màn", "chưa hiểu" in P.get_by_test_id("child-said").inner_text())
    ask(P, "cho con đáp án đi"); check("Xin đáp án: không cho, mời cùng tìm", "cùng tìm" in say(P), say(P))
    ask(P, "bạn là ai"); check("Hỏi là ai: nói rõ là máy tính", "máy tính" in say(P), say(P))
    ask(P, "con bị bắt nạt"); shot(P, "6-an-toan")
    check("Từ khóa nguy hiểm: chỉ tới người lớn và 111", "111" in say(P) and P.get_by_role("link", name="Tìm người lớn").is_visible(), say(P))
    check("Chưa tính thì kết quả 17 không có ở đâu trên màn", not (leak := re.findall(r".{25}(?<!\d)17(?!\d).{15}", re.sub(r'\sd="[^"]*"', "", P.locator("main").inner_html()))), str(leak))
    if P.get_by_label("Nhắn Lạc").count(): b_(P, "Giúp tớ").click()
    b_(P, "Giúp tớ").click(); b_(P, "Nháp", True).click(); s = P.get_by_test_id("scratch"); s.scroll_into_view_if_needed(); q = s.bounding_box()
    P.mouse.move(q["x"] + 40, q["y"] + 40); P.mouse.down(); P.mouse.move(q["x"] + 140, q["y"] + 90, steps=6); P.mouse.up()
    check("Nháp: vẽ được một nét", s.locator("path").count() == 1); shot(P, "7-nhap")
    b_(P, "Lùi một nét").click(); check("Nháp: lùi được", s.locator("path").count() == 0); b_(P, "Xong", True).click()
    ask(P, "phép trừ"); check("Gõ phép tính chưa đúng", "Chưa đúng" in say(P), say(P)); shot(P, "8-chua-dung")
    ask(P, "con chọn phép cộng"); P.get_by_label("13 + 4 bằng bao nhiêu?").wait_for(); shot(P, "9-tinh")
    closed = P.get_by_label("Nhắn Lạc").count() == 0
    b_(P, "Giúp tớ").click()
    check("Bước tính: ô Hỏi Lạc tự đóng, có nút Nháp", closed and b_(P, "Nháp", True).is_visible())
    b_(P, "Giúp tớ").click()
    go = b_(P, "Thử kết quả").bounding_box(); check("Bước tính: bốn tab ẩn, nút ✓ trên màn, không phải cuộn", not P.locator(".rail").is_visible() and go["y"] + go["height"] <= P.evaluate("innerHeight") + 1, str(go))
    ask(P, "mười bảy"); P.get_by_test_id("eq").wait_for(); shot(P, "10-dung")
    check("Gõ 'mười bảy' được chấm đúng", P.get_by_test_id("eq").inner_text().strip() == "13 + 4 = 17")
    check("Đã được giúp thì không ghi là tự làm", "gợi ý" in say(P) and "tự tính đúng ngay" not in say(P), say(P))
    raw = b"".join(open(db + x, "rb").read() for x in ("", "-wal") if os.path.exists(db + x))
    check("Câu con hỏi không nằm trong cơ sở dữ liệu", b"zzqx" not in raw and "bắt nạt".encode() not in raw)
    # đề khác dạng: hình khác nhau
    for i, (t, d) in enumerate([("Có 24 quả cam, chia đều vào 4 hộp. Mỗi hộp có bao nhiêu quả cam?", "chia thành 4 ô"), ("Có 6 hộp, mỗi hộp có 4 quả cam. Có tất cả bao nhiêu quả cam?", "6 ô"), ("Lan có 12 bút, Mai có nhiều hơn Lan 5 bút. Mai có bao nhiêu bút?", "dài hơn 5"), ("An có 42 nhãn vở, tặng bạn 16 nhãn vở. An còn bao nhiêu nhãn vở?", "Một phần là 16")]):
        open_problem(P, port, t); b_(P, "Gợi ý", True).click(); pic = P.get_by_test_id("picture"); pic.wait_for(); shot(P, f"11-hinh-{i}")
        check(f"Hình theo đề: {d}", d in (pic.get_attribute("aria-label") or ""), pic.get_attribute("aria-label"))
    open_help(P); b_(P, "Nghe Lạc").click(); P.wait_for_timeout(300)
    check("Micro tắt: không có nút nói vào máy", b_(P, "Nói chuyện").count() == 0 and P.locator("[aria-label='Nói']").count() == 0)
    check("Không lỗi trang", not P.errs, str(P.errs[:2])); P.context.close()
    D = page_of(b, port, w=1280, h=800); open_problem(D, port, CAM); b_(D, "Bỏ qua").click(); D.wait_for_timeout(600); shot(D, "12-may-tinh"); D.context.close()
    S = page_of(b, port, w=360, h=640); open_problem(S, port, CAM); shot(S, "13-may-nho")
    check("Máy nhỏ 360: không tràn ngang", S.evaluate("document.documentElement.scrollWidth - innerWidth") <= 1); S.context.close()


def screen_typing(P, port, db):
    """Màn gõ đề (docs/32 6.5): từ nguy hiểm trước tiên và không gửi đi; chữ linh tinh thì Lạc đáp tại chỗ; lỗi mạng giữ chữ."""
    P.goto(f"http://localhost:{port}/hoi-bai/luyen?go=1"); box = P.locator("textarea"); box.wait_for()
    posts = []; on = lambda r: posts.append(r.url) if r.method == "POST" and "/api/" in r.url else None; P.on("request", on)
    b_(P, "Xong", True).click(); check("Ô trống: Lạc nhắc gõ đề, nút Xong không xám", "Con gõ đề vào ô nhé" in say(P) and b_(P, "Xong", True).is_enabled(), say(P))
    box.fill("con bị bắt nạt qqzz 24 : 4"); b_(P, "Xong", True).click(); P.wait_for_timeout(500); shot(P, "1b-an-toan-go-de")
    check("Gõ đề: từ nguy hiểm được bắt trước, có Tìm người lớn và 111", "111" in say(P) and P.get_by_role("link", name="Tìm người lớn").is_visible(), say(P))
    box.fill("chào bạn"); b_(P, "Xong", True).click(); P.wait_for_timeout(300)
    check("Gõ đề: lời chào thì Lạc đáp ngay tại chỗ, chữ còn nguyên", say(P).startswith("Chào con") and box.input_value() == "chào bạn", say(P))
    check("Gõ đề: chữ nguy hiểm và lời chào không gửi lên máy chủ", not posts, str(posts))
    P.route("**/api/**", lambda r: r.abort() if r.request.method == "POST" else r.continue_())
    box.fill(CAM); b_(P, "Xong", True).click(); P.locator("p[role=alert]").wait_for()
    check("Gõ đề: lỗi mạng hiện ngay trên màn, chữ giữ nguyên", box.input_value() == CAM and b_(P, "Xong", True).is_enabled())
    P.unroute("**/api/**"); b_(P, "Xong", True).click(); b_(P, "Bỏ qua").wait_for()
    check("Gõ đề: bấm lại thì vào bài luôn, không hỏi 'Đúng đề chưa'", b_(P, "Đúng", True).count() == 0)
    raw = b"".join(open(db + x, "rb").read() for x in ("", "-wal") if os.path.exists(db + x))
    check("Chữ nguy hiểm không nằm trong cơ sở dữ liệu", b"qqzz" not in raw)
    P.remove_listener("request", on)


def spoken(b, port):
    P = page_of(b, port, FAKE); open_problem(P, port, CAM); b_(P, "Bỏ qua").click(); P.wait_for_timeout(300)
    b_(P, "Nghe", True).click(); P.wait_for_timeout(100); heard = P.evaluate("window.__said")
    check("Nghe ở đầu trang: đọc đề và câu của Lạc", bool(heard) and "13 quả cam" in heard[-1] and "Chọn phép tính" in heard[-1], str(heard))
    P.wait_for_timeout(300); P.evaluate("window.__said.length = 0")
    open_help(P); P.evaluate("window.__next = ['con chưa hiểu']"); b_(P, "Nói chuyện").click(); P.wait_for_timeout(250); shot(P, "20-dang-noi")
    check("Đang trò chuyện thì không có nút Nghe thứ hai", b_(P, "Nghe", True).count() == 0)
    P.get_by_test_id("picture").wait_for(); check("Nói 'con chưa hiểu': Lạc vẽ và kể lại", "13" in say(P), say(P))
    check("Lạc đọc đúng chữ đang hiện", P.evaluate("window.__said")[0].startswith("Chọn phép tính"), str(P.evaluate("window.__said")))
    P.wait_for_timeout(1500); n = P.evaluate("window.__listens"); P.wait_for_timeout(1500)
    check("Con im lặng thì micro nghỉ, không tự nghe mãi", P.evaluate("window.__listens") == n, str(n))
    P.evaluate("window.__next = ['cộng']"); P.locator("[aria-label='Nói']").click(); b_(P, "Phải", True).wait_for(); shot(P, "21-hoi-lai")
    check("Nghe thấy phép tính: hỏi lại trước khi chấm", "Con nói cộng?" in P.locator("main").inner_text())
    P.evaluate("window.__next = ['mười bảy']"); b_(P, "Phải", True).click(); P.get_by_label("13 + 4 bằng bao nhiêu?").wait_for()
    b_(P, "Phải", True).wait_for(); check("Nói số bằng chữ được hiểu là 17", "Con nói 17?" in P.locator("main").inner_text())
    b_(P, "Phải", True).click(); P.get_by_test_id("eq").wait_for(); check("Xong bài bằng tiếng nói", True)
    open_problem(P, port, CAM); open_help(P); P.evaluate("window.__next = ['DENY']"); b_(P, "Nói chuyện").click(); P.wait_for_timeout(900)
    check("Từ chối micro: báo gõ chữ, vẫn dùng được", "gõ chữ" in P.get_by_test_id("live").inner_text() and P.get_by_label("Nhắn Lạc").is_visible(), P.get_by_test_id("live").inner_text())
    b_(P, "Tắt trò chuyện").click(); check("Tắt được trò chuyện", P.get_by_test_id("live").count() == 0)
    check("Không lỗi trang (tiếng)", not P.errs, str(P.errs[:2])); P.context.close()


def main():
    mic = os.environ.get("LAC_MIC_DIST"); servers = []
    try:
        s1, db = start(PORT, os.environ.get("LAC_DIST_DIR")); servers.append(s1)
        if mic: servers.append(start(PORT + 1, mic)[0])
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME"); b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            typed(b, PORT, db)
            if mic: spoken(b, PORT + 1)
            else: print("BỎ QUA phần nghe: chưa có LAC_MIC_DIST")
            b.close()
    finally:
        for s in servers: stop(s)
    print(f"\n{sum(results)}/{len(results)} đạt. Ảnh: {OUT}"); sys.exit(0 if all(results) else 1)


if __name__ == "__main__": main()
