"""
docs/32 mục 7: số chạm tính từ Nhà, trần số chỗ bấm và số chữ của từng màn, và các luật phải còn đúng.
Trình duyệt thật, máy chủ thật, CSDL tạm, dữ liệu GIẢ. Chạy từ web/ sau `npm run build` (cùng LAC_DIST_DIR):
  python e2e/don_gian.e2e.py        (cổng 3561; LAC_E2E_OUT để giữ ảnh)
Đếm "chỗ bấm" như docs/32 mục 2: mọi liên kết, nút, ô nhập đang thấy trong .main, gồm đầu trang. Máy thử không có giọng Việt nên không có nút Nghe.
"""
import importlib.util, os, re, secrets, sys
from datetime import date, datetime, timedelta, timezone
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from _wordcount import count_words
spec = importlib.util.spec_from_file_location("kh", os.path.join(HERE, "ke_hoach.e2e.py"))
kh = importlib.util.module_from_spec(spec); spec.loader.exec_module(kh)
kh.PORT = 3561
kh.BASE = f"http://localhost:{kh.PORT}"
check, api, go, shot, key = kh.check, kh.api, kh.go, kh.shot, kh.key

SPOTS = """(skip) => [...document.querySelectorAll('.main a, .main button, .main input, .main textarea, .main summary, .main select')]
  .filter(e => e.checkVisibility() && e.getBoundingClientRect().width > 1 && !(skip && e.closest(skip))).length"""
KEYPAD = '[aria-label="Bàn phím số"]'
PROBLEM = "Lan có 24 cái kẹo, chia đều cho 4 bạn. Hỏi mỗi bạn được mấy cái kẹo?"


class Taps:
    """Đếm chạm thật: mỗi lần bấm qua đây là một chạm."""
    def __init__(self, page): self.page, self.n = page, 0
    def __call__(self, loc, wait=900):
        loc.click(); self.n += 1; self.page.wait_for_timeout(wait)


def cap(p, name, most, skip=None, file=None):
    n = p.evaluate(SPOTS, skip)
    check(f"{name}: tối đa {most} chỗ bấm", n <= most, f"{n}")
    # Luật 4: không bày nút xám (trừ phím số đang chờ).
    grey = p.evaluate("""(k) => [...document.querySelectorAll('.main button:disabled')].filter(e => e.checkVisibility() && !e.closest(k)).map(e => e.innerText.trim() || e.ariaLabel)""", KEYPAD)
    check(f"{name}: không có nút xám", not grey, str(grey))
    check(f"{name}: không tràn ngang", kh.overflow(p) <= 1)
    check(f"{name}: có lối Tìm người lớn", p.locator(".main [aria-label='Tìm người lớn']").first.is_visible())  # trong bài học là nút tại chỗ để không mất bài
    if file: shot(p, file)


def btn(p, name, exact=True): return p.get_by_role("button", name=name, exact=exact).first


