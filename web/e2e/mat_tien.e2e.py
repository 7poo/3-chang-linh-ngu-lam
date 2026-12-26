"""
Mặt tiền (docs/38, docs/39): trang chào là tủ kính sống, chơi thử không cần đăng nhập, rồi tạo tài khoản đi trọn từ trang chào.
Trình duyệt thật, máy chủ thật, CSDL tạm, dữ liệu GIẢ. Khóa AI GIẢ và địa chỉ AI trỏ vào cổng không ai nghe: không gọi mô hình nào.
Chạy từ web/:  LAC_DIST_DIR=.next-mat python e2e/mat_tien.e2e.py   (cổng 3421; LAC_E2E_BASE để dùng máy chủ đang chạy; LAC_E2E_OUT giữ ảnh)
"""
import os, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import _kh as kh
from _wordcount import count_words

kh.PORT = 3421
kh.BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{kh.PORT}"
check, overflow = kh.check, kh.overflow
SIZES = {"1440": (1440, 810), "1024": (1024, 768), "390": (390, 844), "360": (360, 640)}
WORD_LIMIT = 24  # "khoảng 20 từ kể cả nút", không tính chữ trong màn diễn


def start_server():
    if os.environ.get("LAC_E2E_BASE"): return None
    env = dict(os.environ, LAC_DB=os.path.join(tempfile.mkdtemp(prefix="lac-db-"), "e2e.sqlite"), LAC_SESSION_SECRET=secrets.token_hex(32),
               LAC_MEDIA_DIR=tempfile.mkdtemp(prefix="lac-media-"), LAC_AI_MODE="live", LAC_AI_PROVIDER="deepseek", LAC_AI_KEY="khoa-gia",
               LAC_AI_BASE_URL="http://127.0.0.1:9", LAC_AI_MODEL="gia")
    env.pop("NODE_ENV", None)
    env.setdefault("LAC_DIST_DIR", ".next-mat")
    p = subprocess.Popen(f"npx next dev -p {kh.PORT}", shell=True, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(90):
        try: urllib.request.urlopen(kh.BASE + "/api/health", timeout=5); return p
        except Exception: time.sleep(1)
    kh.stop_server(p); raise SystemExit("Máy chủ không lên")


def shot(page, name, full=False):
    page.wait_for_timeout(400)
    page.screenshot(path=os.path.join(kh.OUT, name + ".png"), full_page=full)


def watch(page, errors):
    """Lỗi trang và lỗi console. Bỏ đúng một thứ đã biết: trình duyệt ghi 401 khi người chưa đăng nhập hỏi phiên."""
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: m.type == "error" and "status of 401" not in m.text and "status of 404" not in m.text and errors.append(m.text))
    page.on("response", lambda r: r.status >= 400 and r.status != 401 and errors.append(f"{r.status} {r.url.replace(kh.BASE, '')}"))


def small(page):
    return page.evaluate("""() => [...document.querySelectorAll('a, button, input, select')].filter(e => e.checkVisibility() && !e.classList.contains('skip'))
      .map(e => [e.ariaLabel || e.innerText || e.tagName, e.getBoundingClientRect()])
      .filter(([, r]) => r.height < 43.5 || r.width < 43.5).map(([t, r]) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`)""")


def stage(page):
    return page.locator("button[data-demo]").get_attribute("data-stage")


