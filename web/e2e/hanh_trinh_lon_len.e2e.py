"""
Kiểm trình duyệt "Hành trình lớn lên" (docs/28 mục 6, docs/29 mục 9). Dữ liệu GIẢ từ `npm run seed:demo` (CSDL tạm).
Có LAC_E2E_BASE thì dùng máy chủ đang chạy (phải dùng CSDL tạm vừa seed); không thì tự seed và mở `next start` cổng 3497 (cần build trước).
  PYTHONIOENCODING=utf-8 LAC_E2E_BASE=http://localhost:3486 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/hanh_trinh_lon_len.e2e.py
LAC_E2E_OUT=<thư mục> thì lưu ảnh từng màn và từng trạng thái.
Trạng thái "đang tắt", "bé mới" và "năm thưa" dùng một hồ sơ con mới tạo, nên không đụng dữ liệu seed của bé Mít.
"""
import datetime, json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright

PORT = 3497
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
WEB = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
OUT = os.environ.get("LAC_E2E_OUT")
LOGIN, PIN, CHILD = "demo-phuhuynh", "246810", "demo-child"
BOOK = "/phu-huynh/tien-bo"
TODAY = datetime.date.today()
FORBID = re.compile(r"chăm chỉ|lười|thông minh|\bgiỏi\b|\byếu\b|điểm tổng|xếp hạng|so với bạn|chẩn đoán|\bsai\b|\d\s*%", re.I)
DANGER = "Con hay bị đánh khi về muộn."
ASPECT_SCENES = [("hoc_tap", "shelf"), ("tam_tu", "sky"), ("ki_nang", "tree"), ("so_thich", "cabinet"), ("quan_he", "bunting"), ("suc_khoe", "arc")]
results, errors = [], []
# Chữ giao diện: bỏ lời người dùng viết, chữ chỉ cho trình đọc màn hình và các lựa chọn trong ô chọn.
WORDS = r"""() => { const m = document.querySelector('[data-view]').cloneNode(true); const w = document.createElement('div'); document.body.appendChild(w); w.appendChild(m);
  m.querySelectorAll('[data-user-text], .sr-only, select').forEach((e) => e.remove()); const t = m.innerText; w.remove(); return t.split(/\s+/).filter((x) => /\p{L}/u.test(x)).length; }"""
OVER = "() => document.documentElement.scrollWidth - innerWidth"
SMALL = """() => [...document.querySelectorAll('[data-book] button, [data-book] a.btn')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && !e.disabled && (r.width < 43.5 || r.height < 43.5); })
  .map((e) => (e.getAttribute('aria-label') || e.innerText || '').slice(0, 30) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height))"""


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def start_server():
    if os.environ.get("LAC_E2E_BASE"):
        return None
    db = os.path.join(tempfile.mkdtemp(prefix="lac-book-"), "e2e.sqlite")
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
    headers = {"content-type": "application/json", "origin": BASE}
    if method == "POST": headers["idempotency-key"] = secrets.token_hex(12)
    r = ctx.request.fetch(BASE + path, method=method, data=json.dumps(body) if body is not None else None, headers=headers)
    try: data = r.json()
    except Exception: data = None
    return r.status, data


def shot(page, name):
    if not OUT: return
    os.makedirs(OUT, exist_ok=True)
    w, h = page.viewport_size["width"], page.viewport_size["height"]
    tall = page.evaluate("document.documentElement.scrollHeight")
    page.set_viewport_size({"width": w, "height": min(max(tall, 700), 7000)}); page.wait_for_timeout(350)
    page.evaluate("scrollTo(0, 0)"); page.screenshot(path=os.path.join(OUT, name + ".png"))
    page.set_viewport_size({"width": w, "height": h}); page.wait_for_timeout(150)


def open_book(page, query="", wait="[data-view] [data-scene]"):
    page.goto(BASE + BOOK + query)
    page.locator(wait).first.wait_for(timeout=60000)
    page.wait_for_timeout(400)


def parent_page(browser, **kw):
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, **kw)
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(BASE + "/phu-huynh/dang-nhap")
    page.locator("input[type=password]").first.wait_for(timeout=60000); page.wait_for_timeout(1200)
    page.locator("input").first.fill(LOGIN); page.locator("input[type=password]").first.fill(PIN)
    page.get_by_role("button", name="Đăng nhập").last.click()
    page.wait_for_url("**/phu-huynh", timeout=60000); page.wait_for_timeout(1200)
    return ctx, page


