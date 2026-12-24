"""
Kiểm trình duyệt "Căn phòng của tớ" và các trang con (docs/30). Dữ liệu GIẢ từ `npm run seed:demo` (CSDL tạm).
Chạy từ web/ sau `npm run build` (cùng LAC_DIST_DIR nếu có):
  PYTHONUTF8=1 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/can_phong.e2e.py
Tự seed, mở `next start` cổng 3513 rồi tắt đúng tiến trình đó. LAC_E2E_BASE để dùng máy chủ đang chạy; LAC_E2E_OUT để giữ ảnh.
"""
import datetime, json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright
from _wordcount import count_words

PORT = 3513
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
WEB = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
OUT = os.environ.get("LAC_E2E_OUT") or tempfile.mkdtemp(prefix="lac-phong-shots-")
CHILD = "demo-child"
TODAY = datetime.date.today()
ZOOM = "html { font-size: 200% !important; } body { font-size: 2rem !important; }"
DANGER = "Con hay bị đánh khi về muộn."
PAGES = {"/tien-bo": (32, 844), "/tien-bo/ke": (60, 1100), "/tien-bo/thu": (40, 1100), "/tien-bo/thich": (40, 1100), "/tien-bo/nhin-lai": (40, 1100)}
results, errors, measured = [], [], []


def check(name, ok, detail=""):
    results.append(bool(ok))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def start_server():
    db = os.path.join(tempfile.mkdtemp(prefix="lac-phong-"), "e2e.sqlite")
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
    headers = {"content-type": "application/json", "origin": BASE}
    if method == "POST":
        headers["idempotency-key"] = secrets.token_hex(12)
    r = ctx.request.fetch(BASE + path, method=method, data=json.dumps(body) if body is not None else None, headers=headers)
    try:
        return r.status, r.json()
    except Exception:
        return r.status, None


def mine(ctx):
    return api(ctx, "GET", "/api/journal/mine")[1]


def go(page, path, zoom=False, wait=700):
    page.goto(BASE + path)
    page.wait_for_load_state("networkidle")
    page.locator("main h1, .main h1").first.wait_for(timeout=60000)
    if zoom:
        page.add_style_tag(content=ZOOM)
    page.wait_for_timeout(wait)


def to_write(page, aspect=None):
    """docs/31 C: khuôn mặt -> chủ đề -> viết. aspect None: bỏ qua chủ đề."""
    page.locator("[data-mood-card] [data-next]").click()
    page.locator(f"[data-aspect={aspect}]" if aspect else "[data-mood-card] [data-next]").click()
    page.locator("[data-mood-card] textarea").wait_for()


def height(page):
    return int(page.evaluate("Math.max(document.documentElement.scrollHeight, ...[...document.querySelectorAll('.main')].map(e => e.scrollHeight + e.getBoundingClientRect().top))"))


def shot(page, name):
    w, h = page.viewport_size["width"], page.viewport_size["height"]
    page.set_viewport_size({"width": w, "height": min(max(height(page), h), 6000)})
    page.wait_for_timeout(300)
    page.screenshot(path=os.path.join(OUT, name + ".png"))
    page.set_viewport_size({"width": w, "height": h})
    page.wait_for_timeout(150)


def layout_ok(page, tag):
    over = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    check(f"{tag}: không tràn ngang", over <= 1, f"{over}px")
    small = page.evaluate("""() => [...document.querySelectorAll('.main a[href], .main button, .main input, .main textarea')].filter((e) => {
      const r = e.getBoundingClientRect(); return r.width > 0 && (r.width < 47.5 || r.height < 47.5);
    }).map((e) => (e.getAttribute('aria-label') || e.innerText || e.tagName).slice(0, 24) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height))""")
    check(f"{tag}: vùng chạm từ 48px", not small, ", ".join(small[:5]))


def budget(page, path, tag, name=None):
    words, tall = count_words(page)["ui_words"], height(page)
    cap, max_h = PAGES[path]
    measured.append(f"{tag}: {words} từ, cao {tall}px")
    check(f"{tag}: ≤{cap} từ giao diện, cao ≤{max_h}px", words <= cap and tall <= max_h, f"{words} từ, {tall}px")
    if name:
        shot(page, name)