def welcome(b, tag, size, errors):
    c = b.new_context(viewport={"width": size[0], "height": size[1]}, locale="vi-VN", has_touch=size[0] < 700)
    P = c.new_page(); watch(P, errors)
    writes = []
    P.on("request", lambda r: r.method != "GET" and "/api/" in r.url and writes.append(r.method + " " + r.url.replace(kh.BASE, "")))
    P.goto(kh.BASE + "/", timeout=180000)
    main_btn = P.get_by_role("link", name="Tạo tài khoản", exact=True); main_btn.wait_for(timeout=180000)
    P.locator("button[data-demo]").wait_for(timeout=180000)
    P.wait_for_function("document.querySelectorAll('canvas[data-drawn]').length === 3", timeout=60000)

    check(f"{tag}: một nút chính cho ba mẹ, một lối đăng nhập, một lối cho con",
          main_btn.count() == 1 and P.get_by_role("link", name="Đăng nhập", exact=True).count() == 1 and P.get_by_role("button", name="Con vào Lạc").count() == 1)
    check(f"{tag}: có dấu Bản thử và phần ba mẹ ghi là Ví dụ", P.get_by_text("Bản thử", exact=True).is_visible() and P.get_by_text("Ví dụ", exact=True).is_visible())
    boxes = [main_btn.bounding_box(), P.get_by_role("button", name="Con vào Lạc").bounding_box()] + [x.bounding_box() for x in P.get_by_role("button", name="Chơi thử:").all()]
    check(f"{tag}: điều chính nằm trọn trong màn đầu", all(r and r["y"] + r["height"] <= size[1] + 0.5 and r["x"] >= 0 and r["x"] + r["width"] <= size[0] + 0.5 for r in boxes), str([round(r["y"] + r["height"]) for r in boxes]))
    check(f"{tag}: không tràn ngang", overflow(P) <= 0, str(overflow(P)))
    check(f"{tag}: đích chạm từ 44px", not small(P), str(small(P)))

    # Đếm chữ ngoài màn diễn: ẩn tạm các phần data-demo rồi đếm bằng bộ đếm dùng chung.
    P.evaluate("document.querySelectorAll('[data-demo]').forEach(e => e.style.visibility = 'hidden')")
    words = count_words(P)
    P.evaluate("document.querySelectorAll('[data-demo]').forEach(e => e.style.visibility = '')")
    check(f"{tag}: trang chào không quá {WORD_LIMIT} từ", words["total"] <= WORD_LIMIT, f"{words['total']}: {words['text']}")

    seen = set()
    for i in range(60):
        seen.add(stage(P))
        if stage(P) == "play": break
        if i == 4: shot(P, f"cuoi-chao-{tag}-1-go")
        P.wait_for_timeout(250)
    check(f"{tag}: màn diễn đi từ gõ ý tưởng tới trò đang chạy", {"type", "reply", "draw", "play"} <= seen, str(seen))
    P.wait_for_timeout(3000); shot(P, f"cuoi-chao-{tag}-2-choi")

    P.get_by_role("button", name="Dừng chuyển động").click()
    before = P.locator("button[data-demo] canvas").evaluate("c => c.toDataURL()")
    P.wait_for_timeout(1200)
    check(f"{tag}: nút dừng làm màn diễn đứng yên", before == P.locator("button[data-demo] canvas").evaluate("c => c.toDataURL()")
          and P.evaluate("document.getAnimations().every(a => a.playState !== 'running')"))
    P.get_by_role("button", name="Cho chuyển động tiếp").click()

    for n, pick in enumerate(P.get_by_role("button", name="Chơi thử:").all()):
        label = pick.get_attribute("aria-label")
        pick.click()
        go = P.get_by_role("button", name="Chơi!"); go.wait_for(timeout=60000)
        go.click(); P.wait_for_function("['play', 'count'].includes(document.querySelector('[data-testid=game]').dataset.state)", timeout=30000)
        P.wait_for_function("document.querySelector('[data-testid=game]').dataset.state === 'play'", timeout=30000)
        P.wait_for_timeout(900); shot(P, f"cuoi-thu-{tag}-{n}")
        P.get_by_role("button", name="Đóng trò chơi").click()
        P.wait_for_timeout(300)
        check(f"{tag}: {label} chơi được khi chưa đăng nhập, đóng về đúng chỗ",
              P.locator("dialog[open]").count() == 0 and P.url.rstrip("/") == kh.BASE and P.evaluate("document.activeElement.getAttribute('aria-label')") == label)
    # Bấm thẳng vào máy trong tranh cũng chơi được; Esc đóng.
    P.locator("button[data-demo]").focus(); P.keyboard.press("Enter")
    P.locator("dialog[open]").wait_for(timeout=60000); P.keyboard.press("Escape"); P.wait_for_timeout(300)
    check(f"{tag}: mở bằng bàn phím, Esc đóng", P.locator("dialog[open]").count() == 0)
    check(f"{tag}: trang chào và chơi thử không ghi gì lên máy chủ", not writes, str(writes))
    return c, P


