"""
docs/34 mục 3 và 4: khu Việc "Làm cùng Lạc". Trình duyệt thật, máy chủ thật, CSDL tạm, dữ liệu GIẢ.
Chạy từ web/ sau `npm run build` (cùng LAC_DIST_DIR):
  python e2e/viec_lam_cung.e2e.py        (cổng 3754; LAC_E2E_OUT để giữ ảnh)
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date
from playwright.sync_api import sync_playwright

PORT = 3754
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
OUT = os.environ.get("LAC_E2E_OUT") or tempfile.mkdtemp(prefix="lac-vc-")
os.makedirs(OUT, exist_ok=True)
results = []
PHONE, DESK = {"width": 390, "height": 844}, {"width": 1280, "height": 800}


def check(name, ok, detail=""):
    results.append((name, bool(ok)))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def start_server():
    if os.environ.get("LAC_E2E_BASE"):
        return None
    env = dict(os.environ, LAC_DB=os.path.join(tempfile.mkdtemp(prefix="lac-db-"), "e2e.sqlite"), LAC_SESSION_SECRET=secrets.token_hex(32), NODE_ENV="production")
    p = subprocess.Popen(f"npx next start -p {PORT}", shell=True, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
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


def api(ctx, method, path, body=None, headers=None):
    r = ctx.request.fetch(BASE + path, method=method, data=json.dumps(body) if body is not None else None,
                          headers={"content-type": "application/json", **(headers or {})})
    try: data = r.json()
    except Exception: data = None
    return r.status, data


def key():
    return {"idempotency-key": secrets.token_hex(8)}


def go(page, path, wait=900):
    page.goto(BASE + path); page.wait_for_load_state("networkidle"); page.wait_for_timeout(wait)


def shot(page, name, full=False):
    page.screenshot(path=os.path.join(OUT, name + ".png"), full_page=full)


def btn(page, name, exact=True):
    return page.get_by_role("button", name=name, exact=exact)


def tap(loc, wait=900):
    loc.click(); loc.page.wait_for_timeout(wait)


def overflow(page):
    return page.evaluate("Math.max(document.documentElement.scrollWidth - window.innerWidth, ...[...document.querySelectorAll('.main')].map(m => m.scrollWidth - m.clientWidth))")


def bottom_gap(page):
    """Khoảng từ mép dưới nút chính tới mép dưới vùng nhìn."""
    return page.evaluate("(() => { const b = document.querySelector('[data-dock] .btn.primary'); if (!b) return 999; const r = b.getBoundingClientRect(); return r.bottom > innerHeight + 1 ? -1 : innerHeight - r.bottom })()")


def docked(page, label):
    g = bottom_gap(page)
    check(f"{label}: nút chính trong 160px cuối", 0 <= g <= 160, str(round(g)))


def small(page):
    return page.locator(".main button, .main a.btn").evaluate_all(
        "els => els.filter(e => e.checkVisibility()).map(e => [e.innerText || e.getAttribute('aria-label'), e.getBoundingClientRect()]).filter(([, r]) => r.width < 47.5 || r.height < 47.5).map(([t, r]) => t + ' ' + Math.round(r.width) + 'x' + Math.round(r.height))")


def say(page):
    return page.locator("[data-table] p[role=status]").first.inner_text().strip()


def scene(page):
    s = page.locator("[data-work-scene]").first
    return (s.get_attribute("data-work-scene"), s.get_attribute("data-done"), s.get_attribute("data-state"))


def session(page, tid):
    return page.evaluate(f"JSON.parse(sessionStorage.getItem('lac.viec.{tid}') || 'null')")


def age_session(page, tid, minutes):
    """Giả lập thời gian trôi: lùi mốc bắt đầu rồi tải lại."""
    page.evaluate(f"(() => {{ const k = 'lac.viec.{tid}', s = JSON.parse(sessionStorage.getItem(k)); s.since -= {minutes} * 60000; sessionStorage.setItem(k, JSON.stringify(s)); }})()")


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            pc = b.new_context(viewport=PHONE, locale="vi-VN")
            login = "vc" + secrets.token_hex(4)
            assert api(pc, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà Mít"})[0] == 201
            kid_id = api(pc, "POST", "/api/family/children", {"nickname": "Mít", "age": 8})[1]["child"]["id"]
            for p in ("guidance", "growth_journal"):
                assert api(pc, "PATCH", f"/api/consent/{kid_id}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})[0] == 200
            acc = api(pc, "POST", f"/api/family/children/{kid_id}/account", {"sessionMinutes": 60})[1]
            kc = b.new_context(viewport=PHONE, locale="vi-VN")
            assert api(kc, "POST", "/api/auth/child-login", {"login": acc["login"], "pin": acc["pin"]})[0] in (200, 201)
            K = kc.new_page()
            errors, sent = [], []
            K.on("pageerror", lambda e: errors.append(str(e)))
            K.on("request", lambda r: sent.append((r.method, r.url, r.post_data or "")) if r.method != "GET" else None)

            def give(title, category, steps):
                st, t = api(pc, "POST", "/api/tasks", {"child_id": kid_id, "title": title, "category": category, "due_date": date.today().isoformat(), "assign": True, "steps": steps}, key())
                assert st == 201, (st, t)
                return t["id"]

            def get(tid):
                return api(kc, "GET", f"/api/tasks/{tid}")[1]

            # ---------- trống việc ----------
            go(K, "/viec-hom-nay", 1300)
            check("Trống việc: Lạc hỏi và bày luôn bốn thẻ", "Mình làm gì cùng nhau?" in K.inner_text("main") and K.locator("[data-card]").count() == 4)
            check("Trống việc 390: không tràn ngang", overflow(K) <= 1, str(overflow(K)))
            shot(K, "p01-trong", True)
            K.set_viewport_size(DESK); K.wait_for_timeout(500)
            cols = K.evaluate("(() => { const a = document.querySelector('[data-card]').closest('ul').getBoundingClientRect(); return a.left })()")
            check("Trống việc máy tính: thẻ ở nửa phải", cols > 560, str(cols))
            shot(K, "d01-trong")
            K.set_viewport_size(PHONE)
            K.locator("[data-card]").first.focus(); K.keyboard.press("Enter"); K.wait_for_timeout(400)
            check("Trống việc: mở thẻ ngay tại chỗ bằng bàn phím, tiêu điểm tới tên việc", K.url.endswith("/viec-hom-nay") and K.evaluate("document.activeElement.tagName") == "H2")
            tap(btn(K, "Thẻ khác"), 300)
            check("Thẻ khác: trở lại bốn thẻ", K.locator("[data-card]").count() == 4)

            room = give("Quét nhà", "viec_nha", [{"label": "Lấy chổi ra", "hint": "Chổi hay dựng sau cửa bếp."}, "Quét phòng khách", "Hót rác vào thùng"])
            math = give("Ôn bảng nhân 6", "hoc", [{"label": "Đọc bảng một lượt", "hint": "Đọc to từng dòng nhé."}, "Làm ba phép tính"])
            jump = give("Tập thể dục buổi sáng", "van_dong", ["Khởi động tay", "Nhảy tại chỗ"])
            bag = give("Soạn cặp ngày mai", "cap", ["Xem thời khóa biểu", "Lấy sách vở", "Xếp vào cặp"])
            read = give("Đọc một truyện", "doc", [])

            go(K, "/viec-hom-nay", 1300)
            top = K.get_by_test_id("today-top")
            check("Danh sách: việc kế tiếp là thẻ cảnh lớn có một nút", top.locator("[data-work-scene]").count() == 1 and "Bắt đầu" in top.inner_text())
            arts = K.locator("main ul li a[href^='/viec-hom-nay/tsk_'] > img").evaluate_all("els => els.map(e => e.getAttribute('src'))")
            check("Danh sách: việc khác là thẻ có hình riêng", len(arts) >= 2 and len(set(arts)) == len(arts), str(arts))
            shot(K, "p02-danh-sach", True)
            K.set_viewport_size(DESK); K.wait_for_timeout(500); shot(K, "d02-danh-sach"); K.set_viewport_size(PHONE)

            # ---------- việc nhà: Thám tử, bí, gợi ý, nhờ ba mẹ, nghỉ, kết ----------
            go(K, f"/viec-hom-nay/{room}")
            check("Chọn kiểu làm: ba vai, chưa chọn sẵn", K.locator("button[data-mode]").count() == 3 and K.locator("button[data-mode][aria-pressed=true]").count() == 0 and scene(K) == ("viec_nha", "0", "ready"))
            tap(K.locator("button[data-mode=tham_tu]"), 300)
            shot(K, "p03-chon-vai"); docked(K, "Chọn vai")
            tap(btn(K, "Bắt đầu"))
            line1 = say(K)
            check("Bắt đầu: tiêu điểm tới tên bước, cảnh đang làm", K.evaluate("document.activeElement.innerText") == "Lấy chổi ra" and scene(K) == ("viec_nha", "0", "working"), line1)
            check("Đang làm: không chọn giờ, không đĩa thời gian", K.get_by_test_id("time-disc").count() == 0)
            docked(K, "Làm bước 1"); shot(K, "p04-lam")
            K.set_viewport_size(DESK); K.wait_for_timeout(500); shot(K, "d04-lam")
            sc, dk = K.locator("[data-table-scene]").bounding_box(), K.locator("[data-dock]").bounding_box()
            check("Máy tính: cảnh bên trái, nút bên phải", sc["x"] + sc["width"] <= dk["x"] and sc["height"] >= 440, f"{sc} {dk}")
            K.set_viewport_size(PHONE)
            stuck = btn(K, "Tớ bí rồi")
            tap(stuck, 300)
            sheet = K.get_by_role("group", name="Tớ bí rồi")
            names = [x.strip() for x in sheet.locator("button, a").all_inner_texts()]
            check("Bí: tối đa bốn lối, có gợi ý riêng, không Hỏi bài ở việc nhà", names == ["Gợi ý", "Chỉ làm 2 phút thôi", "Nhờ ba mẹ"], str(names))
            shot(K, "p05-bi"); docked(K, "Đang bí")
            K.keyboard.press("Escape"); K.wait_for_timeout(200)
            check("Esc đóng tấm, tiêu điểm về nút", sheet.count() == 0 and K.evaluate("document.activeElement.innerText.trim()") == "Tớ bí rồi")
            tap(stuck, 300); tap(sheet.get_by_role("button", name="Gợi ý"))
            # Chế độ api chưa gửi ask_hint lên máy chủ (lib/store.tsx): chỉ kiểm câu hiện ra.
            check("Gợi ý hiện ngay trong câu của Lạc", say(K) == "Chổi hay dựng sau cửa bếp.", say(K))
            tap(stuck, 300); tap(sheet.get_by_role("button", name="Nhờ ba mẹ, báo cho ba mẹ"), 1500)
            check("Nhờ ba mẹ: máy chủ ghi cần giúp, bé thấy 'Đang cần giúp'", get(room)["needs_help"] and "Đang cần giúp" in K.inner_text("main"))
            tap(btn(K, "Hết cần giúp"), 1500)
            check("Hết cần giúp: gỡ cờ, việc vẫn đang làm", not get(room)["needs_help"] and get(room)["status"] == "in_progress")
            tap(btn(K, "Xong"), 1300)
            line2 = say(K)
            check("Xong một bước: cảnh đổi, lời Lạc đổi câu, tiêu điểm tới bước mới", scene(K) == ("viec_nha", "1", "working") and line2 != line1 and K.evaluate("document.activeElement.innerText") == "Quét phòng khách", f"{line1} | {line2}")
            tap(stuck, 300)
            check("Gợi ý chung chung thì không hiện lối gợi ý", sheet.get_by_role("button", name="Gợi ý").count() == 0)
            tap(stuck, 300)
            tap(btn(K, "Quay lại bước trước"), 1300)
            check("Quay lại bước trước", scene(K)[1] == "0" and K.evaluate("document.activeElement.innerText") == "Lấy chổi ra")
            tap(btn(K, "Xong"), 1100)
            tap(btn(K, "Nghỉ"), 1300)
            check("Nghỉ: máy chủ ghi tạm dừng, cảnh nghỉ, tiêu điểm ở Làm tiếp", get(room)["paused"] and scene(K)[2] == "paused" and K.evaluate("document.activeElement.innerText.trim()") == "Làm tiếp")
            docked(K, "Đang nghỉ"); shot(K, "p06-nghi")
            tap(btn(K, "Làm tiếp"), 1300)
            tap(btn(K, "Xong"), 1100); tap(btn(K, "Xong"), 1300)
            check("Hết bước: hỏi 'Việc này thế nào?', ba mặt, tiêu điểm tới câu", say(K) == "Việc này thế nào?" and K.locator("button[data-face]").count() == 3 and scene(K)[2] == "finished" and K.evaluate("document.activeElement.innerText") == "Việc này thế nào?")
            check("Hết bước chưa phải xong: máy chủ vẫn đang làm", get(room)["status"] == "in_progress")
            before = len(sent)
            tap(K.locator("button[data-face=kho]"), 600)
            check("Chọn mặt: Lạc đáp theo lựa chọn, không gửi gì", say(K).startswith("Khó") and len(sent) == before, say(K))
            docked(K, "Kết"); shot(K, "p07-ket")
            tap(btn(K, "Báo ba mẹ"), 1600)
            check("Báo ba mẹ: child_reported_done, một câu, Đặt vào phòng và Việc khác", get(room)["status"] == "child_reported_done" and say(K) == "Ba mẹ sẽ xem nhé."
                  and K.get_by_role("link", name="Đặt vào phòng tớ").get_attribute("href") == f"/tien-bo?dat=viec:{room}" and K.get_by_role("link", name="Việc khác").count() == 1)
            check("Đã báo: còn nút thả tim, xóa vết kiểu làm", K.locator(f"[data-heart='{room}']").count() == 1 and session(K, room) is None)
            docked(K, "Đã báo"); shot(K, "p08-da-bao")

            # ---------- học: vòng 10 phút, tải lại, hết giờ, lắc người ----------
            go(K, f"/viec-hom-nay/{math}")
            check("Học: ba lựa chọn giờ", [x.strip() for x in K.locator("button[data-mode]").all_inner_texts()] == ["10 phút", "15 phút", "Không hẹn giờ"])
            shot(K, "p09-chon-gio")
            tap(K.locator("button[data-mode=t10]"), 300); tap(btn(K, "Bắt đầu"), 1500)
            disc = K.get_by_test_id("time-disc")
            s = session(K, math)
            check("Vòng thời gian trên cảnh, chỉ lưu mã và mốc giờ", disc.count() == 1 and float(disc.get_attribute("data-left")) > 0.98 and set(s) == {"mode", "ring", "ran", "since"} and s["mode"] == "t10", str(s))
            check("Không có số giây trên màn", not re.search(r"\d+:\d\d|\d+ giây", K.inner_text("main")))
            age_session(K, math, 4); go(K, f"/viec-hom-nay/{math}", 1300)
            v = float(disc.get_attribute("data-left"))
            check("Tải lại giữa giờ: vòng còn khoảng 60%", 0.55 < v < 0.62, str(v))
            shot(K, "p10-vong")
            tap(btn(K, "Nghỉ"), 1300)
            held = session(K, math)
            check("Nghỉ thì đồng hồ dừng", held["since"] is None and held["ran"] > 230000, str(held))
            K.wait_for_timeout(1500); tap(btn(K, "Làm tiếp"), 1300)
            check("Làm tiếp: chạy lại từ chỗ cũ", abs(session(K, math)["ran"] - held["ran"]) < 5 and session(K, math)["since"] is not None)
            age_session(K, math, 7); go(K, f"/viec-hom-nay/{math}", 1500)
            check("Hết giờ: mời nghỉ, không tự đánh dấu", say(K) == "Nghỉ một chút không?" and btn(K, "Lắc người").count() == 1 and btn(K, "Làm tiếp").count() == 1
                  and get(math)["status"] == "in_progress" and not any(x["done"] for x in get(math)["steps"]))
            docked(K, "Hết giờ"); shot(K, "p11-het-gio")
            tap(btn(K, "Lắc người"), 1000)
            check("Lắc người dùng công cụ có sẵn", K.locator("[data-tool=lac-nguoi]").count() == 1)
            shot(K, "p12-lac-nguoi")
            tap(btn(K, "Thôi"), 1000)
            check("Xong lắc: trở lại bước đang làm, hết vòng", K.get_by_role("heading", name="Đọc bảng một lượt").count() == 1 and disc.count() == 0 and session(K, math)["ring"] == 0)
            tap(btn(K, "Tớ bí rồi"), 300)
            names = [x.strip() for x in K.get_by_role("group", name="Tớ bí rồi").locator("button, a").all_inner_texts()]
            check("Việc học: đủ bốn lối", names == ["Gợi ý", "Chỉ làm 2 phút thôi", "Hỏi bài", "Nhờ ba mẹ"], str(names))
            shot(K, "p13-bi-hoc")
            tap(btn(K, "Chỉ làm 2 phút thôi"), 1200)
            check("2 phút: đặt vòng 2 phút", disc.count() == 1 and session(K, math)["ring"] == 2)
            age_session(K, math, 3); go(K, f"/viec-hom-nay/{math}", 1500)
            check("Hết 2 phút: cũng mời nghỉ", say(K) == "Nghỉ một chút không?")
            tap(btn(K, "Làm tiếp"), 800)
            check("Làm tiếp: hết vòng, làm như thường", disc.count() == 0 and btn(K, "Xong").count() == 1)

            # ---------- vận động: đếm cùng ----------
            go(K, f"/viec-hom-nay/{jump}")
            tap(K.locator("button[data-mode=c10]"), 300); tap(btn(K, "Bắt đầu"), 1300)
            beat = K.get_by_test_id("counter").locator("output")
            K.wait_for_timeout(1500)
            check("Đếm: chưa bấm thì chưa đếm", beat.inner_text() == "0")
            tap(btn(K, "Đếm cùng Lạc"), 3000)
            tap(btn(K, "Dừng đếm"), 100); at = beat.inner_text(); K.wait_for_timeout(1500)
            check("Đếm theo nhịp và dừng được", int(at) >= 2 and beat.inner_text() == at, at)
            shot(K, "p14-dem"); docked(K, "Đếm")
            tap(btn(K, "Đếm tiếp"), 12000)
            check("Đếm tới 10 thì ngừng, không tự xong bước", beat.inner_text() == "10" and btn(K, "Đếm lại").count() == 1 and not any(x["done"] for x in get(jump)["steps"]))

            # ---------- soạn cặp: Thuyền trưởng, bằng bàn phím ----------
            go(K, f"/viec-hom-nay/{bag}")
            K.locator("button[data-mode=thuyen_truong]").focus(); K.keyboard.press("Space")
            btn(K, "Bắt đầu").focus(); K.keyboard.press("Enter"); K.wait_for_timeout(1300)
            check("Bàn phím: chọn vai, bắt đầu, tiêu điểm tới bước", K.evaluate("document.activeElement.innerText") == "Xem thời khóa biểu" and scene(K)[0] == "cap")
            shot(K, "p15-cap")
            for _ in range(3):
                btn(K, "Xong").focus(); K.keyboard.press("Enter"); K.wait_for_timeout(1100)
            K.locator("button[data-face=de]").focus(); K.keyboard.press("Enter"); K.wait_for_timeout(200)
            btn(K, "Báo ba mẹ").focus(); K.keyboard.press("Enter"); K.wait_for_timeout(1600)
            check("Bàn phím: đi trọn việc", get(bag)["status"] == "child_reported_done" and say(K) == "Ba mẹ sẽ xem nhé.")

            # ---------- đọc, không có bước: làm rồi tới kết ----------
            go(K, f"/viec-hom-nay/{read}")
            tap(btn(K, "Bắt đầu"), 1300)
            check("Không bước: một màn làm, có bí và nghỉ, chưa có Báo ba mẹ", btn(K, "Xong").count() == 1 and btn(K, "Tớ bí rồi").count() == 1 and btn(K, "Nghỉ").count() == 1 and btn(K, "Báo ba mẹ").count() == 0)
            tap(btn(K, "Xong"), 500)
            check("Tới màn kết, máy chủ vẫn đang làm", say(K) == "Việc này thế nào?" and get(read)["status"] == "in_progress")
            tap(btn(K, "Chưa xong"), 500)
            check("Chưa xong: quay lại làm", btn(K, "Xong").count() == 1)
            tap(btn(K, "Xong"), 500)

            # ---------- mất mạng ----------
            K.route("**/api/tasks/**", lambda r: r.abort() if r.request.method != "GET" else r.continue_())
            tap(btn(K, "Báo ba mẹ"), 1500)
            check("Mất mạng: báo lỗi, có Thử lại, không hiện đã báo", K.get_by_role("alert").count() >= 1 and btn(K, "Thử lại").count() == 1 and say(K) != "Ba mẹ sẽ xem nhé.")
            K.unroute("**/api/tasks/**")
            tap(btn(K, "Thử lại"), 1600)
            check("Thử lại thì báo được", get(read)["status"] == "child_reported_done")

            # ---------- 360px, chữ 200%, giảm chuyển động ----------
            last = give("Gấp quần áo", "viec_nha", [{"label": "Lấy quần áo khô xuống", "hint": "Gỡ từng chiếc nhé."}, "Gấp áo trước"])
            K.emulate_media(reduced_motion="reduce")
            for w, h in ((360, 640), (390, 844), (820, 1180)):
                K.set_viewport_size({"width": w, "height": h})
                go(K, f"/viec-hom-nay/{last}", 900)
                tag = f"{w}x{h}"
                state = get(last)["status"]
                if state == "assigned":
                    check(f"{tag} chọn: không tràn ngang, nút >= 48", overflow(K) <= 1 and not small(K), f"{overflow(K)} {small(K)}")
                    docked(K, f"{tag} chọn"); shot(K, f"w{w}-chon")
                    tap(btn(K, "Bắt đầu"), 1200)
                check(f"{tag} làm: không tràn ngang, nút >= 48", overflow(K) <= 1 and not small(K), f"{overflow(K)} {small(K)}")
                if w < 800: docked(K, f"{tag} làm")
                shot(K, f"w{w}-lam")
                tap(btn(K, "Tớ bí rồi"), 300)
                check(f"{tag} bí: không tràn ngang, nút >= 48", overflow(K) <= 1 and not small(K), f"{overflow(K)} {small(K)}")
                if w < 800: docked(K, f"{tag} bí")
                shot(K, f"w{w}-bi")
            K.set_viewport_size({"width": 360, "height": 640})
            for path in ("/viec-hom-nay", f"/viec-hom-nay/{last}", f"/viec-hom-nay/{room}"):
                go(K, path, 700)
                K.evaluate("document.documentElement.style.fontSize = '200%'"); K.wait_for_timeout(500)
                check(f"360px chữ 200% {path}: không tràn ngang", overflow(K) <= 1, str(overflow(K)))
                shot(K, "z200-" + ("viec" if path.endswith("nay") else "lam" if path.endswith(last) else "da-bao"))
            go(K, f"/viec-hom-nay/{last}", 700)
            K.evaluate("document.documentElement.style.fontSize = '200%'"); K.wait_for_timeout(500)
            g = bottom_gap(K)
            check("360px chữ 200% đang làm: nút chính vẫn bấm tới được", btn(K, "Xong").is_visible(), str(g))
            check("Không lỗi trang", not errors, "; ".join(errors[:3]))
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh ở {OUT}")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