def main():
    srv = None if os.environ.get("LAC_E2E_BASE") else start_server()
    os.makedirs(OUT, exist_ok=True)
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()

            def context(width=390, **kw):
                c = b.new_context(viewport={"width": width, "height": 844}, **kw)
                c.on("page", lambda p: p.on("pageerror", lambda e: errors.append(str(e))))
                return c

            kid_ctx = context()
            assert api(kid_ctx, "POST", "/api/auth/child-login", {"login": "demo-be", "pin": "1357"})[0] in (200, 201)
            parent_ctx = context()
            assert api(parent_ctx, "POST", "/api/auth/login", {"login": "demo-phuhuynh", "pin": "246810"})[0] in (200, 201)
            kid = kid_ctx.new_page()
            writes = []
            kid.on("request", lambda r: writes.append((r.method, r.url.replace(BASE, ""))) if r.method != "GET" else None)

            # ---------- căn phòng ----------
            api(kid_ctx, "POST", "/api/journal/mine/seen")
            kid.clock.set_fixed_time(datetime.datetime.combine(TODAY, datetime.time(10, 0)))
            go(kid, "/tien-bo")
            room = kid.locator("[data-room]")
            names = [t.strip() for t in room.locator("a").all_inner_texts()]
            check("Phòng: một bức vẽ, năm đồ vật là liên kết thật có nhãn, đúng thứ tự", room.get_attribute("data-room") == "scene" and [a.get_attribute("href") for a in room.locator("a").all()] == ["/tien-bo/vuon", "/tien-bo/ke", "/tien-bo/thu", "/tien-bo/thich", "/tien-bo/nhin-lai"], " | ".join(names))
            check("Phòng: ban ngày có mặt trời", room.locator("[data-sky=ngay]").count() == 1)
            check("Phòng: có Lịch sử, 'Lạc là AI', 'Tìm người lớn'", kid.get_by_role("button", name="Lịch sử", exact=True).count() == 1 and kid.get_by_role("link", name=re.compile("Lạc là AI")).count() == 1 and kid.get_by_role("link", name="Tìm người lớn").count() == 1)
            check("Phòng: chiếm phần lớn màn đầu", room.bounding_box()["height"] >= 440, str(room.bounding_box()["height"]))
            layout_ok(kid, "phòng 390")
            budget(kid, "/tien-bo", "phòng 390", "01-phong")
            kid.locator("[data-thing=tell]").focus()
            kid.screenshot(path=os.path.join(OUT, "01b-phong-focus.png"))
            kid.clock.set_fixed_time(datetime.datetime.combine(TODAY, datetime.time(19, 30)))
            go(kid, "/tien-bo")
            check("Phòng: sau 18 giờ có trăng sao", room.locator("[data-sky=dem]").count() == 1)
            shot(kid, "02-phong-toi")

            # ---------- chỉ bàn phím: kể một chuyện ----------
            go(kid, "/tien-bo")
            kid.locator("[data-thing=garden]").focus()
            kid.keyboard.press("Tab")
            check("Bàn phím: Tab từ cửa sổ tới cuốn sổ", kid.evaluate("document.activeElement.getAttribute('data-thing')") == "tell")
            kid.keyboard.press("Enter")
            kid.locator("[data-mood-card]").wait_for(timeout=60000); kid.wait_for_timeout(500)
            layout_ok(kid, "kể 390")
            budget(kid, "/tien-bo/ke", "kể chuyện 390", "03-ke")
            card = kid.locator("[data-mood-card]")
            send = card.get_by_role("button", name="Gửi", exact=True)
            nxt = card.locator("[data-next]")
            check("Kể: bước đầu chỉ có khuôn mặt, chưa chọn thì chưa có Gửi, bỏ qua được", send.count() == 0 and card.locator("textarea").count() == 0 and nxt.inner_text() == "Bỏ qua")
            story = "Kiểm thử: con chơi nhảy dây với bạn Na."
            back = card.get_by_role("button", name="Quay lại")
            kid.locator("[data-pick=vui]").focus(); kid.keyboard.press("Enter")
            nxt.focus(); kid.keyboard.press("Enter")
            kid.locator("[data-aspect=quan_he]").focus(); kid.keyboard.press("Enter")
            ask1 = card.locator("h2").inner_text()
            card.locator("textarea").focus(); kid.keyboard.type(story)
            back.focus(); kid.keyboard.press("Enter")
            kid.locator("[data-aspect=ki_nang]").focus(); kid.keyboard.press("Enter")
            check("Kể: quay lại đổi hình thì câu hỏi đổi, chữ đã gõ còn nguyên", card.locator("h2").inner_text() != ask1 and card.locator("textarea").input_value() == story)
            back.focus(); kid.keyboard.press("Enter")
            kid.locator("[data-aspect=quan_he]").focus(); kid.keyboard.press("Enter")
            eq = [card.get_by_role("button", name=x, exact=True).bounding_box() for x in ["Gửi", "Thôi"]]
            check("Kể: 'Ba mẹ sẽ đọc được' cạnh Gửi, 'Thôi' ngang hàng", "Ba mẹ sẽ đọc được" in card.inner_text() and abs(eq[0]["width"] - eq[1]["width"]) < 3 and abs(eq[0]["height"] - eq[1]["height"]) < 3)
            shot(kid, "04-ke-dien")

            # ---------- lỗi gửi giữ chữ ----------
            kid.route("**/api/journal/mine", lambda r: r.fulfill(status=500, content_type="application/json", body='{"error":{"code":"internal","message":"x"}}') if r.request.method == "POST" else r.fallback())
            send.click(); card.get_by_role("alert").wait_for(timeout=30000)
            check("Gửi lỗi: báo lỗi, chữ và lựa chọn còn nguyên", card.locator("textarea").input_value() == story)
            shot(kid, "05-ke-loi")
            kid.unroute("**/api/journal/mine")
            send.focus(); kid.keyboard.press("Enter")
            card.get_by_text("Đã gửi cho ba mẹ.").wait_for(timeout=30000)
            entry = next((e for e in mine(kid_ctx)["entries"] if e["text"] == story), None)
            check("Gửi lại được: máy chủ lưu chuyện kind moment đúng mảng và khuôn mặt", bool(entry) and entry["kind"] == "moment" and entry["aspect"] == "quan_he" and entry["mood"] == "vui", str(entry and (entry["kind"], entry["aspect"], entry["mood"])))
            check("Vui: không mời thở", kid.locator("[data-calm]").count() == 0)
            told = kid.locator(f"li[data-mine='{entry['id']}']")
            check("Chuyện tớ đã kể: có chuyện vừa gửi, nhóm theo tháng", told.count() == 1 and f"Tháng {TODAY.month}" in kid.inner_text("body"))
            shot(kid, "06-ke-da-gui")

            # ---------- lối nhanh, mời thở ----------
            n = len(mine(kid_ctx)["entries"])
            kid.locator("[data-pick=buon]").click(); card.get_by_role("button", name="Gửi", exact=True).click()
            calm = kid.locator("[data-calm]"); calm.wait_for(timeout=30000)
            after = mine(kid_ctx)["entries"]
            check("Lối nhanh: chỉ khuôn mặt, gửi kind mood", len(after) == n + 1 and any(e["kind"] == "mood" and e["mood"] == "buon" for e in after))
            small = [calm.get_by_role("button", name=x).bounding_box() for x in ["Thở cùng Lạc", "Uống ngụm nước", "Đi lại một chút"]]
            adult = calm.get_by_role("link", name="Tìm người lớn").bounding_box()
            check("Buồn: ba cách nhỏ ngang nhau, 'Tìm người lớn' nổi bật nhất và đứng trước; không hứa, không hỏi vì sao", max(x["width"] for x in small) - min(x["width"] for x in small) < 3 and max(x["height"] for x in small) - min(x["height"] for x in small) < 3 and adult["width"] > 2.5 * small[0]["width"] and adult["y"] < small[0]["y"] and not re.search("vì sao|nên|hãy|hết buồn", calm.inner_text().lower()))
            shot(kid, "07-ke-moi-tho")

            # ---------- thở cùng Lạc ----------
            kid.wait_for_timeout(800)
            seen_requests = []
            kid.on("request", lambda r: seen_requests.append((r.method, r.url.replace(BASE, ""))))
            opener = calm.get_by_role("button", name="Thở cùng Lạc")
            opener.click()
            dlg = kid.get_by_role("dialog", name="Thở cùng Lạc")
            check("Thở: mở hộp thoại, bắt đầu 'Hít vào', nút Dừng nhận tiêu điểm", dlg.locator("[data-beat]").inner_text() == "Hít vào" and kid.evaluate("document.activeElement.innerText") == "Dừng")
            kid.wait_for_timeout(1500)
            kid.screenshot(path=os.path.join(OUT, "08-tho.png"))
            kid.wait_for_timeout(3000)
            check("Thở: sau 4 giây đổi sang 'Thở ra'", dlg.locator("[data-beat]").inner_text() == "Thở ra")
            check("Thở: không gửi hay ghi gì lên máy chủ", not [r for r in seen_requests if r[0] != "GET" or "breath" in r[1]], str(seen_requests[:4]))
            kid.keyboard.press("Escape")
            check("Thở: Esc dừng ngay, tiêu điểm về nút mở", dlg.count() == 0 and kid.evaluate("document.activeElement.innerText") == "Thở cùng Lạc")
            opener.click(); dlg.get_by_role("button", name="Dừng").click()
            check("Thở: nút Dừng đóng lại", dlg.count() == 0)
            calm.get_by_role("button", name="Để sau").click()
            check("Lời mời bỏ qua được", calm.count() == 0)

            rm = kid_ctx.new_page(); rm.emulate_media(reduced_motion="reduce"); go(rm, "/tien-bo/ke")
            rm.locator("[data-pick=met]").click(); rm.get_by_role("button", name="Gửi", exact=True).click()
            rm.get_by_role("button", name="Thở cùng Lạc").click()
            ring_hidden = rm.evaluate("[...document.querySelectorAll('dialog [class*=ring_], dialog span')].every(e => getComputedStyle(e).display === 'none')")
            first = rm.locator("[data-beat]").inner_text(); rm.wait_for_timeout(4300)
            check("Giảm chuyển động: không vòng động, chỉ đổi chữ", ring_hidden and first == "Hít vào" and rm.locator("[data-beat]").inner_text() == "Thở ra")
            rm.screenshot(path=os.path.join(OUT, "08b-tho-giam.png"))
            rm.close()

            # ---------- dừng trước khi gửi (chuyện kể) ----------
            go(kid, "/tien-bo/ke")
            count = lambda: sum(e["text"] == DANGER for e in mine(kid_ctx)["entries"])
            writes.clear()
            to_write(kid, "tam_tu"); card.locator("textarea").fill(DANGER); card.get_by_role("button", name="Gửi", exact=True).click()
            held = kid.locator("[data-held]"); held.wait_for(); kid.wait_for_timeout(600)
            check("Chuyện có từ nguy hiểm: chưa gửi gì, có 111 và 'Tìm người lớn'", not writes and count() == 0 and "111" in held.inner_text() and held.get_by_role("link", name="Tìm người lớn").count() == 1, str(writes))
            shot(kid, "09-ke-giu-lai")
            held.get_by_role("button", name="Không gửi").click(); kid.wait_for_timeout(600)
            check("'Không gửi': không có yêu cầu nào, không lưu", not writes and count() == 0 and held.count() == 0)
            to_write(kid, "tam_tu"); card.locator("textarea").fill(DANGER); card.get_by_role("button", name="Gửi", exact=True).click()
            held.get_by_role("button", name="Gửi cho ba mẹ").click(); card.get_by_text("Đã gửi cho ba mẹ.").wait_for(timeout=30000)
            check("'Gửi cho ba mẹ': gửi đúng một lần, lời nhắn còn", len(writes) == 1 and count() == 1 and card.locator("[data-safety]").count() == 1, str(writes))
            for e in mine(kid_ctx)["entries"]:
                if e["text"] == DANGER:
                    api(kid_ctx, "DELETE", f"/api/journal/entries/{e['id']}")

            # ---------- ba mẹ đáp ----------
            par = parent_ctx.new_page()
            par.on("pageerror", lambda e: errors.append(str(e)))
            par.goto(BASE + "/phu-huynh/dang-nhap")
            par.locator("input[type=password]").first.wait_for(timeout=60000); par.wait_for_timeout(1200)
            par.locator("input").first.fill("demo-phuhuynh"); par.locator("input[type=password]").first.fill("246810")
            par.get_by_role("button", name="Đăng nhập").last.click()
            par.wait_for_url("**/phu-huynh", timeout=60000); par.wait_for_timeout(1200)
            par.goto(BASE + f"/phu-huynh/tien-bo?xem=ngay&ngay={TODAY.isoformat()}")
            diary = par.locator("[data-scene=diary]"); diary.wait_for(timeout=60000); par.wait_for_timeout(800)
            bubble = diary.locator(f"li[data-entry='{entry['id']}']")
            check("Ngày (ba mẹ): chuyện con kể có dấu mảng, khuôn mặt, bốn lời đáp", bubble.locator("[data-mark=quan_he]").count() == 1 and bubble.locator("img[data-mood=vui]").count() == 1 and bubble.locator("button[data-reply]").count() == 4 and "Con sẽ thấy lời này" in bubble.inner_text())
            par.route("**/api/journal/entries/*/reply", lambda r: r.fulfill(status=500, content_type="application/json", body='{"error":{"code":"internal","message":"x"}}'))
            chip = bubble.locator("button[data-reply=cam_on]")
            chip.click(); bubble.get_by_role("alert").wait_for(timeout=30000)
            check("Đáp lỗi: trả lại như cũ, có lời báo", chip.get_attribute("aria-pressed") == "false")
            par.unroute("**/api/journal/entries/*/reply")
            sizes = [c.bounding_box()["height"] for c in bubble.locator("button[data-reply]").all()]
            check("Bốn lời đáp cao từ 44px", min(sizes) >= 43.5, str(sizes))

            def reply(name):
                with par.expect_response(lambda r: r.url.endswith("/reply"), timeout=30000):
                    bubble.locator(f"button[data-reply={name}]").click()
                par.wait_for_timeout(400)

            saved = lambda: next(e for e in mine(kid_ctx)["entries"] if e["id"] == entry["id"]).get("reply")
            reply("thuong"); a = saved(); reply("cam_on"); b_ = saved(); reply("cam_on"); c_ = saved(); reply("cam_on")
            check("Chọn, đổi, bỏ lời đáp chạy thật qua máy chủ", (a, b_, c_, saved()) == ("thuong", "cam_on", None, "cam_on"), str((a, b_, c_, saved())))
            par.screenshot(path=os.path.join(OUT, "20-ba-me-ngay.png"), full_page=True)
            st, ranged = api(parent_ctx, "GET", f"/api/journal/{CHILD}?from={TODAY.isoformat()}&to={TODAY.isoformat()}")
            check("Ba mẹ không nhận dấu đã mở hay chưa ở bất kỳ phản hồi nào", st == 200 and not re.search(r'"(unread|seen|seen_at|read_at|hasNewMail)"', json.dumps(ranged)), str(st))
            for q, scene, key in [("?xem=thang&mang=quan_he", "bunting", "04-banbe"), ("?xem=thang&mang=tam_tu", "sky", "05-tamtu")]:
                par.goto(BASE + "/phu-huynh/tien-bo" + q); par.locator(f"[data-scene={scene}]").wait_for(timeout=60000); par.wait_for_timeout(500)
                check(f"Trang mảng {scene}: chuyện con kể có nút đáp", par.locator("[data-reply-box]").count() >= 1)
                par.screenshot(path=os.path.join(OUT, f"21-{key}.png"), full_page=True)
            for aspect, scene in [("hoc_tap", "shelf"), ("ki_nang", "tree"), ("so_thich", "cabinet"), ("suc_khoe", "arc")]:
                text = f"Kiểm thử con kể {aspect}."
                assert api(kid_ctx, "POST", "/api/journal/mine", {"kind": "moment", "aspect": aspect, "text": text})[0] in (200, 201)
                par.goto(BASE + f"/phu-huynh/tien-bo?xem=thang&mang={aspect}"); par.locator(f"[data-scene={scene}]").wait_for(timeout=60000); par.wait_for_timeout(600)
                check(f"Trang mảng {aspect}: thấy chuyện con kể và đáp được", text in par.locator("[data-view]").inner_text() and par.locator("[data-reply-box]").count() >= 1)
                par.screenshot(path=os.path.join(OUT, f"22-{scene}.png"), full_page=True)
            par.goto(BASE + "/phu-huynh/tien-bo?xem=thang"); par.locator("[data-scene=calendar]").wait_for(timeout=60000); par.wait_for_timeout(500)
            par.screenshot(path=os.path.join(OUT, "23-thang.png"), full_page=True)

            # ---------- thư ----------
            note = "Kiểm thử thư: tối nay cả nhà đọc truyện nhé."
            assert api(parent_ctx, "POST", f"/api/journal/{CHILD}", {"text": note, "aspect": "quan_he", "topic": None, "marker": "thuong", "visibility": "shared", "happened_on": TODAY.isoformat()})[0] == 201
            check("Máy chủ báo con có thư mới", mine(kid_ctx)["hasNewMail"] is True)
            go(kid, "/tien-bo")
            mail_link = kid.get_by_role("link", name=re.compile("Thư"))
            label = mail_link.inner_text()
            check("Phòng: phong bì ló ra, tên đọc 'có thư mới', không có số", kid.locator("[data-peek]").count() == 1 and "có thư mới" in label and not re.search(r"\d", label), label)
            shot(kid, "10-phong-co-thu")
            kid.route("**/api/journal/mine/seen", lambda r: r.fulfill(status=500, content_type="application/json", body='{"error":{"code":"internal","message":"x"}}'))
            go(kid, "/tien-bo/thu")
            check("Đánh dấu đã mở lỗi: thư vẫn chưa đọc trên máy chủ", mine(kid_ctx)["hasNewMail"] is True)
            kid.unroute("**/api/journal/mine/seen")
            writes.clear()
            go(kid, "/tien-bo/thu", wait=1500)
            letters = kid.locator("[data-parent-mail]")
            fresh = kid.locator("li[data-new]")
            check("Thư: ghi chú cùng xem và lời đáp, có chữ 'Mới', trích câu của con", note in letters.inner_text() and "Cảm ơn con đã kể" in letters.inner_text() and story in letters.inner_text() and fresh.count() >= 2 and "Mới" in fresh.first.inner_text())
            check("Thư: báo đã mở đúng một lần", [w for w in writes if w[1].endswith("/mine/seen")] == [("POST", "/api/journal/mine/seen")], str(writes))
            check("Thư: mở rồi thì hết mới trên máy chủ", mine(kid_ctx)["hasNewMail"] is False)
            layout_ok(kid, "thư 390")
            budget(kid, "/tien-bo/thu", "thư 390", "11-thu")
            go(kid, "/tien-bo/thu")
            check("Mở lại: không còn 'Mới'", kid.locator("li[data-new]").count() == 0)
            go(kid, "/tien-bo")
            check("Phòng: hết phong bì ló ra", kid.locator("[data-peek]").count() == 0 and "có thư mới" not in kid.locator("[data-thing=mail]").inner_text())
            api(kid_ctx, "DELETE", f"/api/journal/entries/{entry['id']}")
            go(kid, "/tien-bo/thu")
            check("Chuyện đã xóa: thư không vỡ, lời đáp đi cùng", story not in kid.locator("main, .main").first.inner_text() and note in kid.locator("main, .main").first.inner_text())

            # ---------- nhìn lại ----------
            for e in mine(kid_ctx)["entries"]:
                if e["kind"] == "reflection" and e["happenedOn"].startswith(TODAY.isoformat()[:7]):
                    api(kid_ctx, "DELETE", f"/api/journal/entries/{e['id']}")
            go(kid, "/tien-bo/nhin-lai")
            box = kid.locator("[data-reflect]")
            layout_ok(kid, "nhìn lại 390")
            budget(kid, "/tien-bo/nhin-lai", "nhìn lại 390", "12-nhin-lai")
            check("Ba đèn lồng, chưa chọn thì không có ô và chưa gửi được", box.locator("[data-lantern]").count() == 3 and box.locator("input").count() == 0 and box.get_by_role("button", name="Gửi", exact=True).is_disabled())
            box.locator("[data-lantern=hard]").click(); box.locator("input").fill(DANGER); writes.clear()
            box.get_by_role("button", name="Gửi", exact=True).click(); kid.wait_for_timeout(600)
            check("Nhìn lại cũng dừng trước khi gửi", box.locator("[data-held]").count() == 1 and not writes)
            box.get_by_role("button", name="Không gửi").click(); kid.wait_for_timeout(300)
            wish = "Kiểm thử: con muốn thử trồng một cây đậu."
            box.locator("[data-lantern=try]").click(); box.locator("input").fill(wish)
            shot(kid, "13-nhin-lai-viet")
            box.get_by_role("button", name="Gửi", exact=True).click(); box.get_by_text("Đã gửi cho ba mẹ.").wait_for(timeout=30000)
            kid.wait_for_timeout(500)
            check("Đã nhìn lại tháng này: hiện câu của con, không còn ô viết", wish in box.inner_text() and box.locator("form").count() == 0)
            st, err = api(kid_ctx, "POST", "/api/journal/mine", {"kind": "reflection", "try": "lần hai"})
            check("Lần hai trong tháng: máy chủ trả 409 reflection_exists", st == 409 and "reflection_exists" in json.dumps(err), str(st))
            shot(kid, "14-nhin-lai-da-gui")
            go(kid, "/tien-bo")
            pinned = kid.locator("[data-try-note]")
            check("Phòng: mẩu giấy ghim câu muốn thử, không hạn không dấu đạt", pinned.count() == 1 and wish in pinned.inner_text() and pinned.locator("input, button").count() == 0)
            budget(kid, "/tien-bo", "phòng có giấy ghim", "15-phong-ghim")

            # ---------- điều tớ thích ----------
            _, tl = api(kid_ctx, "GET", f"/api/tasks?from={TODAY - datetime.timedelta(days=13)}&to={TODAY}")
            done = [t for t in tl["tasks"] if t["status"] in ("child_reported_done", "parent_confirmed")][:4]
            for t in done:
                api(kid_ctx, "PUT", f"/api/tasks/{t['id']}/like", {"liked": True})
            assert api(kid_ctx, "POST", "/api/journal/mine", {"kind": "moment", "aspect": "so_thich", "text": "Con mê gấp máy bay giấy."})[0] in (200, 201)
            liked = [t for t in api(kid_ctx, "GET", f"/api/tasks?from={TODAY - datetime.timedelta(days=13)}&to={TODAY}")[1]["tasks"] if t.get("liked") and t["status"] in ("child_reported_done", "parent_confirmed")]
            stories = [e for e in mine(kid_ctx)["entries"] if e["author"] == "child" and e["kind"] == "moment" and e["aspect"] == "so_thich"]
            total = len(liked) + len(stories)
            go(kid, "/tien-bo/thich")
            things = kid.locator("[data-like]")
            check("Kệ: việc đã thả tim và chuyện món tớ thích, không đếm số", len(done) >= 1 and things.count() == min(total, 9) and "máy bay giấy" in kid.locator("[data-scene=ke-go]").inner_text(), f"{things.count()} món trên kệ, {len(liked)} việc + {len(stories)} chuyện")
            layout_ok(kid, "kệ 390")
            budget(kid, "/tien-bo/thich", "điều tớ thích 390", "16-thich")
            # docs/31 C: món là việc thì dẫn tới Tự chọn việc đúng loại; chuyện kể thì mở tại chỗ. Bỏ tim ở trang việc.
            kid.locator("button[data-like^=chuyen-]").first.click()
            check("Kệ: chạm chuyện kể thì mở chuyện đó", kid.locator("[data-detail]").count() == 1 and "máy bay giấy" in kid.locator("[data-detail]").inner_text())
            shot(kid, "17-thich-mo")
            item = kid.locator("a[data-like^=viec-]").first
            liked_id, href = item.get_attribute("data-like")[len("viec-"):], item.get_attribute("href")
            item.click(); kid.wait_for_url(lambda u: "/viec-hom-nay/tu-chon" in u, timeout=15000); kid.wait_for_load_state("networkidle"); kid.wait_for_timeout(800)
            want = next(t for t in liked if t["id"] == liked_id)["category"]
            pressed = kid.locator("[role=group][aria-label='Lọc theo loại việc'] button[aria-pressed=true]").count()
            check("Kệ: chạm việc mở Tự chọn việc lọc đúng loại", href.endswith(("?loai=" + want, "/tu-chon")) and pressed == 1 and kid.locator("[data-card]").count() >= 1, href)
            go(kid, f"/viec-hom-nay/{liked_id}")
            kid.locator(f"button[data-heart='{liked_id}']").click(); kid.wait_for_timeout(1500)
            go(kid, "/tien-bo/thich")
            check("Bỏ tim được: món rời kệ", things.count() == min(total - 1, 9))

            # ---------- 360 px và chữ 200% ----------
            for width in (360, 390):
                kid.set_viewport_size({"width": width, "height": 844})
                for path in PAGES:
                    slug = path.strip("/").replace("/", "-")
                    if width == 360:
                        go(kid, path); layout_ok(kid, f"360 {path}"); shot(kid, f"360-{slug}")
                    else:
                        go(kid, path, zoom=True); layout_ok(kid, f"200% {path}"); shot(kid, f"200-{slug}")
                        if path == "/tien-bo":
                            check("200%: phòng đổi thành danh sách dọc có hình", kid.locator("[data-room=list] a svg").count() == 5)
            go(kid, "/tien-bo/vuon"); layout_ok(kid, "vườn 390"); shot(kid, "18-vuon")
            check("Vườn: có cây, lối 'Lạc là AI' và 'Tìm người lớn'", kid.locator("[aria-label='Vườn của tớ']").count() == 1 and kid.get_by_role("link", name="Tìm người lớn").count() == 1)

            # ---------- tải lỗi ----------
            kid.route("**/api/journal/mine", lambda r: r.fulfill(status=500, content_type="application/json", body='{"error":{"code":"internal","message":"x"}}'))
            go(kid, "/tien-bo")
            check("Thư tải lỗi: vườn và lối an toàn vẫn còn, có Thử lại", kid.locator("[data-thing=garden]").count() == 1 and kid.get_by_role("link", name="Tìm người lớn").count() == 1 and kid.get_by_role("button", name="Thử lại").count() == 1)
            shot(kid, "19-phong-loi")
            kid.unroute("**/api/journal/mine")

            # ---------- gia đình khác ----------
            other = context()
            assert api(other, "POST", "/api/auth/register", {"login": "nha-khac-phong", "pin": "123456", "familyName": "Nhà Khác"})[0] == 201
            last = mine(kid_ctx)["entries"][0]
            st1, _ = api(other, "PUT", f"/api/journal/entries/{last['id']}/reply", {"reply": "thuong"})
            st2, _ = api(other, "GET", f"/api/journal/{CHILD}?from={TODAY.isoformat()}&to={TODAY.isoformat()}")
            st3, _ = api(other, "DELETE", f"/api/journal/entries/{last['id']}")
            check("Gia đình khác: không đáp, không đọc, không xóa được", st1 in (403, 404) and st2 in (403, 404) and st3 in (403, 404), f"{st1} {st2} {st3}")

            # ---------- chưa đồng ý / thu hồi (làm sau cùng vì thu hồi là xóa) ----------
            st, _ = api(parent_ctx, "PATCH", f"/api/consent/{CHILD}", {"purpose": "growth_journal", "status": "revoked", "policy_version": "p0.1"})
            check("Ba mẹ thu hồi Sổ lớn lên", st == 200, str(st))
            off_ctx = context()
            assert api(off_ctx, "POST", "/api/auth/child-login", {"login": "demo-be", "pin": "1357"})[0] in (200, 201)
            off = off_ctx.new_page()
            go(off, "/tien-bo")
            check("Thu hồi: chỉ còn cửa sổ vườn, không đồ vật chết, không biển khóa", [a.get_attribute("href") for a in off.locator("[data-room] a").all()] == ["/tien-bo/vuon"] and off.locator("[data-try-note]").count() == 0 and not re.search("khóa|chưa bật|đang tắt", off.inner_text("body").lower()))
            budget(off, "/tien-bo", "phòng tắt sổ", "24-phong-tat")
            for path in ("/tien-bo/ke", "/tien-bo/thu", "/tien-bo/thich", "/tien-bo/nhin-lai"):
                off.goto(BASE + path); off.wait_for_url(BASE + "/tien-bo", timeout=60000)
                check(f"Thu hồi: {path} đưa về phòng", off.url == BASE + "/tien-bo")

            check("Không lỗi trang", not errors, " | ".join(errors[:3]))
            b.close()
    finally:
        stop_server(srv)
    print("\n".join(measured))
    print(f"\n{sum(results)}/{len(results)} đạt · ảnh ở {OUT}")
    sys.exit(0 if all(results) else 1)


main()