def signup(P, tag):
    P.get_by_role("link", name="Tạo tài khoản", exact=True).click()
    name = P.get_by_label("Tên đăng nhập"); name.wait_for(timeout=180000)
    shot(P, f"cuoi-tao-tai-khoan-{tag}", True)
    P.get_by_role("button", name="Tạo tài khoản", exact=True).click()
    check(f"{tag}: báo lỗi khi để trống", P.get_by_role("alert").filter(has_text="Tên đăng nhập gồm").is_visible())
    name.fill("mt" + secrets.token_hex(4)); P.get_by_label("Mã PIN, 6 số trở lên").fill("246810")
    P.get_by_role("button", name="Tạo tài khoản", exact=True).click()
    kid = P.get_by_label("Tên gọi ở nhà"); kid.wait_for(timeout=180000)
    kid.fill("Bin"); P.get_by_role("button", name="9 tuổi").click()
    check(f"{tag}: thêm con không tràn ngang", overflow(P) <= 0)
    shot(P, f"cuoi-them-con-{tag}", True)
    P.get_by_role("button", name="Tiếp").click()
    journey = P.get_by_role("switch", name="Ghi lại hành trình của con"); journey.wait_for(timeout=180000)
    switches = P.get_by_role("switch").all()
    check(f"{tag}: ba quyền đều TẮT sẵn", len(switches) == 3 and all(s.get_attribute("aria-checked") == "false" for s in switches))
    text = P.inner_text("main")
    check(f"{tag}: nói rõ ghi gì, không ghi gì, tắt là xóa", all(w in text for w in ("Ghi:", "Không ghi:", "Tắt là xóa", "Bản thử cho người lớn", "Trung Quốc")))
    shot(P, f"cuoi-quyen-{tag}", True)
    P.get_by_role("link", name="Để sau").click()
    nav = P.get_by_role("navigation", name="Khu của ba mẹ"); nav.wait_for(timeout=180000); P.wait_for_timeout(1500)
    check(f"{tag}: đủ ba mục và một nút đưa máy", [nav.get_by_role("link", name=n).count() for n in ("Hôm nay", "Hành trình", "Gia đình")] == [1, 1, 1] and nav.get_by_role("link").count() == 3
          and P.get_by_role("button", name="Đưa máy cho Bin").count() == 1 and P.get_by_role("button", name="Đưa máy cho Bin").is_visible())
    shot(P, f"cuoi-hom-nay-trong-{tag}")
    nav.get_by_role("link", name="Gia đình").click()
    journey = P.get_by_role("switch", name="Ghi lại hành trình của con"); journey.wait_for(timeout=180000)
    journey.click(); P.wait_for_function("[...document.querySelectorAll('[role=switch]')].at(-1).getAttribute('aria-checked') === 'true'", timeout=60000)
    journey.click()
    keep = P.get_by_role("button", name="Giữ lại"); keep.wait_for()
    check(f"{tag}: tắt hành trình phải xác nhận vì sẽ xóa", journey.get_attribute("aria-checked") == "true")
    keep.click(); journey.click(); P.get_by_role("button", name="Tắt và xóa").click()
    P.wait_for_function("[...document.querySelectorAll('[role=switch]')].at(-1).getAttribute('aria-checked') === 'false'", timeout=60000)
    check(f"{tag}: Gia đình không tràn ngang, đích chạm từ 44px", overflow(P) <= 0 and not small(P), f"{overflow(P)} {small(P)}")
    shot(P, f"cuoi-gia-dinh-{tag}", True)


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            for tag, size in SIZES.items():
                errors = []
                c, P = welcome(b, tag, size, errors)
                signup(P, tag)
                c.clear_cookies()
                P.goto(kh.BASE + "/phu-huynh/dang-nhap"); P.get_by_label("Mã PIN").wait_for(timeout=180000); shot(P, f"cuoi-dang-nhap-{tag}", True)
                check(f"{tag}: không lỗi console hay lỗi trang", not errors, str(errors[:6]))
                c.close()

            errors = []
            c = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN", reduced_motion="reduce")
            P = c.new_page(); watch(P, errors)
            P.goto(kh.BASE + "/", timeout=180000); P.locator("button[data-demo]").wait_for(timeout=180000); P.wait_for_timeout(1500)
            check("Giảm chuyển động: màn diễn đứng ở cảnh đang chơi, không cần nút dừng",
                  stage(P) == "play" and P.get_by_role("button", name="Dừng chuyển động").count() == 0 and P.evaluate("document.getAnimations().filter(a => a.playState === 'running').length") == 0)
            shot(P, "cuoi-chao-giam-chuyen-dong")
            P.get_by_role("button", name="Con vào Lạc").click()
            P.get_by_role("button", name="Vào Lạc", exact=True).wait_for()
            shot(P, "cuoi-con-dang-nhap", True)
            P.get_by_role("button", name="Xem Lạc làm được gì").click()
            check("Từ màn đăng nhập của con quay lại được trang chào", P.get_by_role("link", name="Tạo tài khoản", exact=True).is_visible())
            check("Màn của con: không lỗi", not errors, str(errors))
            b.close()
    finally:
        kh.stop_server(srv)
    bad = [r for r in kh.results if not r[1]]
    print(f"\n{len(kh.results) - len(bad)}/{len(kh.results)} đạt. Ảnh: {kh.OUT}")
    sys.exit(1 if bad else 0)


main()