def main():
    srv = kh.start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            size = {"width": 390, "height": 844}
            pc = b.new_context(viewport=size, locale="vi-VN")
            check("Dựng nhà giả", api(pc, "POST", "/api/auth/register", {"login": "dg" + secrets.token_hex(4), "pin": "123456", "familyName": "Nhà Mít"})[0] == 201)
            kid = api(pc, "POST", "/api/family/children", {"nickname": "Mít", "age": 8})[1]["child"]["id"]
            for purpose in ("guidance", "growth_journal", "learning_profile"):
                api(pc, "PATCH", f"/api/consent/{kid}", {"purpose": purpose, "status": "granted", "policy_version": "p0.1"})
            acc = api(pc, "POST", f"/api/family/children/{kid}/account", {"sessionMinutes": 60})[1]
            kc = b.new_context(viewport=size, locale="vi-VN")
            api(kc, "POST", "/api/auth/child-login", {"login": acc["login"], "pin": acc["pin"]})
            tid = api(pc, "POST", "/api/tasks", {"child_id": kid, "title": "Ôn bảng nhân 6", "kind": "hoc", "due_date": date.today().isoformat(), "assign": True,
                                                "steps": ["Mở vở", "Làm ba bài đầu", "Xem lại một lượt"]}, key())[1]["id"]
            task = lambda: api(pc, "GET", f"/api/tasks/{tid}")[1]
            status = lambda: task()["status"]
            confirm = lambda who: api(who, "POST", f"/api/tasks/{tid}/actions", {"action": "parent_confirm", "expected_version": task()["version"], "client_action_id": secrets.token_hex(8)})[0]
            K = kc.new_page()
            errors = []
            K.on("pageerror", lambda e: errors.append(str(e)))
            tabs = lambda: K.locator(".rail").is_visible()

            # ---- Việc 3 bước: Nhà → báo xong ----
            go(K, "/")
            cap(K, "Nhà", 7, file="nha")
            check("Nhà: có năm tab, Chơi ở giữa (docs/33)", tabs() and K.locator(".rail a").count() == 5 and K.locator(".rail a").nth(2).get_attribute("href") == "/choi")
            # Nhà đổi nút lớn theo giờ: ban ngày là việc được giao, tối có thể là soạn cặp. Đặt đồng hồ trình duyệt để thử cả hai.
            vn = datetime.now(timezone(timedelta(hours=7)))
            for hour, kind in ((10, "task"), (19, "bag")):
                D = kc.new_page(); D.clock.set_fixed_time(vn.replace(hour=hour, minute=0))
                go(D, "/"); cap(D, f"Nhà lúc {hour} giờ", 7, file=f"nha-{hour}h")
                big = D.get_by_text("Bắt đầu", exact=True).count() == 1 if kind == "task" else D.locator("[data-testid=home-focus][data-kind=bag]").count() == 1
                check(f"Nhà lúc {hour} giờ: nút lớn là {'việc được giao' if kind == 'task' else 'Soạn cặp'}, việc vẫn thấy", big and D.locator("[data-testid=home-task]").is_visible())
                D.close()
            tap = Taps(K)
            tap(K.locator("[data-testid=home-task]"))
            cap(K, "Việc, chưa làm", 7, file="viec-chua-lam")  # docs/34: thêm ba ô chọn kiểu làm
            tap(btn(K, "Bắt đầu"))
            cap(K, "Việc, đang làm", 7, file="viec-dang-lam")
            check("Đang làm: năm tab ẩn để bé tập trung", not tabs())
            for _ in range(3): tap(btn(K, "Xong"))
            cap(K, "Việc, hết bước", 7, file="viec-het-buoc")  # docs/34: thêm ba mặt
            check("Làm hết bước KHÔNG tự báo xong: máy chủ vẫn 'in_progress'", status() == "in_progress", status())
            tap(btn(K, "Báo ba mẹ"))
            check("Làm và báo xong việc 3 bước: 6 chạm từ Nhà", tap.n == 6, str(tap.n))
            check("Bé báo xong thì chờ ba mẹ, không tự thành đã xác nhận", status() == "child_reported_done", status())
            code = confirm(kc)
            check("Bé gửi lệnh xác nhận thì máy chủ từ chối", code == 403 and status() == "child_reported_done", str(code))
            check("Màn đã báo: câu ngắn và lối đi tiếp", K.get_by_text("Ba mẹ sẽ xem nhé").count() == 1 and K.get_by_role("link", name="Việc khác").count() == 1)
            shot(K, "viec-da-bao")
            check("Ba mẹ gửi đúng lệnh ấy thì được", confirm(pc) == 200 and status() == "parent_confirmed", status())

            # ---- Danh sách Việc, Tự chọn ----
            for title in ("Quét nhà", "Đọc một truyện"):
                api(pc, "POST", "/api/tasks", {"child_id": kid, "title": title, "kind": "hoc", "due_date": date.today().isoformat(), "assign": True, "steps": ["Bắt đầu nhé"]}, key())
            go(K, "/viec-hom-nay"); cap(K, "Việc", 6, file="viec")
            go(K, "/viec-hom-nay/tu-chon"); cap(K, "Tự chọn việc", 7, file="tu-chon")
            K.locator("button[data-card]").first.click(); K.wait_for_timeout(700)
            cap(K, "Tự chọn, đã mở thẻ", 4, file="tu-chon-mo")

            # ---- Hỏi bài: gõ đề ----
            go(K, "/")
            tap = Taps(K)
            tap(K.locator(".rail a[href='/hoi-bai']")); K.locator("main a[href='/hoi-bai/luyen']").click()  # docs/36: phần luyện nằm sau một lối nhỏ, không tính vào số chạm bên trong nó
            tap(btn(K, "Gõ đề"))  # docs/34: màn đầu là ba lối
            cap(K, "Hỏi bài, chưa bật ảnh", 5, file="hoi-bai")
            K.locator("textarea").fill("Bố hay đánh con đau lắm, đánh đập con")
            posts = []
            listen = lambda r: posts.append(r.url) if r.method == "POST" and "/api/" in r.url else None
            K.on("request", listen)
            btn(K, "Xong").click(); K.wait_for_timeout(1000)
            check("Gõ đề: từ nguy hiểm được bắt, chỉ tới 111 và người lớn, không gửi đi", "111" in K.inner_text("main") and not posts, str(posts))
            K.remove_listener("request", listen)
            go(K, "/"); tap = Taps(K)
            tap(K.locator(".rail a[href='/hoi-bai']")); K.locator("main a[href='/hoi-bai/luyen']").click()  # docs/36: phần luyện nằm sau một lối nhỏ, không tính vào số chạm bên trong nó
            tap(btn(K, "Gõ đề"))
            K.locator("textarea").fill(PROBLEM)
            tap(btn(K, "Xong"), 2000)
            check("Gõ một đề rồi vào bài: 3 chạm từ Nhà", tap.n == 3 and K.get_by_role("button", name="Bỏ qua").count() == 1, str(tap.n))
            cap(K, "Đọc đề", 8, file="doc-de")
            check("Đang giải bài: năm tab ẩn", not tabs())
            btn(K, "Bỏ qua").click(); K.wait_for_timeout(700)
            cap(K, "Chọn phép tính", 9, file="chon-phep")
            check("Chọn phép tính: chưa lộ kết quả", not re.search(r"(?<!\d)6(?!\d)", K.inner_text("main")))
            btn(K, "Chia", False).click(); K.wait_for_timeout(1200)
            cap(K, "Tính (không kể phím số)", 7, KEYPAD, "tinh")

            # ---- Hỏi bài: đề mẫu ----
            go(K, "/"); tap = Taps(K)
            tap(K.locator(".rail a[href='/hoi-bai']")); K.locator("main a[href='/hoi-bai/luyen']").click()  # docs/36: phần luyện nằm sau một lối nhỏ, không tính vào số chạm bên trong nó
            tap(btn(K, "Đề mẫu"))
            tap(K.get_by_role("button", name=re.compile(r"\d+.*\?$")).first, 2000)
            check("Đề mẫu rồi vào bài: 3 chạm từ Nhà", tap.n == 3 and K.get_by_role("button", name="Bỏ qua").count() == 1, str(tap.n))

            # ---- Soạn cặp, khuôn mặt ----
            go(K, "/"); tap = Taps(K)
            tap(K.locator("main a[href='/chuan-bi-cap']").first)
            check("Soạn cặp lần đầu: 1 chạm từ Nhà là thấy các môn", tap.n == 1 and K.get_by_role("button", name="Toán").is_visible(), str(tap.n))
            shot(K, "soan-cap")
            go(K, "/"); tap = Taps(K)
            tap(K.locator("main a[href='/tien-bo/ke']").first)
            tap(K.locator("button[data-pick]").first)
            check("Trước khi gửi khuôn mặt: có câu 'Ba mẹ sẽ đọc được'", K.get_by_text("Ba mẹ sẽ đọc được").first.is_visible())
            tap(btn(K, "Gửi"), 1500)
            check("Gửi một khuôn mặt: 3 chạm từ Nhà", tap.n == 3 and "Đã gửi cho ba mẹ" in K.inner_text("main"), str(tap.n))

            # ---- Của tớ, Lạc là ai? ----
            go(K, "/tien-bo"); cap(K, "Của tớ", 7, file="cua-to")
            go(K, "/gioi-thieu")
            words = count_words(K)["ui_words"]
            check("Lạc là ai?: tối đa 45 chữ khi mới mở", words <= 45, str(words))
            shot(K, "lac-la-ai")
            check("Không có lỗi JavaScript", not errors, str(errors[:2]))
            b.close()
    finally:
        kh.stop_server(srv)
    bad = [r for r in kh.results if not r[1]]
    print(f"\n{len(kh.results) - len(bad)}/{len(kh.results)} đạt.")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
