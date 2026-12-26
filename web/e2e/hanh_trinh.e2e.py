"""
docs/39, nghiệm thu "Hành trình": con làm thật trên giao diện rồi "Hôm nay" của con và của ba mẹ hiện đủ; "Chỉ kể Lạc nghe" không để lại
dấu vết nào; ba mẹ gửi lời, con thấy; tắt quyền thì xóa; dữ liệu giả 60 ngày đủ sáu nhóm; 360 px không tràn ngang; không lỗi console.
Trình duyệt thật, máy chủ thật, mô hình GIẢ chạy tại máy (không gọi công ty AI nào), CSDL tạm, dữ liệu GIẢ.
Chạy từ web/:  LAC_DIST_DIR=.next-hanhtrinh python e2e/hanh_trinh.e2e.py   (cổng 3441; LAC_E2E_BASE dùng máy chủ có sẵn; LAC_E2E_OUT giữ ảnh)
"""
import json, os, re, secrets, subprocess, sys, tempfile, threading, time, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from datetime import date
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import _kh as kh

kh.PORT = int(os.environ.get("LAC_E2E_PORT", "3441"))
kh.BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{kh.PORT}"
check, api, overflow = kh.check, kh.api, kh.overflow
PHONE = {"width": 360, "height": 760}
QUESTION = "Vì sao trời mưa?"
MATHS = "Lan có 12 cái kẹo, cho Nam 5 cái. Hỏi Lan còn mấy cái kẹo?"
TASK = "Tưới cây giúp mẹ"
TOLD = "Hôm nay bạn rủ con đá cầu"
LOGIN, PIN = "pl" + secrets.token_hex(4), "246810"
DB = os.path.join(tempfile.mkdtemp(prefix="lac-db-"), "e2e.sqlite")
SPEC = {"v": 1, "title": "Ai Lấy Cá", "kind": "tham_tu", "hero": {"name": "Mèo", "look": "mèo cam"},
        "things": [{"id": "a", "name": "cá", "look": "cá xanh", "good": True}, {"id": "b", "name": "đá", "look": "cục đá", "good": False}],
        "twists": [], "brain": {"t": "suy_luan", "suspects": 4}, "level": 2, "sky": "#bfe6ff", "ground": "#9fd996", "speed": 2, "lives": 3, "hello": "Tra án nào!", "more": ["a", "b", "c"]}
# Người chơi máy (như e2e/xuong.e2e.py): chạm thủ phạm rồi bấm Bắt!, chạm vào khung như người.
SOLVE = """()=>{const root=document.querySelector('[data-testid=game]'),cv=root.querySelector('canvas');
const t=setInterval(()=>{if(!root.isConnected)return clearInterval(t);if(root.dataset.state!=='play')return;
const s=root.__xuong(),E=root.__engine,r=cv.getBoundingClientRect(),k=Math.min(r.width/s.w,r.height/s.h),ox=(r.width-s.w*k)/2,oy=r.height-s.h*k;
const ev=(n,x,y)=>cv.dispatchEvent(new PointerEvent(n,{clientX:r.left+ox+x*k,clientY:r.top+oy+y*k,pointerId:1,bubbles:true}));
if(s.next)return;const q=s.picked===s.case.culprit?E.accuseRect(s):E.cardRect(s,s.case.culprit);
ev('pointerdown',q.x+q.w/2,q.y+q.h/2);ev('pointerup',q.x+q.w/2,q.y+q.h/2)},400)}"""
HERO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="55" r="35" fill="#f4a261"/></svg>'
errors = []


class FakeModel(BaseHTTPRequestHandler):
    """Mô hình GIẢ chạy tại máy (kiểu DeepSeek): luôn trả một câu trò chuyện, để lượt hỏi đi đúng đường thật của máy chủ."""
    def do_POST(self):
        self.rfile.read(int(self.headers.get("content-length", 0)))
        events = [{"choices": [{"delta": {"content": "noi\nNước gặp nắng bay lên, gặp lạnh thành mây rồi rơi xuống."}}]},
                  {"choices": [{"delta": {}, "finish_reason": "stop"}]}]
        body = "".join(f"data: {json.dumps(e, ensure_ascii=False)}\n\n" for e in events) + "data: [DONE]\n\n"
        self.send_response(200); self.send_header("content-type", "text/event-stream"); self.end_headers()
        self.wfile.write(body.encode("utf-8"))
    def log_message(self, *args): pass


