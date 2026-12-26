"""
docs/38, phía ba mẹ: đăng ký → bật AI → giao việc → đưa máy → con bấm Xong rồi → trả máy → ba mẹ đồng ý. Đếm số lần chạm.
Trình duyệt thật, máy chủ thật, CSDL tạm, dữ liệu GIẢ. Khóa AI GIẢ và địa chỉ AI trỏ vào cổng không ai nghe: không gọi mô hình nào.
Chạy từ web/:  LAC_DIST_DIR=.next-don python e2e/ba_me.e2e.py   (cổng 3423; LAC_E2E_OUT để giữ ảnh)
"""
import os, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import _kh as kh

kh.PORT = int(os.environ.get("LAC_E2E_PORT", "3423"))
kh.BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{kh.PORT}"
check, api, overflow = kh.check, kh.api, kh.overflow
SIZES = {"390": {"width": 390, "height": 844}, "1280": {"width": 1280, "height": 800}}
TASK = "Gấp quần áo"
QUESTION = "Lan có 12 cái kẹo, cho Nam 5 cái. Hỏi Lan còn mấy cái kẹo?"
HERO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="55" r="35" fill="#f4a261"/><circle cx="38" cy="48" r="5" fill="#22304f"/><circle cx="62" cy="48" r="5" fill="#22304f"/></svg>'
SPEC = {"v": 1, "title": "Mèo Hứng Cá", "kind": "hung", "hero": {"name": "Mèo", "look": "mèo cam"},
        "things": [{"id": "a", "name": "cá", "look": "cá xanh", "good": True, "points": 1, "size": 1, "rate": 0.8},
                   {"id": "b", "name": "đá", "look": "cục đá", "good": False, "points": 0, "size": 1, "rate": 0.4}],
        "twists": [], "brain": {"t": "tinh", "op": "nhan", "table": 7, "max": 70}, "level": 2, "sky": "#bfe6ff", "ground": "#9fd996", "speed": 2, "lives": 5, "seconds": 45,
        "win": "Mèo no rồi!", "lose": "Mèo đói quá!", "hello": "Hứng cá nào!", "more": ["Cá to hơn", "Thêm trùm", "Ban đêm"]}


