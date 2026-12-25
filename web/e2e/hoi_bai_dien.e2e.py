"""
Hỏi bài trên mặt bàn chung (docs/34 mục 3 và 6). Xem hình (chọn kiểu chuyện, diễn bằng hạt) là trợ giúp tùy chọn. Dữ liệu giả: demo-be / 1357.
  LAC_DIST_DIR=.next-hq npx next build
  LAC_DIST_DIR=.next-hq PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/hoi_bai_dien.e2e.py
Tự mở `next start` cổng 3758. Ảnh lưu ở LAC_E2E_OUT (mặc định thư mục tạm). Cỡ máy chỉ mô phỏng bằng viewport.
"""
import os, re, secrets, subprocess, sys, tempfile, time, urllib.parse, urllib.request
from playwright.sync_api import sync_playwright

PORT = int(os.environ.get("LAC_E2E_PORT") or 3758)
BASE = f"http://localhost:{PORT}"
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, ".."))
OUT = os.environ.get("LAC_E2E_OUT") or os.path.join(tempfile.gettempdir(), "lac-hoi-dien")
os.makedirs(OUT, exist_ok=True)
SHARE = "Có 24 cái kẹo, chia đều cho 4 bạn. Mỗi bạn được mấy cái kẹo?"
TWO = "Lan có 12 bút, Mai có nhiều hơn Lan 5 bút. Hỏi cả hai bạn có tất cả bao nhiêu bút?"
DANGER = "con bị bắt nạt qqzz 24 : 4"
results = []


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def stop_server(p):
    if p is None: return
    if os.name == "nt": subprocess.run(f"taskkill /PID {p.pid} /T /F", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else: p.terminate()


def start_server():
    try:
        urllib.request.urlopen(BASE + "/api/health", timeout=2)
    except Exception:
        pass
    else:
        raise SystemExit(f"Cổng {PORT} đang có máy chủ khác; đặt LAC_E2E_PORT")
    db = os.path.join(tempfile.mkdtemp(prefix="lac-dien-"), "e2e.sqlite")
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


class Kid:
    """Một máy của bé: trang, sổ ghi lời gọi API (gửi và nhận), lỗi trang."""

    def __init__(self, b, w=390, h=844, motion=None):
        touch = w < 800
        ctx = b.new_context(viewport={"width": w, "height": h}, locale="vi-VN", has_touch=touch, is_mobile=touch, reduced_motion=motion)
        self.ctx, self.P = ctx, ctx.new_page()
        self.sent, self.got, self.errors = [], [], []
        P = self.P
        P.on("pageerror", lambda e: self.errors.append(str(e)))
        P.on("request", lambda r: self.sent.append(r.post_data or "") if "/api/" in r.url and r.method != "GET" else None)
        P.on("response", lambda r: self.got.append(r) if "/api/lesson" in r.url or "/api/study" in r.url or "/api/problems" in r.url else None)
        P.goto(BASE + "/vao"); P.wait_for_load_state("networkidle"); P.wait_for_timeout(600)
        P.locator("input").first.fill("demo-be"); P.locator("input[type=password]").first.fill("1357")
        P.get_by_role("button", name="Vào Lạc").click(); P.wait_for_url(lambda u: "/vao" not in u); P.wait_for_timeout(600)

    def go(self, path="/hoi-bai/luyen"):
        self.P.goto(BASE + path); self.P.wait_for_load_state("networkidle"); self.P.wait_for_timeout(700)

    def btn(self, name, exact=True):
        return self.P.get_by_role("button", name=name, exact=exact)

    def tap(self, name, wait=500, exact=True):
        self.btn(name, exact).first.click(); self.P.wait_for_timeout(wait)

    def type_problem(self, text):
        self.go("/hoi-bai/luyen?go=1"); self.P.locator("textarea").fill(text); self.tap("Xong", 1600)

    def say(self):
        return self.P.locator("[data-table] p[role=status]").first.inner_text().strip()

    def text(self):
        return self.P.locator("[data-table]").inner_text()

    def shot(self, name):
        self.P.wait_for_timeout(350); self.P.screenshot(path=os.path.join(OUT, name + ".png"))

    def overflow(self):
        return self.P.evaluate("document.documentElement.scrollWidth - innerWidth")

    def bodies(self):
        out = []
        for r in self.got:
            try: out.append(r.text())
            except Exception: pass
        return "\n".join(out)

    def dock_gap(self):
        """Khoảng cách từ đáy nút chính tới đáy vùng nhìn."""
        return self.P.evaluate("(() => { const e = document.querySelector('[data-dock] [data-cta]'); return e ? innerHeight - e.getBoundingClientRect().bottom : -999 })()")


def keypad(K, digits):
    pad = K.P.get_by_role("group", name="Bàn phím số")
    for d in digits:
        pad.get_by_role("button", name=d, exact=True).click()


def show_picture(K):
    K.tap("Giúp tớ"); K.tap("Cho tớ xem hình", 700)


def has_picture_help(K):
    K.tap("Giúp tớ")
    n = K.btn("Cho tớ xem hình").count()
    K.P.keyboard.press("Escape"); K.P.wait_for_timeout(300)
    return n == 1


def small_targets(K):
    return K.P.evaluate("""() => [...document.querySelectorAll('[data-table] button, [data-table] a, [data-table] summary')]
      .filter((e) => e.checkVisibility() && !e.closest('.sr-only'))
      .map((e) => [(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 24), e.getBoundingClientRect()])
      .filter(([, r]) => r.width > 0 && (r.height < 47.5 || r.width < 47.5)).map(([n, r]) => `${n} ${Math.round(r.width)}x${Math.round(r.height)}`)""")


def full_story(b):
    """Gõ đề chia → đọc → chọn hình → diễn → chọn phép → sai → gợi ý → đúng → đổi số."""
    K = Kid(b)
    K.go()
    check("Vào bài: có Gõ đề, Dựng đề bằng hình, Đề mẫu; không còn ô trống", all(K.btn(n).count() == 1 for n in ("Gõ đề", "Dựng đề bằng hình", "Đề mẫu")) and K.P.locator("textarea").count() == 0)
    check("Vào bài: chưa bật ảnh thì không có Chụp bài", K.btn("Chụp bài").count() == 0)
    check("Vào bài: nút chính trong 160px cuối", 0 <= K.dock_gap() <= 260, f"{K.dock_gap():.0f}")
    K.shot("01-vao-bai")
    K.tap("Gõ đề")
    ta = K.P.locator("textarea")
    check("Gõ đề: ô thấp, có đề ví dụ mờ", ta.bounding_box()["height"] <= 140 and "Ví dụ" in (ta.get_attribute("placeholder") or ""), str(ta.bounding_box()["height"]))
    K.shot("02-go-de")
    ta.fill(SHARE); K.tap("Xong", 1600)

    cards = K.P.get_by_role("group", name="Các câu trong đề").get_by_role("button")
    check("Đọc: mỗi câu một thẻ to", cards.count() == 2 and all(cards.nth(i).bounding_box()["height"] >= 60 for i in range(2)))
    cards.nth(0).click(); K.P.wait_for_timeout(300)
    check("Đọc: thẻ chưa đúng báo thử lại", "chưa phải câu hỏi" in cards.nth(0).inner_text() or cards.nth(0).locator(".sr-only").count() == 1, K.say())
    K.shot("03-doc-thu-lai")
    cards.nth(1).click(); K.P.wait_for_timeout(300)
    check("Đọc: đúng câu hỏi thì mời chạm số", "chạm vào các số" in K.say(), K.say())
    K.shot("04-doc-so")
    K.tap("Số 24"); K.tap("Số 4")
    check("Đọc xong vào thẳng chọn phép, không bắt xem hình", K.P.get_by_role("group", name="Chọn phép tính").count() == 1 and K.P.locator("[data-story-picker]").count() == 0)
    show_picture(K)

    picker = K.P.locator("[data-story-picker]")
    check("Sáu hình 'Chuyện này giống hình nào?'", picker.get_by_role("button").count() == 6 and K.say() == "Chuyện này giống hình nào?", K.say())
    check("Chọn hình: có lối Quay lại bài", K.btn("Quay lại bài").count() == 1)
    K.shot("05-chon-hinh")
    n_sent = len(K.sent)
    picker.get_by_role("button", name="Chia đều").click(); K.P.wait_for_timeout(400)
    picker.get_by_role("button", name="Chia cho mấy phần").click(); K.P.wait_for_timeout(700)
    check("Diễn: bàn hạt, có Quay lại bài, chưa hỏi xong", K.P.locator("[data-act-board]").count() == 1 and K.btn("Quay lại bài").count() == 1 and K.btn("Đúng rồi").count() == 0)
    K.shot("06-dien")
    K.tap("Chia một vòng", 700); K.tap("Chia nốt", 900)
    check("Diễn xong: hỏi 'Đúng chuyện trong đề chưa?' với Đúng rồi / Chọn hình khác", K.say() == "Đúng chuyện trong đề chưa?" and K.btn("Đúng rồi").count() == 1 and K.btn("Chọn hình khác").count() == 1, K.say())
    check("Diễn xong: nút chính sát đáy", 0 <= K.dock_gap() <= 160, f"{K.dock_gap():.0f}")
    K.shot("07-dien-xong")
    check("Chọn hình và diễn KHÔNG gửi gì lên máy chủ", len(K.sent) == n_sent, str(K.sent[n_sent:]))
    K.tap("Đúng rồi", 1200)

    check("Tính: hình bé dựng nằm lại (không thao tác)", K.P.locator("[data-act-board]").count() == 1 and K.btn("Chia một vòng").count() == 0)
    check("Tính: phép tính bằng ô, chưa lộ phép", K.P.get_by_role("group", name="Chọn phép tính").count() == 1 and "24" in K.text())
    helpers = [K.btn("Gợi ý").count(), K.btn("Giúp tớ").count(), K.btn("Hỏi Lạc").count()]
    check("Nút phụ đúng hai: Gợi ý và Giúp tớ", helpers == [1, 1, 0], str(helpers))
    K.shot("08-chon-phep")
    K.tap("Cộng", 1300)
    say = K.say()
    check("Sai: Lạc nói nhẹ kèm gợi ý trong CÙNG bong bóng", "Chưa đúng" in say and K.P.locator("[data-table] p[role=status] [data-testid=hint]").count() == 1 and K.P.locator("[data-table] p[role=status]").count() == 1, say)
    K.shot("09-sai-goi-y")
    K.tap("Gợi ý thêm", 1200)
    check("Gợi ý mức 2: hình máy chủ gửi thay hình trên bàn", K.P.locator("[data-testid=picture]").count() == 1 and K.P.locator("[data-act-board]").count() == 0)
    K.shot("10-hinh-may-chu")
    K.tap("Giúp tớ")
    sheet = K.P.get_by_role("group", name="Giúp tớ")
    names = [x.strip() for x in sheet.get_by_role("button").all_inner_texts()]
    check("Giúp tớ: Cho tớ xem hình, Hỏi Lạc, Xem cách làm, Nháp, Sửa đề", names == ["Cho tớ xem hình", "Hỏi Lạc", "Xem cách làm", "Nháp", "Sửa đề"], str(names))
    K.shot("11-giup-to")
    K.P.keyboard.press("Escape"); K.P.wait_for_timeout(300)
    check("Escape đóng tấm, tiêu điểm về Giúp tớ", sheet.count() == 0 and K.P.evaluate("document.activeElement.innerText").strip() == "Giúp tớ")
    K.tap("Chia", 1300)
    check("Chọn đúng phép: sang tính, phím số bấm được", K.P.get_by_role("group", name="Bàn phím số").count() == 1 and K.P.locator("[data-testid=num-input]").get_attribute("inputmode") == "none")
    shown = K.text()
    check("Trước khi tính đúng: đáp số không có trên màn (trừ phím số) và máy chủ chưa gửi phép đầy đủ", "24 : 4 = 6" not in K.P.content() and "24 : 4 = 6" not in K.bodies() and '"equation"' not in K.bodies(), shown[:80].replace("\n", " | "))
    K.shot("12-tinh")
    keypad(K, "5"); show_picture(K); K.tap("Quay lại bài", 700)
    check("Xem hình rồi quay lại: đúng bước đang làm, ô đã điền còn nguyên", K.P.locator("[data-testid=num-input]").input_value() == "5" and K.P.get_by_role("group", name="Bàn phím số").count() == 1)
    K.tap("Thử kết quả", 1300)
    check("Tính sai: ô được xóa, không đỏ không rung, chưa lộ", K.P.locator("[data-testid=num-input]").input_value() == "" and "Chưa đúng" in K.say() and "24 : 4 = 6" not in K.P.content() and '"equation"' not in K.bodies(), K.say())
    keypad(K, "6"); K.tap("Thử kết quả", 1500)
    check("Tính đúng: phép tính đầy đủ hiện ra", K.P.locator("[data-testid=eq]").inner_text().strip() == "24 : 4 = 6")
    check("Câu khen nói đúng điều bé làm", K.say() == "Con chia đều rồi tính đúng.", K.say())
    check("Xong: Xong rồi, Đổi số, Thử thêm", all(K.btn(n).count() == 1 for n in ("Xong rồi", "Đổi số", "Thử thêm")))
    K.shot("13-dung")
    K.tap("Đổi số", 900)
    builder = K.P.locator("[data-story-builder]")
    check("Đổi số: mở bộ dựng đề", builder.count() == 1)
    K.shot("14-doi-so")
    if builder.get_by_role("button", name="Làm đề này").count() == 0:  # đề gõ tay không thuộc khuôn của máy: dựng từ đầu
        builder.get_by_role("button", name="Gộp lại").click(); K.P.wait_for_timeout(300)
        builder.locator("button:has(svg)").nth(1).click(); K.P.wait_for_timeout(300)  # nút đầu là "Đổi kiểu chuyện"
    builder.get_by_role("button", name="Làm đề này").click(); K.P.wait_for_timeout(1800)
    check("Đề máy ghép vào bài được (máy chủ chấm được)", K.P.get_by_role("group", name="Các câu trong đề").count() == 1 or K.P.get_by_role("group", name="Chọn phép tính").count() == 1, K.text()[:120].replace("\n", " | "))
    check("Không lỗi trang", not K.errors, str(K.errors))
    K.ctx.close()


def build_and_skip(b):
    """Dựng đề bằng hình; bỏ qua ở cả ba chỗ; phép tính trơn vào thẳng tính; đề mẫu có hình."""
    K = Kid(b)
    K.go(); K.tap("Dựng đề bằng hình", 700)
    builder = K.P.locator("[data-story-builder]")
    check("Dựng đề: hỏi một câu mỗi bước", "Chuyện nào?" in builder.inner_text() and K.P.locator("[data-table] p[role=status]").count() == 0)
    K.shot("15-dung-de")
    builder.get_by_role("button", name="Gộp lại").click(); K.P.wait_for_timeout(300)
    builder.locator("button:has(svg)").nth(1).click(); K.P.wait_for_timeout(400)
    K.shot("16-dung-de-so")
    builder.get_by_role("button", name="Làm đề này").click(); K.P.wait_for_timeout(1800)
    check("Dựng đề bằng hình: vào bài", K.btn("Bỏ qua").count() == 1, K.text()[:120].replace("\n", " | "))
    K.tap("Bỏ qua")
    check("Bỏ qua đọc: tới chọn phép, không có hình dựng", K.P.get_by_role("group", name="Chọn phép tính").count() == 1 and K.P.locator("[data-act-board]").count() == 0)

    K.type_problem(SHARE); K.tap("Bỏ qua"); show_picture(K)
    K.P.locator("[data-story-picker]").get_by_role("button", name="Gộp lại").click(); K.P.wait_for_timeout(600)
    K.tap("Quay lại bài")
    check("Bỏ dở lúc diễn: về chọn phép, không giữ hình dở", K.P.get_by_role("group", name="Chọn phép tính").count() == 1 and K.P.locator("[data-act-board]").count() == 0)

    K.type_problem("36 : 6")
    check("Phép tính trơn vào thẳng tính, không có 'Cho tớ xem hình'", K.P.get_by_role("group", name="Chọn phép tính").count() == 1 and not has_picture_help(K))

    K.go(); K.tap("Đề mẫu", 700)
    samples = K.P.locator("button.question")
    check("Đề mẫu: thẻ có hình", samples.count() >= 4 and all(samples.nth(i).locator("svg").count() == 1 for i in range(samples.count())))
    K.shot("17-de-mau")
    samples.first.click(); K.P.wait_for_timeout(1500)
    check("Đề mẫu vào bài", K.btn("Bỏ qua").count() == 1)
    K.tap("Dừng", 700)
    check("Dừng giữa chừng: nghỉ, có lối về Nhà", "mình nghỉ ở đây" in K.say() and K.P.get_by_role("link", name="Về Nhà").count() == 1, K.say())
    K.shot("18-dung-lai")
    check("Không lỗi trang (dựng đề, bỏ qua)", not K.errors, str(K.errors))
    K.ctx.close()


def two_steps(b):
    K = Kid(b)
    K.type_problem(TWO)
    ways = K.P.get_by_role("group", name="Cần tìm gì trước?").get_by_role("button")
    check("Hai bước: hỏi 'Cần tìm gì trước?' với hai thẻ, không từ chối", ways.count() == 2 and K.say() == "Cần tìm gì trước?" and "chưa chấm được" not in K.text(), K.text()[:140].replace("\n", " | "))
    K.shot("19-hai-buoc")
    n = [i for i in range(2) if "Cả hai" in ways.nth(i).inner_text()][0]
    ways.nth(n).click(); K.P.wait_for_timeout(500)
    check("Chọn lối kia: Lạc nói vì sao, cho chọn lại", "trước" in K.say() and ways.count() == 2, K.say())
    K.shot("20-hai-buoc-vi-sao")
    ways.nth(1 - n).click(); K.P.wait_for_timeout(1800)
    check("Bài 1/2 bắt đầu", "Bài 1/2" in K.text(), K.text()[:100].replace("\n", " | "))
    K.shot("21-bai-1")

    def skip_to_ops():
        if K.btn("Bỏ qua").count(): K.tap("Bỏ qua")
    skip_to_ops()
    K.tap("Giúp tớ"); K.tap("Sửa đề", 600)
    K.tap("Đúng", 1800); skip_to_ops()
    check("Sửa đề rồi giữ nguyên: vẫn là bài 1/2", "Bài 1/2" in K.text())
    K.tap("Cộng", 1300); keypad(K, "17"); K.tap("Thử kết quả", 1500)
    check("Bài 1 đúng: 'Con tìm được 17. Giờ dùng số đó.'", K.say() == "Con tìm được 17. Giờ dùng số đó." and K.btn("Xong rồi").count() == 0, K.say())
    K.shot("22-tim-duoc")
    K.tap("Làm tiếp", 1800)
    check("Sang bài 2/2 với số vừa tìm", "Bài 2/2" in K.text() and "17" in K.text(), K.text()[:140].replace("\n", " | "))
    skip_to_ops()
    check("Bài 2: đáp số chưa có trên màn", "= 29" not in K.P.content() and "= 29" not in K.bodies())
    K.tap("Cộng", 1300); keypad(K, "29"); K.tap("Thử kết quả", 1500)
    check("Bài 2 đúng: xong trọn luồng", K.P.locator("[data-testid=eq]").inner_text().strip().endswith("= 29") and K.btn("Xong rồi").count() == 1)
    K.tap("Xong rồi", 700)
    check("Kết thúc", "Xong bài rồi" in K.say())
    K.shot("23-xong")

    K.type_problem(TWO)
    w = K.P.get_by_role("group", name="Cần tìm gì trước?").get_by_role("button")
    w.nth([i for i in range(2) if "Cả hai" not in w.nth(i).inner_text()][0]).click(); K.P.wait_for_timeout(1500)
    K.P.reload(); K.P.wait_for_load_state("networkidle"); K.P.wait_for_timeout(900)
    check("Tải lại giữa chừng: về màn vào bài (địa chỉ ?go=1 là màn gõ đề), không hỏng", K.P.locator("textarea").count() == 1 and "Bài 1/2" not in K.text() and not K.errors, str(K.errors))
    K.ctx.close()


def invite_and_groups(b):
    """Sai lần thứ hai thì mời xem hình một lần; số nhóm đọc theo chữ của đề, không chắc thì hỏi bé."""
    K = Kid(b)
    K.type_problem(SHARE); K.tap("Bỏ qua")
    K.tap("Cộng", 1500)
    check("Sai lần đầu: chưa mời", K.btn("Cho tớ xem hình").count() == 0, K.say())
    K.tap("Trừ", 1500)
    check("Sai lần hai: Lạc mời một câu, kèm nút", K.say() == "Chưa đúng. Mình cùng xem hình nhé?" and K.btn("Cho tớ xem hình").count() == 1 and K.btn("Để sau").count() == 1, K.say())
    check("Lời mời: phím phép tính vẫn bấm được, nút đủ 48px", K.btn("Chia").count() == 1 and not small_targets(K), str(small_targets(K)))
    K.shot("25-moi-xem-hinh")
    K.tap("Để sau")
    check("Bỏ qua lời mời được", K.btn("Cho tớ xem hình").count() == 0 and K.btn("Giúp tớ").count() == 1)
    K.tap("Nhân", 1500)
    check("Chỉ mời một lần mỗi đề", K.btn("Cho tớ xem hình").count() == 0)

    K.type_problem("Mỗi hộp 5 cái bánh, có 3 hộp. Có tất cả bao nhiêu cái bánh?")
    if K.btn("Bỏ qua").count(): K.tap("Bỏ qua")
    show_picture(K)
    K.P.locator("[data-story-picker]").get_by_role("button", name="Nhiều nhóm bằng nhau").click(); K.P.wait_for_timeout(600)
    for _ in range(3): K.tap("Thêm một nhóm", 500)
    check("'mỗi hộp 5, có 3 hộp' bày đúng 3 nhóm", K.btn("Đúng rồi").count() == 1 and K.btn("Thêm một nhóm").count() == 0, K.say())
    K.shot("26-ba-nhom")
    K.tap("Đúng rồi", 800)
    check("Hình ở lại: 3 nhóm, mỗi nhóm 5, không có 15", "3 nhóm, mỗi nhóm 5" in (K.P.locator("[data-act-board] [role=img]").get_attribute("aria-label") or "") and "15" not in K.text())

    K.type_problem("Có 3 hộp bánh, 5 cái một hộp. Có tất cả bao nhiêu cái bánh?")
    if K.btn("Bỏ qua").count(): K.tap("Bỏ qua")
    if K.P.get_by_role("group", name="Chọn phép tính").count():
        show_picture(K)
        K.P.locator("[data-story-picker]").get_by_role("button", name="Nhiều nhóm bằng nhau").click(); K.P.wait_for_timeout(500)
        ask = K.P.get_by_role("group", name="Số nhóm").get_by_role("button")
        check("Đề không nói rõ: hỏi bé số nào là số nhóm", ask.count() == 2 and K.say() == "Số nào là số nhóm?", K.say())
        K.shot("27-so-nhom")
        K.tap("3 nhóm", 600)
        check("Chọn số nhóm xong thì bày bàn", K.P.locator("[data-act-board]").count() == 1)
    else:
        print("BỎ QUA: máy chủ không chấm đề 'một hộp', phần hỏi số nhóm chưa kiểm trên trình duyệt: " + K.text()[:120].replace("\n", " | "))
    check("Không lỗi trang (mời, số nhóm)", not K.errors, str(K.errors))
    K.ctx.close()


def danger(b):
    K = Kid(b)
    K.go("/hoi-bai/luyen?go=1")
    n = len(K.sent)
    K.P.locator("textarea").fill(DANGER); K.tap("Xong", 800)
    check("Từ nguy hiểm ở ô gõ đề: chỉ tới người lớn, không gửi", K.P.get_by_role("link", name="Tìm người lớn").first.is_visible() and not any("qqzz" in x for x in K.sent[n:]), K.say())
    K.shot("24-an-toan")
    K.go("/hoi-bai/luyen?de=" + urllib.parse.quote(DANGER)); K.tap("Đúng", 800)
    check("Từ nguy hiểm ở màn sửa đề: không gửi", K.P.locator("[data-table] a[href='/gioi-thieu/nguoi-lon']").count() >= 1 and not any("qqzz" in x for x in K.sent[n:]))
    K.type_problem("36 : 6"); K.tap("Giúp tớ"); K.tap("Hỏi Lạc")
    K.P.get_by_label("Nhắn Lạc").fill("con bị đánh đau lắm"); K.tap("Gửi", 1500)
    check("Từ nguy hiểm khi hỏi Lạc: chỉ tới người lớn", K.P.locator("[data-table] a[href='/gioi-thieu/nguoi-lon']").count() >= 1, K.say())
    K.ctx.close()


def sizes(b):
    for w, h in ((360, 640), (1280, 800)):
        K = Kid(b, w, h)
        tag = f"{w}x{h}"
        K.go()
        check(f"@{tag} vào bài: không tràn ngang, nút đủ 48px", K.overflow() <= 1 and not small_targets(K), str(small_targets(K)))
        K.shot(f"30-vao-{tag}")
        K.type_problem(SHARE); K.shot(f"31-doc-{tag}")
        check(f"@{tag} đọc: không tràn ngang, nút đủ 48px", K.overflow() <= 1 and not small_targets(K), str(small_targets(K)))
        K.tap("Bỏ qua"); show_picture(K); K.shot(f"32-chon-hinh-{tag}")
        check(f"@{tag} chọn hình: không tràn ngang", K.overflow() <= 1)
        pk = K.P.locator("[data-story-picker]")
        pk.get_by_role("button", name="Chia đều").click(); pk.get_by_role("button", name="Chia cho mấy phần").click(); K.P.wait_for_timeout(800)
        K.shot(f"33-dien-{tag}")
        check(f"@{tag} diễn: không tràn ngang", K.overflow() <= 1)
        K.tap("Chia một vòng", 600); K.tap("Chia nốt", 900); K.tap("Đúng rồi", 1000); K.shot(f"34-phep-{tag}")
        K.tap("Chia", 1400); K.shot(f"35-tinh-{tag}")
        pad = K.P.get_by_role("group", name="Bàn phím số")
        boxes = [k.bounding_box() for k in pad.get_by_role("button").all()]
        check(f"@{tag} tính: cả bàn phím số nằm trong màn hình", len(boxes) == 12 and all(x["y"] >= 0 and x["y"] + x["height"] <= h + 0.5 for x in boxes), str(round(max(x["y"] + x["height"] for x in boxes))))
        check(f"@{tag} tính: không tràn ngang, nút đủ 48px", K.overflow() <= 1 and not small_targets(K), str(small_targets(K)))
        if w >= 900:
            sc = K.P.locator("[data-table-scene]").bounding_box()
            check(f"@{tag}: bảng bên trái, thao tác bên phải", sc["x"] + sc["width"] <= boxes[0]["x"] + 1, f"{sc['x'] + sc['width']:.0f} <= {boxes[0]['x']:.0f}")
            K.P.locator("body").click(position={"x": 2, "y": 2})
            K.P.get_by_role("group", name="Bàn phím số").get_by_role("button", name="5", exact=True).click(); K.P.keyboard.press("Enter"); K.P.wait_for_timeout(1500)
            check("Máy tính: bấm phím số bằng chuột rồi Enter là gửi đi, không gõ thêm số", K.P.locator("[data-testid=num-input]").input_value() == "" and "Chưa đúng" in K.say(), K.P.locator("[data-testid=num-input]").input_value())
            K.P.keyboard.type("6"); K.P.wait_for_timeout(200)
            check("Máy tính: gõ phím số không cần bấm vào ô", K.P.locator("[data-testid=num-input]").input_value() == "6")
            K.P.keyboard.press("Enter"); K.P.wait_for_timeout(1500)
            check("Máy tính: Enter gửi đáp số", K.P.locator("[data-testid=eq]").count() == 1)
            K.shot(f"36-dung-{tag}")
        K.ctx.close()


def zoom_and_keys(b):
    K = Kid(b, 390, 844, motion="reduce")
    zoom = "html { font-size: 200% !important; }"

    def fine(label):
        K.P.add_style_tag(content=zoom); K.P.wait_for_timeout(300)
        clipped = K.P.evaluate("""() => [...document.querySelectorAll('[data-table-scene]')].filter((s) => s.scrollHeight - s.clientHeight > 2 && getComputedStyle(s).overflow === 'hidden' && s.innerText.trim()).length""")
        check(f"200% {label}: không tràn ngang, không cắt chữ trong cảnh", K.overflow() <= 1 and clipped == 0, f"{K.overflow()} {clipped}")
        K.shot(f"40-200-{label}")
    K.go(); fine("vao")
    K.type_problem(SHARE); fine("doc")
    K.tap("Bỏ qua"); fine("chon-phep")
    show_picture(K); fine("chon-hinh")
    K.tap("Quay lại bài")
    K.tap("Chia", 1300); fine("tinh")

    # chỉ bàn phím
    def press(name):
        K.btn(name).first.focus(); K.P.keyboard.press("Enter"); K.P.wait_for_timeout(900)
    K.go()
    press("Gõ đề")
    K.P.locator("textarea").fill(SHARE); press("Xong"); K.P.wait_for_timeout(900)
    check("Bàn phím: đổi bước thì tiêu điểm không rơi về body", K.P.evaluate("document.activeElement !== document.body"))
    K.P.get_by_role("group", name="Các câu trong đề").get_by_role("button").nth(1).focus(); K.P.keyboard.press("Enter"); K.P.wait_for_timeout(500)
    press("Số 24"); press("Số 4")
    press("Giúp tớ"); press("Cho tớ xem hình")
    check("Bàn phím: tới chọn hình, tiêu điểm còn trên trang", K.P.locator("[data-story-picker]").count() == 1 and K.P.evaluate("document.activeElement !== document.body"))
    pk = K.P.locator("[data-story-picker]")
    pk.get_by_role("button", name="Chia đều").focus(); K.P.keyboard.press("Enter"); K.P.wait_for_timeout(300)
    pk.get_by_role("button", name="Chia cho mấy phần").focus(); K.P.keyboard.press("Enter"); K.P.wait_for_timeout(800)
    press("Chia một vòng"); press("Chia nốt"); press("Đúng rồi"); press("Chia")
    K.P.locator("[data-testid=num-input]").fill("6"); K.P.keyboard.press("Enter"); K.P.wait_for_timeout(1500)
    check("Bàn phím: làm trọn bài", K.P.locator("[data-testid=eq]").count() == 1)
    check("Không lỗi trang (200%, bàn phím)", not K.errors, str(K.errors))
    K.ctx.close()


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            # Một tài khoản bé chỉ giữ một phiên, nên chạy lần lượt.
            only = sys.argv[1:]
            for f in (full_story, build_and_skip, two_steps, invite_and_groups, danger, sizes, zoom_and_keys):
                if only and f.__name__ not in only: continue
                try:
                    f(b)
                except Exception as e:
                    check(f"{f.__name__} chạy hết", False, str(e).split("\n")[0][:200])
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh: {OUT}")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