def start_server():
    if os.environ.get("LAC_E2E_BASE"): return None
    model = ThreadingHTTPServer(("127.0.0.1", 0), FakeModel)
    threading.Thread(target=model.serve_forever, daemon=True).start()
    env = dict(os.environ, LAC_DB=DB, LAC_SESSION_SECRET=secrets.token_hex(32), LAC_MEDIA_DIR=tempfile.mkdtemp(prefix="lac-media-"),
               LAC_AI_MODE="live", LAC_AI_PROVIDER="deepseek", LAC_AI_KEY="khoa-gia", LAC_AI_BASE_URL=f"http://127.0.0.1:{model.server_port}", LAC_AI_MODEL="gia")
    env.pop("NODE_ENV", None)
    env.setdefault("LAC_DIST_DIR", ".next-hanhtrinh")
    seeded = subprocess.run(["node", "scripts/seed-journey.ts", DB], cwd=WEB, env=env, capture_output=True, text=True, encoding="utf-8")
    check("Dựng dữ liệu giả 60 ngày", seeded.returncode == 0, seeded.stderr[-300:])
    p = subprocess.Popen(f"npx next dev -p {kh.PORT}", shell=True, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(90):
        try: urllib.request.urlopen(kh.BASE + "/api/health", timeout=5); return p
        except Exception: time.sleep(1)
    kh.stop_server(p); raise SystemExit("Máy chủ không lên")


def watch(page, who):
    page.set_default_timeout(60000); page.set_default_navigation_timeout(180000)
    page.on("pageerror", lambda e: errors.append(f"{who}: {e}"))
    page.on("console", lambda m: errors.append(f"{who} {page.url}: {m.text[:200]}") if m.type == "error" else None)


def shot(page, name):
    page.wait_for_timeout(600)
    page.screenshot(path=os.path.join(kh.OUT, name + ".png"), full_page=True)


def fits(page, name):
    check(f"{name}: không tràn ngang ở 360 px", overflow(page) <= 0, str(overflow(page)))


def tab(page, name):
    page.get_by_role("navigation").get_by_role("link", name=name, exact=True).click()


def parent_login(page, login, pin):
    page.goto(kh.BASE + "/phu-huynh/dang-nhap")
    page.get_by_label("Tên đăng nhập").fill(login); page.get_by_label("Mã PIN").fill(pin)
    page.get_by_role("button", name="Vào", exact=True).click()
    page.get_by_test_id("parent-today").wait_for(timeout=180000)


def storage(page):
    return page.evaluate("JSON.stringify([Object.entries(localStorage).sort(), Object.entries(sessionStorage).sort()])")


def solve(dlg):
    """Trả lời từng câu của bài như một đứa bé: bấm lựa chọn, hoặc gõ số."""
    end = dlg.get_by_test_id("end")
    tries = ["7", "12", "5", "17", "8", "6"]
    for _ in range(120):
        if end.count(): return True
        start = dlg.get_by_role("button", name="Đúng rồi")
        blank = dlg.locator("input[data-testid=blank]")
        choices = dlg.locator("[role=group] button:not([disabled])[class*=choice]:not([class*=Wrong])")
        if start.count(): start.click()
        elif blank.count() and blank.last.is_enabled() and tries:
            blank.last.fill(tries.pop(0)); blank.last.press("Enter")
        elif choices.count(): choices.first.click()
        dlg.page.wait_for_timeout(1500)
    return False


def fake_lesson_chat(route):
    """Mô hình giả không nhận ra bài toán: riêng lượt này trả thẻ bài THẬT do máy chủ mở bằng bộ giải (không cần AI)."""
    if "kẹo" not in route.request.post_data: return route.continue_()
    lesson = route.request.frame.page.context.request.post(kh.BASE + "/api/tutor", data={"text": MATHS}).json()["lesson"]
    events = [{"t": "say", "text": "Mình cùng vẽ từng bước nhé."}, {"t": "lesson", "id": lesson["id"], "title": lesson["title"]}, {"t": "done"}]
    route.fulfill(status=200, content_type="application/x-ndjson", body="".join(json.dumps(e, ensure_ascii=False) + "\n" for e in events))


def journey_child(pc, kc):
    K = kc.new_page(); watch(K, "con")
    kid = api(pc, "GET", "/api/family/children")[1]["children"][0]["id"]

    # ---- hỏi một câu, làm một bài ----
    K.goto(kh.BASE + "/")
    box = K.get_by_label("Nói với Lạc", exact=True); box.wait_for(timeout=180000)
    check("Con có bốn mục", K.get_by_role("navigation").get_by_role("link").all_inner_texts() == ["Lạc", "Hôm nay", "Trò của con", "Lớn lên"], str(K.get_by_role("navigation").get_by_role("link").all_inner_texts()))
    fits(K, "Lạc")
    box.fill(QUESTION); box.press("Enter")
    K.get_by_test_id("lac-turn").first.wait_for(); K.wait_for_timeout(2500)
    K.route("**/api/lac/chat", fake_lesson_chat)
    box.fill(MATHS); box.press("Enter")
    see = K.get_by_role("button", name="Xem Lạc vẽ từng bước")
    see.last.click()
    dlg = K.locator("dialog[open]"); dlg.wait_for()
    check("Con làm hết một bài", solve(dlg))
    K.keyboard.press("Escape"); K.wait_for_timeout(800)

    # ---- dựng một trò (cất lên kệ qua đúng đường của xưởng) rồi chơi một ván trên giao diện ----
    st, saved = api(kc, "PUT", "/api/lac/games", {"spec": SPEC, "sprites": {"hero": HERO}, "best": 0, "played": False})
    check("Trò con dựng được cất", st == 200, f"{st} {str(saved)[:200]}")
    tab(K, "Trò của con")
    K.get_by_role("button", name="Chơi Ai Lấy Cá").click()
    K.get_by_role("button", name="Chơi!").click()
    K.wait_for_selector("[data-testid=game][data-state=play]")
    K.evaluate(SOLVE)
    K.get_by_test_id("over").wait_for(timeout=120000)
    shot(K, "c-1-het-van")
    K.keyboard.press("Escape"); K.wait_for_timeout(800)
    if K.locator("dialog[open]").count(): K.goto(kh.BASE + "/tro-cua-con"); K.get_by_test_id("game-shelf").wait_for()
    fits(K, "Trò của con")

    # ---- Hôm nay: báo xong một việc ----
    tab(K, "Hôm nay")
    K.get_by_role("button", name=f"Con tự làm: {TASK}").click()
    K.get_by_role("button", name="Đóng", exact=True).last.click()
    K.get_by_test_id("chores").locator("button[aria-expanded]").click()
    K.get_by_role("button", name=f"Chưa xong: {TASK}").wait_for()

    # ---- "Chỉ kể Lạc nghe": không yêu cầu mạng mang theo gì, không lưu gì ----
    K.wait_for_timeout(2500)
    before = storage(K)
    seen = []
    record = lambda r: seen.append((r.method, r.url.replace(kh.BASE, ""), r.post_data or ""))
    kc.on("request", record)
    K.get_by_role("button", name="Buồn", exact=True).click()
    check("Buồn thì có lối thở, vẽ, kể người lớn", all(K.get_by_role("button", name=n).count() for n in ("Thở cùng Lạc", "Vẽ ra", "Kể với người lớn")))
    K.get_by_role("button", name="Chỉ kể Lạc nghe").click()
    K.get_by_role("button", name="Thở cùng Lạc").click()
    K.wait_for_timeout(4000)
    kc.remove_listener("request", record)
    # Trang vẫn tự đọc lại việc và quyền theo chu kỳ: chỉ chấp nhận đọc (GET) không đụng tới hành trình hay sổ.
    bad = [r for r in seen if r[0] != "GET" or re.search(r"journal|journey|mood|buon|chat|tutor", r[1] + r[2], re.I)]
    check("Chỉ kể Lạc nghe: không có yêu cầu nào mang chuyện này đi", not bad, str(bad)[:400])
    check("Chỉ kể Lạc nghe: sessionStorage và localStorage không đổi", storage(K) == before, storage(K)[:300])
    mine = api(kc, "GET", "/api/journal/mine")
    check("Chỉ kể Lạc nghe: sổ của con không có mục nào", "buon" not in json.dumps(mine[1], ensure_ascii=False), str(mine)[:300])
    shot(K, "c-2-chi-ke-lac")

    # ---- "Kể cho ba mẹ" ----
    K.get_by_role("button", name="Vui", exact=True).click()
    K.get_by_role("button", name="Kể cho ba mẹ").click()
    check("Luôn nói ba mẹ sẽ đọc được", "Ba mẹ sẽ đọc được" in K.get_by_test_id("feeling").inner_text())
    K.get_by_label("Kể thêm một câu").fill(TOLD)
    K.get_by_role("button", name="Gửi ba mẹ").click()
    K.get_by_role("list", name="Con đã kể ba mẹ hôm nay").get_by_text(TOLD).wait_for()
    K.wait_for_timeout(1500)
    day = K.get_by_test_id("today").inner_text()
    check("Hôm nay của con có việc, ván, bài", all(w in day for w in (TASK, "Ai Lấy Cá")), day[:600])
    st, d = api(kc, "GET", "/api/lac/journey/day")
    kinds = [a["kind"] for a in d["acts"]]
    check("Máy chủ tự ghi đủ: hỏi, bài, trò, ván, việc, tâm trạng", st == 200 and all(k in kinds for k in ("hoi", "bai", "tro", "van", "viec", "tam_trang")), str(kinds))
    check("Đúng thứ tự thời gian", [a["at"] for a in d["acts"]] == sorted(a["at"] for a in d["acts"]))
    fits(K, "Hôm nay của con"); shot(K, "c-3-hom-nay")

    # ---- xem và xóa mọi điều con đã kể ----
    api(kc, "POST", "/api/journal/mine", {"kind": "mood", "mood": "lo", "text": "Con xóa thử"}, kh.key())
    K.reload(); K.get_by_role("button", name="Xem và xóa điều con đã kể").click()
    every = K.get_by_role("list", name="Mọi điều con đã kể")
    every.get_by_text("Con xóa thử").wait_for()
    shot(K, "c-3b-da-ke")
    every.get_by_role("listitem").filter(has_text="Con xóa thử").get_by_role("button").click()
    every.get_by_text("Con xóa thử").wait_for(state="detached")
    check("Con xóa được điều đã kể, giữ lại điều khác", every.get_by_text(TOLD).count() == 1)
    K.get_by_role("button", name="Đóng", exact=True).click()
    return K, kid


def journey_parent(pc, K):
    P = pc.new_page(); watch(P, "ba mẹ")
    parent_login(P, LOGIN, PIN)
    P.get_by_test_id("today-summary").wait_for()
    P.get_by_test_id("shares").get_by_text(TOLD).wait_for()
    P.get_by_test_id("day-path").wait_for()
    text = P.get_by_test_id("parent-today").inner_text()
    check("Ba mẹ thấy ngay: tóm tắt, việc chờ đồng ý, lời con kể, câu hỏi tối nay, cả ngày", all(w in text for w in ("Chờ ba mẹ", TASK, TOLD, "Tối nay hỏi con", "Ai Lấy Cá")), text[:700])
    check("Ba mẹ không thấy điều con chỉ kể Lạc nghe", "buồn" not in text.lower(), text[:700])
    nav = P.get_by_role("navigation", name="Khu của ba mẹ").get_by_role("link").all_inner_texts()
    check("Ba mẹ có ba mục", nav == ["Hôm nay", "Hành trình", "Gia đình"], str(nav))
    fits(P, "Hôm nay của ba mẹ"); shot(P, "p-1-hom-nay")

    # Chạm trò trong "Cả ngày" là chơi lại, chỉ chơi, không ghi gì lên máy chủ.
    writes = []
    record = lambda r: writes.append(r.method + " " + r.url) if "/api/lac/game" in r.url and r.method != "GET" else None
    P.on("request", record)
    P.get_by_test_id("day-path").locator("li[data-kind=van] button, li[data-kind=tro] button").first.click()
    dlg = P.locator("dialog[open]"); dlg.wait_for(); P.wait_for_timeout(2500)
    check("Ba mẹ mở được trò, không có ghi nào lên máy chủ", dlg.count() == 1 and not writes, str(writes))
    P.keyboard.press("Escape"); P.wait_for_timeout(500)
    if P.locator("dialog[open]").count(): P.reload()
    P.remove_listener("request", record)

    P.get_by_role("button", name=f"Đồng ý: {TASK}").click()
    P.get_by_role("region", name="Chờ ba mẹ").wait_for(state="detached")
    P.get_by_test_id("day-path").locator("li[data-kind=viec]").filter(has_text="Xong").first.wait_for()
    check("Đồng ý xong thì dòng việc trong ngày ghi Xong", True)
    share = P.get_by_test_id("shares")
    share.get_by_role("button", name=re.compile("^Đáp lời")).first.click()
    reply = share.get_by_role("group", name="Gửi lại con một lời").get_by_role("button").first
    words = reply.inner_text()
    reply.click()
    share.get_by_text(f"Đã gửi: {words}").wait_for()

    tab(P, "Hành trình")
    P.get_by_test_id("areas").wait_for()
    text = P.get_by_test_id("trip").inner_text()
    check("Hành trình nói rõ đây không phải đánh giá năng lực", "không phải đánh giá năng lực" in text)
    check("Đủ năm mặt, đúng thứ tự", P.get_by_test_id("areas").locator("li").evaluate_all("l => l.map(e => e.dataset.area)") == ["hoc", "suy_luan", "tu_lap", "cam_xuc", "thich"])
    check("Cùng con tối nay đứng trước năm mặt", 0 <= text.find("Cùng con tối nay") < text.find("Con đang thế nào"), text[:600])
    check("Khu vườn thu gọn sau một nút", P.get_by_test_id("garden").count() == 0)
    P.get_by_role("button", name="Thăm khu vườn của con").click()
    P.get_by_test_id("garden").wait_for()
    check("Mở ra thì có vườn, ghi Từ trước tới nay", "Từ trước tới nay" in P.get_by_test_id("garden").inner_text())
    P.locator("[data-area=cam_xuc] a").click()
    P.get_by_test_id("told").get_by_text(TOLD).wait_for()
    check("Trang cảm xúc không có điều chỉ Lạc nghe", "buồn" not in P.get_by_test_id("area").inner_text().lower())
    fits(P, "Trang một mặt"); shot(P, "p-2b-cam-xuc")
    P.get_by_role("link", name="Về Hành trình").click()
    P.get_by_role("button", name="Ghi điều ba mẹ thấy ở con").click()
    note = P.get_by_role("dialog", name="Ghi điều ba mẹ thấy ở con")
    check("Ghi chú mặc định chỉ ba mẹ, chọn trước khi lưu", note.get_by_role("button", name="Chỉ ba mẹ").get_attribute("aria-pressed") == "true")
    note.get_by_label("Con đã làm gì?").fill("Ghi riêng của ba mẹ")
    note.get_by_role("button", name="Ghi lại").click()
    note.get_by_text("Chỉ ba mẹ đọc.").wait_for()
    check("Con không đọc được ghi chú riêng", "Ghi riêng" not in json.dumps(api(K.context, "GET", "/api/journal/mine")[1], ensure_ascii=False))
    note.get_by_role("button", name="Đóng", exact=True).click()

    # ---- thời khóa biểu: chạm để bật, máy chủ giữ ----
    tab(P, "Gia đình")
    math = P.get_by_test_id("timetable").get_by_role("button", name="Toán", exact=True)
    math.wait_for(); math.click()
    P.wait_for_timeout(1500)
    kid = api(pc, "GET", "/api/family/children")[1]["children"][0]["id"]
    st, t = api(pc, "GET", f"/api/timetable?child={kid}")
    check("Chạm môn là lưu thời khóa biểu", st == 200 and t["days"].get("2") == ["Toán"] and math.get_attribute("aria-pressed") == "true", f"{st} {str(t)[:200]}")
    fits(P, "Gia đình"); shot(P, "p-2c-gia-dinh")
    tab(P, "Hành trình"); P.get_by_test_id("areas").wait_for()
    fits(P, "Hành trình"); shot(P, "p-2-hanh-trinh")

    K.goto(kh.BASE + "/hom-nay")
    K.get_by_test_id("mail").get_by_text(words).wait_for()
    check("Con thấy lời ba mẹ gửi lại", True)
    shot(K, "c-4-thu")

    tab(K, "Lớn lên")
    plant = K.locator("[data-plant]").first
    plant.wait_for()
    plant.click()
    check("Chạm cây thấy các lần đã làm", K.locator("dialog[open] li").count() >= 1)
    K.keyboard.press("Escape")
    fits(K, "Lớn lên"); shot(K, "c-5-vuon")
    return P


def demo_family(b):
    """Nhà giả từ seed: hai bé đều xem được, nhãn dữ liệu mẫu, biểu đồ có nhãn chữ và bảng cho trình đọc màn hình."""
    pc = b.new_context(viewport=PHONE, locale="vi-VN")
    P = pc.new_page(); watch(P, "nhà giả")
    if api(pc, "POST", "/api/auth/login", {"login": "demo-hanhtrinh", "pin": "246810"})[0] >= 300:
        print("BỎ QUA nhà giả của ba mẹ: database của máy chủ có sẵn chưa được gieo"); pc.close(); return
    parent_login(P, "demo-hanhtrinh", "246810")
    kids = P.get_by_role("group", name="Chọn con đang xem").get_by_role("button")
    check("Hai bé, có nhãn Dữ liệu mẫu, không hiện [DEMO]", kids.count() == 2 and P.get_by_text("Dữ liệu mẫu").count() == 1 and "[DEMO]" not in P.inner_text("body"), str(kids.all_inner_texts()))
    tab(P, "Hành trình"); P.get_by_test_id("areas").wait_for()
    fits(P, "Hành trình nhà giả"); shot(P, "g-2-hanh-trinh")
    P.locator("[data-area=suy_luan] a").click()
    area = P.get_by_test_id("area")
    area.locator("svg circle").first.wait_for()
    words = set(area.locator("svg text[class]").all_text_contents())
    check("Mỗi dấu trên biểu đồ có chữ qua hoặc đang thử", bool(words) and words <= {"qua", "đang thử"}, str(words))
    check("Biểu đồ có bảng cho trình đọc màn hình", area.get_by_role("table").count() >= 1)
    P.get_by_role("link", name="Về Hành trình").click(); P.get_by_test_id("areas").wait_for()
    P.locator("[data-area=hoc] a").click()
    area.locator("svg[data-axis=tu_luc]").first.wait_for()
    rows = area.locator("svg[data-axis=tu_luc]").first.locator("text").all_text_contents()
    check("Môn học vẽ theo mức tự lực", all(w in rows for w in ("Đang tập", "Làm đúng", "Tự làm")), str(rows))
    check("Chủ đề mới một lần gộp vào một thẻ", P.get_by_test_id("once").count() == 1)
    fits(P, "Học nhà giả"); shot(P, "g-3b-hoc")
    fits(P, "Suy luận nhà giả"); shot(P, "g-3-suy-luan")
    P.get_by_role("link", name="Về Hành trình").click(); P.get_by_test_id("areas").wait_for()
    kids.nth(1).click()
    P.wait_for_timeout(2500)
    check("Bé mới dùng vẫn đủ năm mặt", P.get_by_test_id("areas").locator("li").count() == 5)
    fits(P, "Hành trình bé mới"); shot(P, "g-4-be-moi")
    pc.close()


def turn_off(b, pc, kid, acc, P):
    st = api(pc, "PATCH", f"/api/consent/{kid}", {"purpose": "growth_journal", "status": "revoked", "policy_version": "p0.1"})[0]
    check("Ba mẹ tắt Ghi lại hành trình", st == 200, str(st))
    P.goto(kh.BASE + "/phu-huynh")
    P.get_by_test_id("example").wait_for(timeout=180000)
    text = P.get_by_test_id("parent-today").inner_text()
    check("Chưa bật thì hiện ví dụ ghi rõ, có nút bật", "Ví dụ" in text and P.get_by_role("button", name="Ghi lại hành trình của con").is_visible())
    check("Tắt rồi thì lời con kể không còn", TOLD not in text)
    fits(P, "Ba mẹ khi tắt"); shot(P, "p-3-tat")
    tab(P, "Hành trình"); P.get_by_test_id("example").wait_for()
    fits(P, "Hành trình khi tắt"); shot(P, "p-4-tat-hanh-trinh")
    # Đổi quyền thì máy con bị đăng xuất (đúng thiết kế): con đăng nhập lại trên một thẻ mới.
    kc = b.new_context(viewport=PHONE, locale="vi-VN")
    check("Con đăng nhập lại sau khi ba mẹ đổi quyền", api(kc, "POST", "/api/auth/child-login", {"login": acc["login"], "pin": acc["pin"]})[0] < 300)
    K = kc.new_page(); watch(K, "con khi tắt")
    for path, mark in (("/hom-nay", "today"), ("/tro-cua-con", "game-shelf"), ("/lon-len", "grow")):
        K.goto(kh.BASE + path); K.get_by_test_id(mark).wait_for(); K.wait_for_timeout(1200); shot(K, "c-6-tat" + path.replace("/", "-"))
        fits(K, f"Con khi tắt {path}")
    check("Sổ tắt: vườn nói rõ chỉ có trong buổi này", "Vườn buổi này thôi, đóng lại là mất" in K.get_by_test_id("grow").inner_text())
    check("Sổ tắt: không cất vườn vào storage", "lac.talk.buoi" not in storage(K) and "lac.next" not in storage(K), storage(K)[:300])
    K.goto(kh.BASE + "/hom-nay"); K.get_by_test_id("feeling").wait_for(); K.wait_for_timeout(1500)
    K.get_by_role("button", name="Vui", exact=True).click()
    check("Tắt sổ thì chỉ còn lối kể Lạc nghe", K.get_by_role("button", name="Kể cho ba mẹ").count() == 0 and K.get_by_role("button", name="Chỉ kể Lạc nghe").count() == 1)
    api(pc, "PATCH", f"/api/consent/{kid}", {"purpose": "growth_journal", "status": "granted", "policy_version": "p0.1"})
    st, d = api(pc, "GET", f"/api/lac/journey/day?child={kid}")
    check("Bật lại thì dữ liệu cũ đã xóa", st == 200 and TOLD not in json.dumps(d, ensure_ascii=False), f"{st} {str(d)[:300]}")


def seeded(b):
    """Nhà giả 60 ngày: đủ sáu nhóm."""
    kc = b.new_context(viewport=PHONE, locale="vi-VN")
    if api(kc, "POST", "/api/auth/child-login", {"login": "demo-hanh", "pin": "1357"})[0] >= 300:
        print("BỎ QUA nhà giả 60 ngày: database của máy chủ có sẵn chưa được gieo"); kc.close(); return
    K = kc.new_page(); watch(K, "giả")
    K.goto(kh.BASE + "/lon-len")
    K.locator("[data-plant]").first.wait_for(timeout=180000); K.wait_for_timeout(1500)
    for bed in ("toan", "suy_luan", "ke_hoach", "quy_luat"):
        check(f"Vườn giả có cây ở {bed}", K.locator(f"[data-bed={bed}] [data-plant]").count() > 0)
    for rack in ("sang_tao", "tu_lap"):
        check(f"Vườn giả có đồ ở {rack}", K.locator(f"[data-rack={rack}] button[aria-label]").count() > 0)
    fits(K, "Vườn 60 ngày"); shot(K, "g-1-vuon")
    kc.close()


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            pc = b.new_context(viewport=PHONE, locale="vi-VN"); kc = b.new_context(viewport=PHONE, locale="vi-VN")
            check("Dựng nhà giả", api(pc, "POST", "/api/auth/register", {"login": LOGIN, "pin": PIN, "familyName": "Nhà Mít"})[0] == 201)
            kid = api(pc, "POST", "/api/family/children", {"nickname": "Mít", "age": 9})[1]["child"]["id"]
            for purpose in ("guidance", "companion", "companion_ai", "tutor_ai", "growth_journal"):
                st = api(pc, "PATCH", f"/api/consent/{kid}", {"purpose": purpose, "status": "granted", "policy_version": "p0.1"})[0]
                check(f"Ba mẹ bật quyền {purpose}", st == 200, str(st))
            st = api(pc, "POST", "/api/tasks", {"child_id": kid, "title": TASK, "kind": "hoc", "category": "viec_nha", "due_date": date.today().isoformat(), "assign": True}, kh.key())[0]
            check("Mẹ giao một việc", st in (200, 201), str(st))
            acc = api(pc, "POST", f"/api/family/children/{kid}/account", {"sessionMinutes": 60})[1]
            api(kc, "POST", "/api/auth/child-login", {"login": acc["login"], "pin": acc["pin"]})

            K, kid = journey_child(pc, kc)
            P = journey_parent(pc, K)
            K.close()  # thu quyền là đăng xuất máy con: tab cũ còn mở sẽ nhận 401 /api/auth/me đúng như thiết kế
            turn_off(b, pc, kid, acc, P)
            seeded(b)
            demo_family(b)
            check("Không có lỗi trang hay lỗi console", not errors, str(errors[:5]))
            b.close()
    finally:
        kh.stop_server(srv)
    bad = [r for r in kh.results if not r[1]]
    print(f"\n{len(kh.results) - len(bad)}/{len(kh.results)} đạt. Ảnh: {kh.OUT}")
    sys.exit(1 if bad else 0)


main()