def start_server():
    if os.environ.get("LAC_E2E_BASE"): return None
    env = dict(os.environ, LAC_DB=os.path.join(tempfile.mkdtemp(prefix="lac-db-"), "e2e.sqlite"), LAC_SESSION_SECRET=secrets.token_hex(32),
               LAC_MEDIA_DIR=tempfile.mkdtemp(prefix="lac-media-"), LAC_AI_MODE="live", LAC_AI_PROVIDER="deepseek", LAC_AI_KEY="khoa-gia",
               LAC_AI_BASE_URL="http://127.0.0.1:9", LAC_AI_MODEL="gia")
    env.pop("NODE_ENV", None)
    env.setdefault("LAC_DIST_DIR", ".next-don")
    p = subprocess.Popen(f"npx next dev -p {kh.PORT}", shell=True, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(90):
        try: urllib.request.urlopen(kh.BASE + "/api/health", timeout=5); return p
        except Exception: time.sleep(1)
    kh.stop_server(p); raise SystemExit("Máy chủ không lên")


class Hand:
    """Đếm mỗi lần chạm (bấm nút, chạm vào ô để gõ). Gõ phím không tính."""
    def __init__(self): self.n = 0
    def tap(self, locator):
        locator.click(timeout=60000); self.n += 1
    def type(self, locator, text):
        self.tap(locator); locator.page.keyboard.type(text)


def shot(page, name, full=True):
    page.wait_for_timeout(500)
    page.screenshot(path=os.path.join(kh.OUT, name + ".png"), full_page=full)


def small(page):
    return page.evaluate("""() => [...document.querySelectorAll('.parent-theme a, .parent-theme button, .parent-theme input:not([type=checkbox]), .parent-theme select')]
      .filter(e => e.checkVisibility()).map(e => [e.ariaLabel || e.innerText || e.tagName, e.getBoundingClientRect()])
      .filter(([, r]) => r.height < 43.5 || r.width < 43.5).map(([t, r]) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`)""")


def layout(page, name):
    check(f"{name}: không tràn ngang, đích chạm đủ lớn", overflow(page) <= 0 and not small(page), f"{overflow(page)} {small(page)}")


def flow(b, tag, size):
    errors = []
    c = b.new_context(viewport=size, locale="vi-VN", has_touch=size["width"] < 700)
    P = c.new_page()
    P.on("pageerror", lambda e: errors.append(str(e)))
    P.goto(kh.BASE + "/", timeout=120000)
    start = P.get_by_role("link", name="Tạo tài khoản", exact=True)
    start.wait_for(timeout=120000); shot(P, f"{tag}-0-chao")

    # ---------- đăng ký tới lúc con cầm máy ----------
    h = Hand()
    h.tap(start)
    P.wait_for_url("**/phu-huynh/dang-nhap**", timeout=120000)
    login = "bm" + secrets.token_hex(4)
    P.get_by_label("Tên đăng nhập").wait_for(timeout=120000); layout(P, f"{tag} đăng ký"); shot(P, f"{tag}-1-dang-ky")
    h.type(P.get_by_label("Tên đăng nhập"), login)
    h.type(P.get_by_label("Mã PIN, 6 số trở lên"), "246810")
    h.tap(P.get_by_role("button", name="Tạo tài khoản", exact=True))
    name = P.get_by_label("Tên gọi ở nhà"); name.wait_for(timeout=120000)
    h.type(name, "Bin")
    h.tap(P.get_by_role("button", name="9 tuổi"))
    layout(P, f"{tag} tên và tuổi"); shot(P, f"{tag}-2-con")
    h.tap(P.get_by_role("button", name="Tiếp"))
    ai = P.get_by_role("switch", name="Cho con nói chuyện với AI"); ai.wait_for(timeout=120000)
    games = P.get_by_role("switch", name="Lưu trò con làm")
    check("Cả hai công tắc mặc định TẮT", ai.get_attribute("aria-checked") == "false" and games.get_attribute("aria-checked") == "false")
    text = P.inner_text("main")
    check("Hiện sẵn gửi gì, công ty nào, nước nào, và là bản thử", all(w in text for w in ("lời con gõ", "ảnh bài", "DeepSeek", "Trung Quốc", "Bản thử cho người lớn", "không gửi cho công ty nào")), text[:400])
    layout(P, f"{tag} công tắc"); shot(P, f"{tag}-3-cong-tac-tat")
    h.tap(ai); P.wait_for_function("document.querySelector('[role=switch]').getAttribute('aria-checked') === 'true'", timeout=60000)
    h.tap(games); P.wait_for_function("document.querySelectorAll('[role=switch]')[1].getAttribute('aria-checked') === 'true'", timeout=60000)
    shot(P, f"{tag}-4-cong-tac-bat")
    setup_taps = h.n

    # ---------- giao một việc ----------
    h.tap(P.get_by_role("link", name="Để sau"))
    give = P.get_by_role("button", name="+ Giao việc cho con"); give.wait_for(timeout=120000)
    layout(P, f"{tag} trang ba mẹ trống"); shot(P, f"{tag}-5-trang-trong", full=False)
    before = h.n
    h.tap(give)
    box = P.get_by_label("Việc giao cho Bin"); box.wait_for(timeout=60000)
    check("Mở bảng giao việc là gõ được ngay", box.evaluate("e => e === document.activeElement"))
    P.keyboard.type(TASK)
    h.tap(P.get_by_role("button", name="Giao", exact=True))
    P.get_by_text(f"Đã giao: {TASK}").wait_for(timeout=60000)
    assign_taps = h.n - before

    # ---------- đưa máy ----------
    before = h.n
    h.tap(P.get_by_role("button", name="Đóng", exact=True))
    h.tap(P.get_by_role("button", name="Đưa máy cho Bin"))
    done = P.get_by_role("button", name=f"Cùng làm: {TASK}"); done.wait_for(timeout=120000)
    to_child = setup_taps + (h.n - before)
    check("Đăng ký tới lúc con cầm máy không quá 12 chạm", to_child <= 12, str(to_child))
    check("Giao một việc không quá 2 chạm (không tính gõ)", assign_taps <= 2, str(assign_taps))
    shot(P, f"{tag}-6-con", full=False)

    # Trên máy con: một trò được cất và một bài Toán được mở (bộ giải bằng mã, không cần AI).
    st, _ = api(c, "PUT", "/api/lac/games", {"spec": SPEC, "sprites": {"hero": HERO}, "best": 3, "played": True})
    check("Máy con cất được trò", st == 200, str(st))
    st, lesson = api(c, "POST", "/api/tutor", {"text": QUESTION})
    check("Máy con mở được một bài Toán", st == 200 and lesson.get("kind") == "lesson", f"{st} {str(lesson)[:200]}")
    st, _ = api(c, "GET", "/api/lac/lessons")
    check("Phiên con không đọc được danh sách bài dành cho ba mẹ", st == 403, str(st))

    h.tap(done)
    h.tap(P.get_by_role("button", name="Con tự làm"))
    h.tap(P.get_by_role("button", name="Đóng", exact=True).last)
    P.get_by_role("button", name=f"Cùng làm: {TASK}").wait_for(state="detached", timeout=60000)

    # ---------- trả máy: chỉ PIN ----------
    before = h.n
    h.tap(P.get_by_role("button", name="Trả máy cho ba mẹ"))
    pin = P.get_by_label("Mã PIN"); pin.wait_for(timeout=120000)
    P.get_by_text(login).wait_for(timeout=60000)
    check("Trả máy về không phải gõ lại tên đăng nhập", P.get_by_label("Tên đăng nhập").count() == 0)
    layout(P, f"{tag} trả máy"); shot(P, f"{tag}-7-pin")
    h.type(pin, "246810")
    h.tap(P.get_by_role("button", name="Vào", exact=True))
    yes = P.get_by_role("button", name=f"Đồng ý: {TASK}"); yes.wait_for(timeout=120000)
    back_taps = h.n - before
    text = P.inner_text("main")
    check("Trang chính có đủ: việc chờ, giao việc, đưa máy",
          all(w in text for w in ("Chờ ba mẹ", TASK, "Giao việc cho con"))
          and P.get_by_role("button", name="Đưa máy cho Bin").is_visible(), text[:600])
    check("Trang chính không nhắc lại đề con gõ, không còn khối trò và bài đã mở",
          "cái kẹo" not in text and "Trò con vừa làm" not in text and "Bài con đã mở" not in text, text[:600])
    check("Không nói con đã hiểu", "con đã hiểu" not in text.lower() and "đã nắm" not in text.lower())
    layout(P, f"{tag} trang ba mẹ"); shot(P, f"{tag}-8-trang-chinh"); shot(P, f"{tag}-8b-man-dau", full=False)
    before = h.n
    h.tap(yes)
    P.get_by_role("region", name="Chờ ba mẹ").wait_for(state="detached", timeout=60000)
    confirm_taps = h.n - before
    check("Đồng ý một chạm", confirm_taps == 1)

    # ---------- cài đặt ----------
    P.get_by_role("navigation", name="Khu của ba mẹ").get_by_role("link", name="Gia đình").click()
    ai = P.get_by_role("switch", name="Cho con nói chuyện với AI"); ai.wait_for(timeout=120000)
    layout(P, f"{tag} cài đặt"); shot(P, f"{tag}-10-cai-dat")
    ai.click(); P.wait_for_function("document.querySelector('[role=switch]').getAttribute('aria-checked') === 'false'", timeout=60000)
    check("Tắt AI một chạm, công tắc trò vẫn giữ", P.get_by_role("switch", name="Lưu trò con làm").get_attribute("aria-checked") == "true")

    for old in ("/phu-huynh/tien-bo", "/phu-huynh/giao-may", "/tien-bo/vuon", "/hoi-bai/luyen", "/choi", "/viec-hom-nay", "/gioi-thieu"):
        r = c.request.get(kh.BASE + old, max_redirects=0)
        check(f"Đường cũ {old} được chuyển hướng", r.status in (307, 308), str(r.status))

    check(f"{tag}: trình duyệt không có lỗi trang", not errors, str(errors))
    print(f"CHẠM [{tag}px] đăng ký -> con cầm máy: {to_child} | giao một việc: {assign_taps} | trả máy -> thấy việc chờ: {back_taps} | đồng ý: {confirm_taps}", flush=True)
    c.close()


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            for tag, size in SIZES.items():
                flow(b, tag, size)
            b.close()
    finally:
        kh.stop_server(srv)
    bad = [r for r in kh.results if not r[1]]
    print(f"\n{len(kh.results) - len(bad)}/{len(kh.results)} đạt. Ảnh: {kh.OUT}")
    sys.exit(1 if bad else 0)


main()