def add_moment(page, text, aspect, marker=None, shared=False, day=None):
    page.get_by_role("button", name="Ghi khoảnh khắc").click()
    dlg = page.get_by_role("dialog")
    dlg.locator("textarea").fill(text)
    dlg.locator("label", has_text=aspect).first.click()
    if marker: dlg.locator("label", has_text=marker).click()
    if shared: dlg.get_by_role("switch").check()
    if day: dlg.locator("input[type=date]").fill(day)
    dlg.get_by_role("button", name="Lưu").click()
    dlg.wait_for(state="detached", timeout=30000)
    page.wait_for_timeout(700)


def stepper(page):
    return page.locator("[data-book] [role=status]").first.inner_text()


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            ctx, page = parent_page(b)

            # ---------- Tháng là mặc định ----------
            open_book(page, wait="[data-scene=calendar]")
            check("Mặc định mở Tháng, tiêu đề 'Hành trình của [tên]'", page.get_by_role("button", name="Tháng", exact=True).get_attribute("aria-pressed") == "true" and page.locator("[data-book] h1").inner_text().startswith("Hành trình của "))
            check("Tháng: ≤90 từ giao diện", page.evaluate(WORDS) <= 90, f"{page.evaluate(WORDS)} từ")
            check("Tháng: ô ngày và mọi nút ≥44 px, không tràn", not page.evaluate(SMALL) and page.evaluate(OVER) <= 0, str(page.evaluate(SMALL)[:6]))
            check("Tháng: tối đa ba dấu mỗi ô, có khuôn mặt, chuyện của tháng, câu hỏi", all(c.locator("[data-dot]").count() <= 3 for c in page.locator("button[data-date]").all()) and page.locator("button[data-date] img[data-mood]").count() > 0 and page.locator("[data-highlight]").count() == 1 and "Hỏi con nhé" in page.locator("[data-question]").inner_text())
            chip = page.get_by_role("group", name="Lọc theo mảng").get_by_role("button", name="Tâm tư")
            chip.click()
            check("Tháng: chọn mảng thì dấu mảng khác mờ đi", chip.get_attribute("aria-pressed") == "true" and page.locator("[data-dot='hoc_tap']").first.evaluate("e => +getComputedStyle(e).opacity") < .5 and page.locator("[data-dot='tam_tu']").first.evaluate("e => +getComputedStyle(e).opacity") == 1)
            chip.click()
            shot(page, "02-thang")

            # ---------- Năm → Tháng → Ngày → Lùi ----------
            page.get_by_role("button", name="Năm", exact=True).click(); page.locator("[data-scene=road]").wait_for(timeout=60000); page.wait_for_timeout(600)
            check("Năm: đủ 12 đá, có cột mốc, Lạc đứng ở tháng này", page.locator("button[data-month]").count() == TODAY.month and page.locator("[data-milestone]").count() >= 3 and page.locator("button[aria-current=date]").count() == 1)
            check("Năm: có 'Hồi đó ↔ Bây giờ' với hai ảnh có ngày", page.locator("[data-pair] button").count() == 2 and all(re.search(r"\d+/\d+/\d{4}", t) for t in page.locator("[data-pair] button").all_inner_texts()))
            before = page.locator("[data-pair]").get_attribute("data-pair")
            page.get_by_role("button", name="Cặp tiếp theo").click()
            check("Năm: bấm để xem cặp tiếp theo", page.locator("[data-pair]").get_attribute("data-pair") != before)
            check("Năm: ≤80 từ, mọi nút ≥44 px, không tràn", page.evaluate(WORDS) <= 80 and not page.evaluate(SMALL) and page.evaluate(OVER) <= 0, f"{page.evaluate(WORDS)} từ {page.evaluate(SMALL)[:6]}")
            shot(page, "01-nam")
            target = f"{TODAY.year}-10"
            page.locator(f"button[data-month='{target}']").click(); page.locator("[data-scene=calendar]").wait_for()
            check("Chạm phiến đá mở đúng tháng", "Tháng 10" in stepper(page), stepper(page))
            page.locator(f"button[data-date='{target}-15']").click(); page.locator("[data-scene=diary]").wait_for()
            check("Chạm ngày mở đúng trang nhật ký", "15 tháng 10" in page.locator("[data-scene=diary] h2").inner_text())
            page.go_back(); page.locator("[data-scene=calendar]").wait_for()
            check("Lùi trình duyệt: về đúng Tháng 10", "Tháng 10" in stepper(page) and "xem=thang" in page.url, stepper(page))
            page.go_back(); page.locator("[data-scene=road]").wait_for()
            check("Lùi lần nữa: về bản đồ Năm", f"Năm {TODAY.year}" in stepper(page))
            page.get_by_role("button", name="Năm trước").click(); page.get_by_text(f"Năm {TODAY.year - 1}", exact=True).wait_for()
            page.get_by_role("button", name="Năm sau").click(); page.get_by_text(f"Năm {TODAY.year}", exact=True).wait_for(); page.wait_for_timeout(600)
            check("Nút lùi, tới theo năm", f"Năm {TODAY.year}" in stepper(page) and page.get_by_role("button", name="Năm sau").is_disabled())

            # ---------- ghi, sửa, xóa ----------
            open_book(page, wait="[data-scene=calendar]")
            page.get_by_role("button", name="Ghi khoảnh khắc").click()
            sheet = page.get_by_role("dialog")
            fits = sheet.evaluate("e => e.scrollHeight <= e.clientHeight + 1")
            check("Tấm ghi: một màn không cuộn ở 390×844", fits, str(sheet.evaluate("e => [e.scrollHeight, e.clientHeight]")))
            check("Tấm ghi: gợi ý kể điều đã thấy, sáu mảng, ba kiểu, mặc định Chỉ ba mẹ và hôm nay", "Con đã làm gì?" in sheet.inner_text() and sheet.locator("input[name=mang]").count() == 6 and sheet.locator("input[name=kieu]").count() == 3 and not sheet.get_by_role("switch").is_checked() and sheet.locator("input[type=date]").input_value() == TODAY.isoformat())
            sheet.get_by_role("button", name="Lưu").click()
            check("Tấm ghi: để trống thì nhắc, không lưu", sheet.get_by_role("alert").count() == 1)
            shot_path = OUT and os.path.join(OUT, "13-tam-ghi.png")
            if shot_path: os.makedirs(OUT, exist_ok=True); page.screenshot(path=shot_path)
            page.keyboard.press("Escape")
            secret_note = "Bí mật kiểm thử: con ngủ quên khi đọc truyện."
            shared_note = "Kiểm thử cùng xem: con tự rót nước mời bà."
            add_moment(page, secret_note, "Sức khỏe")
            check("Lưu xong: báo ngày đã lưu, hình dán rơi vào ô hôm nay", "Đã lưu" in page.locator("[data-book]").inner_text() and page.locator(f"button[data-date='{TODAY}'] [data-dot]").count() > 0)
            add_moment(page, shared_note, "Kĩ năng", marker="Cột mốc", shared=True)
            page.locator(f"button[data-date='{TODAY}']").click(); page.locator("[data-scene=diary]").wait_for()
            diary = page.locator("[data-scene=diary]")
            check("Trang ngày: hai điều vừa ghi, ghi rõ ai kể, 'Chỉ ba mẹ' và 'Con cùng xem', có cờ Cột mốc", secret_note in diary.inner_text() and shared_note in diary.inner_text() and all(x in diary.inner_text() for x in ["Ba mẹ thấy", "Chỉ ba mẹ", "Con cùng xem", "Cột mốc"]))
            notes = diary.locator("[data-teller=ba_me]").all_inner_texts()
            check("Trang ngày: giấy nhớ của ba mẹ không ghi giờ gõ như giờ xảy ra chuyện", bool(notes) and not any(re.search(r"\b\d{1,2}:\d{2}\b", t) for t in notes), str(len(notes)))
            page.get_by_role("button", name=f"Sửa hoặc xóa: {shared_note[:40]}").click()
            dlg = page.get_by_role("dialog")
            shared_note = "Kiểm thử cùng xem: con tự rót nước mời cả nhà."
            dlg.locator("textarea").fill(shared_note); dlg.get_by_role("button", name="Lưu").click(); dlg.wait_for(state="detached"); page.wait_for_timeout(700)
            check("Sửa khoảnh khắc chạy thật", shared_note in diary.inner_text())
            add_moment(page, "Kiểm thử sẽ xóa ngay.", "Học tập")
            page.get_by_role("button", name="Sửa hoặc xóa: Kiểm thử sẽ xóa ngay.").click()
            dlg = page.get_by_role("dialog")
            dlg.get_by_role("button", name="Xóa khoảnh khắc").click(); dlg.get_by_role("button", name="Xóa", exact=True).click(); dlg.wait_for(state="detached"); page.wait_for_timeout(800)
            check("Xóa khoảnh khắc chạy thật", "Kiểm thử sẽ xóa ngay." not in diary.inner_text())
            page.reload(); diary.wait_for(timeout=60000); page.wait_for_timeout(500)
            check("Tải lại vẫn đúng ngày và đúng dữ liệu (đã qua máy chủ)", shared_note in diary.inner_text() and "Kiểm thử sẽ xóa ngay." not in diary.inner_text())
            shot(page, "03-ngay")

            # ---------- phía con ----------
            kid = b.new_context(viewport={"width": 390, "height": 844})
            assert api(kid, "POST", "/api/auth/child-login", {"login": "demo-be", "pin": "1357"})[0] in (200, 201)
            k = kid.new_page(); k.on("pageerror", lambda e: errors.append(str(e)))
            posts = []
            k.on("request", lambda r: posts.append(r.url) if r.method == "POST" and r.url.endswith("/api/journal/mine") else None)
            # docs/30: thư ở /tien-bo/thu, kể chuyện ở /tien-bo/ke, nhìn lại ở /tien-bo/nhin-lai
            k.goto(BASE + "/tien-bo/thu"); k.locator("[data-mail]").first.wait_for(timeout=60000)
            opened = []  # docs/34: phong bì đóng, chạm mới thấy chữ
            for i in range(k.locator("[data-mail] button").count()):
                k.locator("[data-mail] button").nth(i).click(); opened.append(k.locator("[data-letter]").inner_text())
                k.keyboard.press("Escape"); k.locator("[data-letter]").wait_for(state="detached")
            mail = " ".join(opened)
            mail_body = k.inner_text("body") + mail
            k.goto(BASE + "/tien-bo/ke"); k.locator("[data-mood-card]").wait_for(timeout=60000); k.wait_for_timeout(800)
            _, mine = api(kid, "GET", "/api/journal/mine")
            check("Con thấy điều ba mẹ cho cùng xem", shared_note in mail)
            check("Ghi chú Chỉ ba mẹ không bao giờ tới con (màn và API)", secret_note not in mail_body + k.inner_text("body") and secret_note not in json.dumps(mine, ensure_ascii=False) and all(e["author"] == "child" or e["visibility"] == "shared" for e in mine["entries"]))
            check("Con: sáu khuôn mặt lớn, không nhắc chuỗi ngày", k.locator("[data-pick]").count() == 6 and all(x.bounding_box()["height"] >= 64 for x in k.locator("[data-pick]").all()) and not re.search(r"chuỗi|ngày liên tiếp", k.inner_text("body")))
            mood_text = "Kiểm thử: hôm nay con vui vì được vẽ."
            k.locator("[data-pick=vui]").click()
            card = k.locator("[data-mood-card]")
            back = k.get_by_role("link", name="Về Thư")  # docs/34, docs/32: không còn nút 'Thôi', rời bằng mũi tên đầu trang
            check("Trước khi gửi luôn thấy 'Ba mẹ sẽ đọc được', có lối rời không gửi ở đầu trang", "Ba mẹ sẽ đọc được" in card.inner_text() and back.count() == 1 and back.is_visible())
            _, mine_before = api(kid, "GET", "/api/journal/mine")
            posts.clear()
            back.click(); k.wait_for_url("**/tien-bo/thu"); k.wait_for_timeout(1000)
            _, mine_after = api(kid, "GET", "/api/journal/mine")
            check("Rời bằng mũi tên quay lại: không gửi gì", not posts and mine_after["entries"] == mine_before["entries"], str(posts))
            k.goto(BASE + "/tien-bo/ke"); card.wait_for(timeout=60000); k.wait_for_timeout(800)
            check("Quay lại Kể chuyện: khuôn mặt chưa gửi không bị giữ hay tự gửi", k.locator("[data-picked]").count() == 0 and not posts)
            k.locator("[data-pick=vui]").click()
            card.locator("[data-next]").click(); card.locator("[data-next]").click()  # docs/31 C: kể thêm -> bỏ qua chủ đề -> viết
            card.locator("textarea").fill(mood_text); card.get_by_role("button", name="Gửi").click()
            card.get_by_text("Đã gửi cho ba mẹ.").wait_for(timeout=30000)
            shot(k, "10-cua-to")
            page.reload(); diary.wait_for(timeout=60000); page.wait_for_timeout(800)
            check("Ba mẹ thấy điều con kể, ghi 'Con kể'", mood_text in diary.inner_text() and "Con kể" in diary.inner_text() and diary.locator("h2 ~ * img[data-mood], header img[data-mood]").count() >= 1)
            shot(page, "03b-ngay-con-ke")
            k.goto(BASE + "/tien-bo/thu"); k.locator("li[data-mine]", has_text=mood_text).wait_for(timeout=60000)  # docs/34: chuyện đã kể ở Thư
            row = k.locator("li[data-mine]", has_text=mood_text)
            row.get_by_role("button", name="Xóa", exact=True).click(); k.get_by_role("button", name="Xóa đi").click()
            row.wait_for(state="detached", timeout=30000)
            page.reload(); diary.wait_for(timeout=60000); page.wait_for_timeout(800)
            check("Con xóa thì ba mẹ cũng không còn thấy", mood_text not in diary.inner_text())

            # ---------- an toàn: kiểm TRƯỚC khi gửi ----------
            k.goto(BASE + "/tien-bo/ke"); card.wait_for(timeout=60000); k.wait_for_timeout(800)
            count_mine = lambda: sum(e["text"] == DANGER for e in api(kid, "GET", "/api/journal/mine")[1]["entries"])
            n0 = count_mine(); posts.clear()
            k.locator("[data-pick=lo]").click(); card.locator("[data-next]").click(); card.locator("[data-next]").click(); card.locator("textarea").fill(DANGER); card.get_by_role("button", name="Gửi").click()
            held = k.locator("[data-held]"); held.wait_for()
            k.wait_for_timeout(700)
            check("Câu có dấu hiệu nguy hiểm: chưa gửi gì, hiện lời nhắn và 'Tìm người lớn'", not posts and count_mine() == n0 and "111" in held.inner_text() and held.get_by_role("link", name="Tìm người lớn").get_attribute("href") == "/gioi-thieu/nguoi-lon")
            sizes = [held.get_by_role("button", name=x).bounding_box() for x in ["Gửi cho ba mẹ", "Không gửi"]]
            check("Hai lựa chọn ngang hàng, bình tĩnh, không hỏi vì sao", abs(sizes[0]["width"] - sizes[1]["width"]) < 3 and abs(sizes[0]["height"] - sizes[1]["height"]) < 3 and "vì sao" not in held.inner_text().lower() and held.locator(".primary, .danger, .error").count() == 0)
            shot(k, "11-con-giu-lai")
            held.get_by_role("button", name="Không gửi").click(); k.wait_for_timeout(700)
            check("'Không gửi': không có yêu cầu nào, máy chủ không lưu gì", not posts and count_mine() == n0 and held.count() == 0)
            k.locator("[data-pick=lo]").click(); card.locator("[data-next]").click(); card.locator("[data-next]").click(); card.locator("textarea").fill(DANGER); card.get_by_role("button", name="Gửi").click()
            held.get_by_role("button", name="Gửi cho ba mẹ").click(); card.get_by_text("Đã gửi cho ba mẹ.").wait_for(timeout=30000)
            check("'Gửi cho ba mẹ': gửi đúng một lần, lời nhắn vẫn còn", len(posts) == 1 and count_mine() == n0 + 1 and k.locator("[data-mood-card] [data-safety]").count() == 1, str(len(posts)))
            for e in api(kid, "GET", "/api/journal/mine")[1]["entries"]:
                if e["text"] == DANGER: api(kid, "DELETE", f"/api/journal/entries/{e['id']}")
            posts.clear()
            k.goto(BASE + "/tien-bo/nhin-lai")
            box = k.locator("[data-reflect]"); box.locator("form").wait_for(timeout=60000)
            asked = []
            for key in ("happy", "hard", "try"):
                box.locator(f"[data-lantern={key}]").click(); asked.append(box.locator("label input").count() == 1)
            check("Nhìn lại: ba đèn, ba câu, có 'Ba mẹ sẽ đọc được'", all(asked) and box.locator("[data-lantern]").count() == 3 and "Ba mẹ sẽ đọc được" in box.inner_text())
            box.locator("[data-lantern=hard]").click(); box.locator("input").fill(DANGER); box.get_by_role("button", name="Gửi").click(); k.wait_for_timeout(600)
            check("Nhìn lại cũng giữ lại trước khi gửi", box.locator("[data-held]").count() == 1 and not posts)
            box.get_by_role("button", name="Không gửi").click()
            box.locator("[data-lantern=try]").click()
            try_text = "Kiểm thử: con muốn thử trồng một cây đậu."
            box.locator("input").fill(try_text); box.get_by_role("button", name="Gửi").click()
            box.get_by_text("Đã gửi cho ba mẹ.").wait_for(timeout=30000)
            open_book(page, "?xem=thang&mang=tam_tu", wait="[data-scene=sky]")
            check("Nhìn lại hằng tháng tới ba mẹ (ba chiếc đèn lồng)", try_text in page.locator("[data-lanterns]").inner_text() and page.locator("[data-lanterns] li").count() == 3)
            for e in api(kid, "GET", "/api/journal/mine")[1]["entries"]:
                if try_text in json.dumps(e, ensure_ascii=False): api(kid, "DELETE", f"/api/journal/entries/{e['id']}")

            # ---------- trái tim ----------
            _, tl = api(kid, "GET", f"/api/tasks?from={TODAY - datetime.timedelta(days=13)}&to={TODAY}")
            done = next((t for t in tl["tasks"] if t["status"] in ("child_reported_done", "parent_confirmed") and not t.get("liked")), None)
            if done:
                k.goto(BASE + f"/viec-hom-nay/{done['id']}"); heart = k.locator(f"[data-heart='{done['id']}']"); heart.wait_for(timeout=60000)
                liked = lambda: api(kid, "GET", f"/api/tasks/{done['id']}")[1]
                def tap():  # chờ máy chủ trả lời thay vì đoán thời gian (máy chủ dev biên dịch lần đầu)
                    with k.expect_response(lambda r: r.url.endswith(f"/api/tasks/{done['id']}/like") or (r.request.method != "GET" and done["id"] in r.url), timeout=60000): heart.click()
                    k.wait_for_timeout(400)
                tap()
                on = heart.get_attribute("aria-pressed") == "true" and '"liked": true' in json.dumps(liked())
                shot(k, "12-tim")
                tap()
                check("Con thích: bật rồi tắt được, máy chủ ghi đúng", on and heart.get_attribute("aria-pressed") == "false" and '"liked": true' not in json.dumps(liked()))
            else:
                check("Con thích: có việc đã xong để thử", False, "không thấy việc đã xong")

            # ---------- sáu trang mảng ----------
            open_book(page, wait="[data-scene=calendar]")
            for aspect, scene in ASPECT_SCENES:
                page.locator(f"[data-door='{aspect}']").click(); page.locator(f"[data-scene={scene}]").wait_for(timeout=60000); page.wait_for_timeout(500)
                words = page.evaluate(WORDS)
                body = page.locator("[data-view]").inner_text()
                check(f"Trang {aspect}: đúng vật, có nội dung, ≤80 từ, ≥44 px, không tràn, không từ cấm", page.locator("[data-user-text]").count() > 0 and words <= 80 and not page.evaluate(SMALL) and page.evaluate(OVER) <= 0 and not FORBID.search(body), f"{words} từ {page.evaluate(SMALL)[:5]}")
                shot(page, f"0{4 + [a for a, _ in ASPECT_SCENES].index(aspect)}-{scene}")
                if aspect == "suc_khoe":
                    page.locator("[data-slot=trong_ngay]").click(); page.wait_for_timeout(300)
                    later = page.locator("[data-view]").inner_text()
                    page.locator("[data-slot=toi]").click(); page.wait_for_timeout(300)
                    night = page.locator("[data-view]").inner_text()
                    check("Vòng ngày: chuyện vận động ba mẹ gõ buổi tối nằm ở 'Trong ngày', không bị xếp vào giấc ngủ", "Trong ngày" in later and "Con chạy hết một vòng sân" in later and "Con chạy hết một vòng sân" not in night, later[:160].replace("\n", " | "))
                page.get_by_role("button", name="Quay lại cuốn sổ").click(); page.locator("[data-scene=calendar]").wait_for()
            open_book(page, "?xem=thang&mang=hoc_tap", wait="[data-scene=shelf]")
            spines = page.locator("button[data-subject]")
            boxes = [s.bounding_box() for s in spines.all()]
            check("Kệ sách: chín gáy dày và cao bằng nhau, ≥5 môn có chuyện", len(boxes) == 9 and len({(round(x["width"]), round(x["height"])) for x in boxes}) == 1 and page.locator("button[data-subject][data-has]").count() >= 5)
            page.get_by_role("button", name="Xem cách con làm bài").click()
            page.locator("button[data-obs]").first.wait_for(timeout=60000)
            check("Toán: mở được biểu đồ của docs/27, ≤90 từ", page.locator("[aria-label='Đường dấu chân']").count() == 1 and page.evaluate(WORDS) <= 90, f"{page.evaluate(WORDS)} từ")
            page.get_by_role("button", name="Khi gặp khó").click()
            check("Toán: góc 'Khi gặp khó' và nguồn vẫn còn", page.locator("[aria-label='Sơ đồ nhánh']").count() == 1)
            page.get_by_role("button", name="Xem lịch sử").click()
            page.locator("details[class*=grp]").first.locator("summary").click()
            check("Toán: lịch sử từng bài có nút Báo sai", page.get_by_role("button", name="Báo sai").count() >= 1)
            page.go_back(); page.locator("[data-scene=shelf]").wait_for()
            check("Lùi từ biểu đồ về kệ sách", "mang=hoc_tap" in page.url)
            open_book(page, "?xem=thang&mang=ki_nang", wait="[data-scene=tree]")
            page.get_by_role("button", name="Việc nhà theo ngày").click()
            page.locator("button[data-day]").first.wait_for(timeout=60000)
            check("Kĩ năng: mở được lịch việc và bảng hình đếm", page.locator("[aria-label='Lịch việc']").count() == 1 and page.get_by_role("button", name="Cân bằng").click() is None and page.locator("[data-category]").count() > 0)

            # ---------- tải lỗi ----------
            page.route("**/api/journal/**", lambda r: r.fulfill(status=500, content_type="application/json", body='{"error":{"code":"internal","message":"x"}}'))
            page.goto(BASE + BOOK); err = page.locator("[data-load-error]"); err.wait_for(timeout=60000)
            check("Tải lỗi: màn riêng có nút Thử lại, không nút ghi chồng lên", err.get_by_role("button", name="Thử lại").is_visible() and page.get_by_role("button", name="Ghi khoảnh khắc").count() == 0)
            shot(page, "14-tai-loi")
            page.unroute("**/api/journal/**"); err.get_by_role("button", name="Thử lại").click(); page.locator("[data-scene=calendar]").wait_for(timeout=60000)
            check("Thử lại thì mở được", True)

            # ---------- tháng trống, ngày trống ----------
            open_book(page, "?xem=thang&ngay=2024-02-10", wait="[data-empty-month]")
            check("Tháng trống: lời nhẹ, lịch vẫn vẽ", page.locator("[data-scene=calendar]").count() == 1 and "chưa có ai kể" in page.locator("[data-empty-month]").inner_text())
            shot(page, "15-thang-trong")
            open_book(page, "?xem=ngay&ngay=2024-02-10", wait="[data-empty-day]")
            check("Ngày trống: Lạc cầm bút và nút ghi", page.locator("[data-empty-day] img").count() >= 2 and page.locator("[data-empty-day]").get_by_role("button").count() == 1)
            shot(page, "16-ngay-trong")

            # ---------- 360 px và chữ 200% ----------
            views = [("?xem=nam", "[data-book] [data-view] button[data-month]"), ("?xem=thang", "[data-scene=calendar]"), ("?xem=ngay", "[data-scene=diary]")] + [(f"?xem=thang&mang={a}", f"[data-scene={s}]") for a, s in ASPECT_SCENES]
            page.set_viewport_size({"width": 360, "height": 780})
            for q, sel in views:
                open_book(page, q, wait=sel)
                check(f"360 px {q}: không tràn, nút ≥44 px", page.evaluate(OVER) <= 0 and not page.evaluate(SMALL), f"{page.evaluate(OVER)} {page.evaluate(SMALL)[:4]}")
            for q, sel in views:
                open_book(page, q, wait=sel)
                page.add_style_tag(content="html{font-size:200% !important} body{font-size:2rem !important}"); page.wait_for_timeout(900)
                check(f"200% {q}: không tràn ngang", page.evaluate(OVER) <= 0, str(page.evaluate(OVER)))
                if q == "?xem=nam":
                    check("200%: bản đồ đổi thành danh sách dọc", page.locator("[data-scene=road-list]").count() == 1)
                    shot(page, "17-nam-200")
                if q == "?xem=thang":
                    check("200%: lịch đổi thành danh sách dọc", page.locator("[data-scene=calendar] ol button[data-date]").count() > 0)
                    shot(page, "18-thang-200")
            page.set_viewport_size({"width": 390, "height": 844})

            # ---------- bé mới, đang tắt, năm thưa ----------
            st, made = api(ctx, "POST", "/api/family/children", {"nickname": "[DEMO] Bé Na", "age": 8})
            assert st == 201, (st, made)
            new = made["child"]["id"]
            page.reload(); page.wait_for_timeout(2500)
            open_book(page, wait="select[aria-label='Chọn con đang xem']")
            page.get_by_label("Chọn con đang xem").select_option(new)
            off = page.locator("[data-journal-off]"); off.wait_for(timeout=60000)
            check("Đang tắt: giải thích ấm, nút tới quyền, không lịch, không nút ghi", off.get_by_role("link", name="Xem và bật trong Gia đình").get_attribute("href") == "/phu-huynh/ho-so#so-lon-len" and page.locator("[data-scene]").count() == 0 and page.get_by_role("button", name="Ghi khoảnh khắc").count() == 0)
            shot(page, "19-dang-tat")
            off.get_by_role("link", name="Xem và bật trong Gia đình").click()
            consent = page.locator("[data-journal-consent]"); consent.wait_for(timeout=60000)
            sw = consent.get_by_role("switch")
            check("Gia đình: khối Sổ lớn lên, mặc định tắt", sw.get_attribute("aria-checked") == "false")
            sw.click(); page.wait_for_function("() => document.querySelector('[data-journal-consent] [role=switch]').getAttribute('aria-checked') === 'true'", timeout=30000)
            shot(page, "20-quyen")
            page.locator(".parent-nav a[href='/phu-huynh/tien-bo']").click()
            page.locator("[data-new-child]").wait_for(timeout=60000)
            check("Bé mới: trang đầu đang chờ, lịch vẫn vẽ", page.locator("[data-scene=calendar]").count() == 1 and page.locator("[data-new-child]").get_by_role("button").count() == 1)
            shot(page, "21-be-moi")
            for text, aspect, ago in [("Con tự đi dép đúng chân.", "ki_nang", 200), ("Con đọc trọn một trang truyện.", "hoc_tap", 90), ("Con rủ bạn mới cùng chơi.", "quan_he", 2)]:
                assert api(ctx, "POST", f"/api/journal/{new}", {"text": text, "aspect": aspect, "topic": None, "marker": "cot_moc", "visibility": "parents", "happened_on": (TODAY - datetime.timedelta(days=ago)).isoformat()})[0] == 201
            page.get_by_role("button", name="Năm", exact=True).click(); page.locator("[data-scene=road]").wait_for(timeout=60000); page.wait_for_timeout(800)
            flags = page.locator("[data-milestone]").count()
            check("Năm thưa (3 chuyện): đủ đá, đúng số cờ trong năm, không bịa chuyện", page.locator("button[data-month]").count() == TODAY.month and 1 <= flags <= 3, f"{flags} cờ")
            shot(page, "22-nam-thua")
            page.locator(".parent-nav a[href='/phu-huynh/ho-so']").click()
            consent.wait_for(timeout=60000)
            sw.click()
            check("Tắt: hỏi lại và nói thẳng là xóa", "bị xóa" in consent.inner_text())
            consent.get_by_role("button", name="Giữ sổ").click()
            check("'Giữ sổ' thì vẫn bật", sw.get_attribute("aria-checked") == "true")
            sw.click(); consent.get_by_role("button", name="Tắt và xóa").click()
            page.wait_for_function("() => document.querySelector('[data-journal-consent] [role=switch]').getAttribute('aria-checked') === 'false'", timeout=30000)
            page.locator(".parent-nav a[href='/phu-huynh/tien-bo']").click()
            off.wait_for(timeout=60000)
            check("Sau khi tắt: không còn chuyện nào hiện", "Con rủ bạn mới cùng chơi." not in page.inner_text("main"))

            # Tắt sổ của bé đã có việc (làm sau cùng vì tắt là xóa): việc vẫn xem được, Toán vẫn mở được.
            assert api(ctx, "PATCH", f"/api/consent/{CHILD}", {"purpose": "growth_journal", "status": "revoked", "policy_version": "p0.1"})[0] == 200
            page.goto(BASE + "/phu-huynh"); page.wait_for_timeout(1500)
            page.get_by_label("Chọn con đang xem").select_option(CHILD); page.wait_for_timeout(1500)
            page.locator(".parent-nav a[href='/phu-huynh/tien-bo']").click(); off.wait_for(timeout=60000)
            check("Đang tắt, bé đã có việc: việc vẫn ở đây", page.locator("[data-view] ul a[href^='/phu-huynh/viec/']").count() >= 1)
            shot(page, "23-dang-tat-co-viec")
            page.get_by_role("link", name="Xem Toán").click()
            page.get_by_role("button", name="Xem cách con làm bài").click(); page.locator("button[data-obs]").first.wait_for(timeout=60000)
            check("Đang tắt sổ: biểu đồ Toán (quyền hồ sơ học tập) vẫn mở được", True)

            check("Không lỗi trang", not errors, str(errors[:3]))
            b.close()
    finally:
        stop_server(srv)
    bad = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(bad)}/{len(results)} ca đạt")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
