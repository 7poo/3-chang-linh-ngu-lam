"""
docs/38: màn Lạc duy nhất. Trình duyệt thật, máy chủ thật (nhà, quyền, việc, ảnh, bài giảng), CSDL tạm, dữ liệu GIẢ.
Riêng trò chuyện /api/lac/chat và máy giọng là máy chủ GIẢ (chặn ở trình duyệt), KHÔNG gọi mô hình. Chạy từ web/:
  LAC_DIST_DIR=.next-man python e2e/lac_mot_man.e2e.py        (cổng 3851; LAC_E2E_BASE để dùng máy chủ đang chạy)
"""
import base64, json, os, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import _kh as kh
from _wordcount import count_words
check, api, go = kh.check, kh.api, kh.go
PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==")
QUESTION = "Lan có 12 cái kẹo, cho Nam 5 cái. Hỏi Lan còn mấy cái kẹo?"
DRAW = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="90" r="55" fill="#ffd166" stroke="#22304f" stroke-width="3"/>'
        '<circle cx="80" cy="80" r="8" fill="#22304f"/><circle cx="120" cy="80" r="8" fill="#22304f"/><path d="M72 110 Q100 135 128 110" fill="none" stroke="#22304f" stroke-width="5"/>'
        '<rect x="40" y="160" width="120" height="14" rx="7" fill="#9fdcff"/></svg>')
REPLIES = {
    "mưa": [{"t": "say", "text": "Nước ở biển và sông gặp nắng thì bay lên."}, {"t": "say", "text": "Lên cao gặp lạnh, hơi nước tụ thành mây rồi rơi xuống."},
            {"t": "draw", "svg": DRAW, "alt": "Mặt trời cười"}, {"t": "chips", "items": ["Sao mây trắng?", "Đố tớ đi", "Vẽ cầu vồng"]}],
    "kẹo": [{"t": "say", "text": "Cho đi thì bớt, nên mình làm phép trừ."}, {"t": "answer", "text": "7 cái kẹo"}, {"t": "lesson", "id": "LESSON", "title": "Bài trừ"}],
    "ban đêm": [{"t": "make", "idea": "cho ban đêm"}],
    "trò": [{"t": "say", "text": "Làm luôn nè."}, {"t": "make", "idea": "Trò mèo hứng cá"}],
    "nhờ dựng": [{"t": "make", "idea": "trò đi theo người lạ"}],
    "bị đau": [{"t": "say", "text": "Chuyện này quan trọng đó. Con kể ngay với một người lớn con tin nhé. Con cũng có thể gọi 111."}, {"t": "adult"}],
    "buồn": [{"t": "say", "text": "Ôi, chuyện đó làm con buồn lắm đúng không?"}, {"t": "adult"}],
    "tắt": [{"t": "off", "reason": "consent", "text": "Mình chưa được bật trò chuyện. Mình chơi trò mẫu nhé."}],
}
SENT, GAMES = [], []
# Bộ nhận dạng giả: mỗi lần nghe lấy câu kế tiếp trong window.__heard; hết thì im lặng.
FAKE_MIC = """
window.__heard = []; window.__listens = 0;
class R { start() { window.__listens++; this.t = setTimeout(() => { const s = window.__heard.shift();
      if (window.__deny) this.onerror && this.onerror({ error: 'not-allowed' });
      else if (s) this.onresult && this.onresult({ results: [Object.assign([{ transcript: s }], { isFinal: true })] });
      else this.onerror && this.onerror({ error: 'no-speech' }); this.onend && this.onend(); }, window.__wait || 700); }
  stop() { clearTimeout(this.t); this.onend && this.onend(); } abort() { clearTimeout(this.t); } }
R.available = async () => window.__noear ? 'unavailable' : 'available';
window.__tracks = [];
const gum = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
navigator.mediaDevices.getUserMedia = async (c) => { const m = await gum(c); window.__tracks.push(...m.getTracks()); return m; }; window.SpeechRecognition = R; window.webkitSpeechRecognition = R;
"""


def wav(ms):
    n = 8000 * ms // 1000
    head = b"RIFF" + (36 + n).to_bytes(4, "little") + b"WAVEfmt " + (16).to_bytes(4, "little") + (1).to_bytes(2, "little") + (1).to_bytes(2, "little")
    return head + (8000).to_bytes(4, "little") + (8000).to_bytes(4, "little") + (1).to_bytes(2, "little") + (8).to_bytes(2, "little") + b"data" + n.to_bytes(4, "little") + b"\x80" * n


def fake_chat(route):
    body = json.loads(route.request.post_data)
    SENT.append(body)
    events = next((v for k, v in REPLIES.items() if k in body["text"].lower()), [{"t": "say", "text": "Ừ, mình nghe đây."}])
    if any(e.get("id") == "LESSON" for e in events):  # bài thật từ máy chủ thật, bộ giải không cần AI
        lesson = route.request.frame.page.context.request.post(kh.BASE + "/api/tutor", data={"text": QUESTION}).json()["lesson"]
        events = [dict(e, id=lesson["id"]) if e.get("id") == "LESSON" else e for e in events]
    route.fulfill(status=200, content_type="application/x-ndjson", body="".join(json.dumps(e, ensure_ascii=False) + "\n" for e in events + [{"t": "done"}]))


SPEC = {"v": 1, "title": "Mèo Hứng Cá", "kind": "hung", "hero": {"name": "Mèo", "look": "mèo cam"},
        "things": [{"id": "a", "name": "cá", "look": "cá xanh", "good": True, "points": 1, "size": 1, "rate": 0.8},
                   {"id": "b", "name": "đá", "look": "cục đá", "good": False, "points": 0, "size": 1, "rate": 0.4}],
        "twists": [], "brain": {"t": "tinh", "op": "nhan", "table": 7, "max": 70}, "level": 2, "sky": "#bfe6ff", "ground": "#9fd996", "speed": 2, "lives": 5, "seconds": 45,
        "win": "Mèo no rồi!", "lose": "Mèo đói quá!", "hello": "Hứng cá nào!", "more": ["Cá to hơn", "Thêm trùm", "Ban đêm"]}


def fake_game(route):
    body = json.loads(route.request.post_data)
    GAMES.append(body)
    if "người lạ" in body["idea"]:  # máy chủ báo chuyện cần người lớn (cả khi AI gắn cờ)
        return route.fulfill(json={"off": "adult", "text": "Chuyện này con nói với ba mẹ hoặc thầy cô ngay nhé."})
    route.fulfill(json={"spec": dict(SPEC, title="Mèo Đêm") if body.get("from") else SPEC})


def fake_voice(route):
    if route.request.method == "GET": route.fulfill(json={"tts": True, "stt": False})
    else: route.fulfill(status=200, content_type="audio/wav", body=wav(1500))


def view(p, name):
    p.screenshot(path=os.path.join(kh.OUT, name + ".png"))


def small(p, sel="[data-testid=lac-home] button, [data-testid=lac-home] a, dialog[open] button, dialog[open] a"):
    return p.evaluate("""sel => [...document.querySelectorAll(sel)].filter(e => e.checkVisibility())
      .map(e => [e.ariaLabel || e.innerText || e.tagName, e.getBoundingClientRect()]).filter(([, r]) => r.height < 43.5 || r.width < 43.5)
      .map(([t, r]) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`)""", sel)


def start_server():
    if os.environ.get("LAC_E2E_BASE"): return None
    env = dict(os.environ, LAC_DB=os.path.join(tempfile.mkdtemp(prefix="lac-db-"), "e2e.sqlite"), LAC_SESSION_SECRET=secrets.token_hex(32),
               LAC_MEDIA_DIR=tempfile.mkdtemp(prefix="lac-media-"), LAC_AI_MODE="mock")
    env.pop("NODE_ENV", None)
    env.setdefault("LAC_DIST_DIR", ".next-man")
    p = subprocess.Popen(f"npx next dev -p {kh.PORT}", shell=True, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(90):
        try: urllib.request.urlopen(kh.BASE + "/api/health", timeout=5); return p
        except Exception: time.sleep(1)
    kh.stop_server(p); raise SystemExit("Máy chủ không lên")


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            args = ["--autoplay-policy=no-user-gesture-required", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"]
            b = pw.chromium.launch(executable_path=exe, args=args) if exe else pw.chromium.launch(args=args)
            size = {"width": 390, "height": 844}
            pc, kc = kh.family(b, size, ("guidance", "photo", "companion"), has_touch=True)
            kid = api(pc, "GET", "/api/family/children")[1]
            kid = (kid.get("children") or kid)[0]["id"]
            from datetime import date
            for title in ("Gấp quần áo", "Tưới cây"):
                st = api(pc, "POST", "/api/tasks", {"child_id": kid, "title": title, "kind": "hoc", "due_date": date.today().isoformat(), "assign": True, "steps": ["Bước một", "Bước hai"]}, kh.key())[0]
                check(f"Mẹ giao việc {title}", st in (200, 201), str(st))
            kc.grant_permissions(["microphone"], origin=kh.BASE)
            kc.add_init_script(FAKE_MIC)
            K = kc.new_page(); K.set_default_timeout(60000); K.set_default_navigation_timeout(120000)
            K.route("**/api/lac/chat", fake_chat)
            K.route("**/api/tutor/voice", fake_voice)
            K.route("**/api/lac/game", fake_game)
            K.route("**/api/lac/sprite", lambda r: r.fulfill(json={"svg": DRAW}))
            errors = []; K.on("pageerror", lambda e: errors.append(str(e)))

            # ---- mở app ----
            go(K, "/", 2500)
            box = K.get_by_label("Nói với Lạc", exact=True)
            K.get_by_test_id("mom-tasks").wait_for()
            words = count_words(K)
            check("Màn mở đầu tối đa 60 từ", words["total"] <= 60, f"{words['total']}: {words['text']}")
            hints = K.get_by_role("group", name="Gợi ý").get_by_role("button")
            check("Ba gợi ý", hints.count() == 3, " | ".join(hints.all_inner_texts()))
            tabs = K.get_by_role("navigation").get_by_role("link")
            check("Bốn mục của con", tabs.all_inner_texts() == ["Lạc", "Hôm nay", "Trò của con", "Lớn lên"], str(tabs.all_inner_texts()))
            check("Bốn mục đủ lớn để chạm", not small(K, "nav a"), str(small(K, "nav a")))
            check("Ô nhập nằm trong màn", box.bounding_box()["y"] + box.bounding_box()["height"] <= 844)
            check("Không chỗ bấm dưới 44px", not small(K), str(small(K)))
            check("Không tràn ngang", kh.overflow(K) <= 0)
            view(K, "m-01-mo")

            K.get_by_role("button", name="Lạc là AI").click()
            check("Nhãn AI mở 3 dòng giải thích", K.locator("#lac-la-ai p").count() == 3)
            K.get_by_role("button", name="Lạc là AI").click()

            # ---- việc mẹ giao: nhiều việc gộp một thẻ ----
            fold = K.get_by_role("button", name="Mẹ giao: 2 việc")
            fold.click()
            K.get_by_role("button", name="Cùng làm: Tưới cây").click()
            K.get_by_role("button", name="Con tự làm").click()
            K.get_by_role("button", name="Đóng", exact=True).last.click()
            K.get_by_text("Đã báo mẹ").wait_for()
            mine = {t["title"]: t for t in api(pc, "GET", f"/api/tasks?child_id={kid}&date={date.today().isoformat()}")[1]["tasks"]}
            check("Báo cả việc, không đánh dấu hộ bước nào", not any(s["done"] for s in mine["Tưới cây"]["steps"]), str(mine["Tưới cây"]["steps"]))
            check("Máy chủ ghi 'con báo đã làm', không tự xác nhận", mine["Tưới cây"]["status"] == "child_reported_done" and mine["Gấp quần áo"]["status"] == "assigned", str({k: v["status"] for k, v in mine.items()}))
            check("Còn một việc thì hiện thẳng tên việc", "Gấp quần áo" in K.get_by_test_id("mom-tasks").inner_text())
            K.get_by_role("button", name="Chưa xong").click()
            K.wait_for_timeout(1200)
            mine = {t["title"]: t for t in api(pc, "GET", f"/api/tasks?child_id={kid}&date={date.today().isoformat()}")[1]["tasks"]}
            check("Bấm nhầm thì rút lại được", mine["Tưới cây"]["status"] == "in_progress" and not any(s["done"] for s in mine["Tưới cây"]["steps"]), mine["Tưới cây"]["status"])

            # ---- hỏi tự gõ: gõ + gửi ----
            box.fill("Vì sao trời mưa?"); view(K, "m-02-go")
            K.get_by_role("button", name="Gửi", exact=True).click()
            K.get_by_test_id("drawing").wait_for()
            turn = K.get_by_test_id("lac-turn").last
            check("Hiện đủ hai câu và hình", "bay lên" in turn.inner_text() and "tụ thành mây" in turn.inner_text() and turn.locator("svg circle").count() == 3)
            check("Gửi đúng hợp đồng", SENT[-1] == {"text": "Vì sao trời mưa?", "history": []}, str(SENT[-1]))
            K.get_by_role("button", name="Lạc đang đọc. Chạm để dừng").click()
            check("Chạm Lạc là dừng đọc", K.get_by_role("button", name="Lạc đang đọc. Chạm để dừng").count() == 0)
            K.wait_for_timeout(2600)
            view(K, "m-03-hinh")
            chips = K.get_by_role("group", name="Con chạm cũng được").get_by_role("button")
            check("Ba nút trên ô nhập, có nút dựng trò từ bài", chips.count() == 3 and chips.last.inner_text() == "Làm trò chơi từ bài này", " | ".join(chips.all_inner_texts()))
            rows = {round(chips.nth(i).bounding_box()["y"]) for i in range(chips.count())}
            check("Ba nút gọn trong hai hàng", len(rows) <= 2, str(rows))
            pill = K.get_by_test_id("mom-tasks").get_by_role("button", name="Mẹ giao: 2 việc")
            check("Đang trò chuyện: việc mẹ giao thu thành nút nhỏ ở hàng trên", pill.bounding_box()["width"] <= 48 and pill.bounding_box()["y"] < 70, str(pill.bounding_box()))
            pill.click()
            check("Chạm nút nhỏ thấy hai việc", K.get_by_role("button", name="Cùng làm: Gấp quần áo").is_visible())
            view(K, "m-03b-viec")
            pill.click()
            chips.last.click()
            K.wait_for_function("() => document.querySelector('[data-testid=workshop]')?.dataset.phase === 'play'", timeout=30000)
            check("Đang chơi thì không thấy bốn mục", K.evaluate("() => [...document.querySelectorAll('nav a')].every(a => { const r = a.getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !e || !e.closest('nav'); })"))
            check("Xưởng nhận chủ đề vừa hỏi", GAMES[-1].get("topic") == "Vì sao trời mưa?", str(GAMES[-1]))
            K.keyboard.press("Escape"); K.wait_for_timeout(2500)
            K.reload(); K.get_by_test_id("lac-turn").first.wait_for()
            check("Tải lại trang vẫn còn cuộc nói", "bay lên" in K.locator("main").inner_text() and K.get_by_test_id("game-card").count() == 1)

            box.fill(QUESTION); box.press("Enter")
            answer = K.get_by_test_id("answer")
            answer.wait_for()
            check("Đáp số được che", "7 cái kẹo" not in K.locator("main").inner_text())
            check("Lịch sử gửi lại lời hai bên", [t["who"] for t in SENT[-1]["history"]][:2] == ["con", "lac"], str(SENT[-1]["history"])[:200])
            answer.click(); K.wait_for_timeout(900)
            check("Chạm là lật ra đáp số", "7 cái kẹo" in answer.inner_text())
            view(K, "m-04-dap-so")
            K.get_by_role("button", name="Xem Lạc vẽ từng bước").click()
            dlg = K.locator("dialog[open]")
            dlg.get_by_role("button", name="Khoan").wait_for()
            K.wait_for_timeout(1500)
            check("Mở bảng vẽ: không hỏi lại đề, vào bước 1 ngay", dlg.get_by_role("button", name="Đúng rồi").count() == 0 and "Đề cho" not in dlg.inner_text() and dlg.locator("[data-step]").count() >= 1, dlg.inner_text()[:200])
            view(K, "m-05-giang")
            covered = K.evaluate("() => [...document.querySelectorAll('nav a')].every(a => { const r = a.getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !e || !e.closest('nav'); })")
            check("Đang học bài thì không thấy bốn mục", covered)
            dlg.get_by_role("button", name="Khoan").click()
            n_steps = dlg.locator("[data-step]").count(); K.wait_for_timeout(8000)
            check("Khoan thì đứng yên", dlg.locator("[data-step]").count() == n_steps and dlg.get_by_test_id("end").count() == 0)
            dlg.get_by_role("button", name="Xem tiếp").click()
            dlg.get_by_test_id("end").wait_for(timeout=90000)
            check("Để yên thì bài tự chạy tới hết", True)
            K.wait_for_timeout(1500); view(K, "m-05b-giang-xong")
            dlg.get_by_role("button", name="Về chỗ đang nói").first.click()
            check("Đóng bài giảng thì còn nguyên cuộc nói", K.locator("dialog[open]").count() == 0 and K.get_by_test_id("answer").count() == 1)

            # ---- ảnh bài ----
            n = len(SENT)
            K.locator("input[type=file]").set_input_files({"name": "de.png", "mimeType": "image/png", "buffer": PNG})
            K.wait_for_function("n => document.querySelectorAll('[data-testid=lac-turn]').length > n", arg=2)
            check("Ảnh đi bằng mã ảnh, không phải dữ liệu", len(SENT) == n + 1 and 0 < len(SENT[-1].get("image", "")) < 80, str(SENT[-1])[:200])

            # ---- người lớn ----
            box.fill("tớ buồn"); box.press("Enter")
            K.get_by_test_id("safety").wait_for()
            check("Chuyện buồn thường: rủ nhẹ, không nút đỏ", K.get_by_test_id("safety").inner_text().strip() == "Kể với người lớn")
            K.get_by_test_id("safety").click()
            check("Tìm người lớn mở tại chỗ, có 111", K.locator("dialog[open] a[href='tel:111']").count() == 1)
            view(K, "m-06-nguoi-lon")
            K.keyboard.press("Escape")
            check("Esc đóng, không mất cuộc nói", K.locator("dialog[open]").count() == 0 and K.get_by_test_id("lac-turn").count() == 4)

            box.fill("tớ bị đau"); box.press("Enter")
            K.get_by_text("Gọi 111", exact=True).wait_for()
            check("Câu nguy hiểm: thấy ngay 111", K.get_by_test_id("lac-turn").last.locator("a[href='tel:111']").count() == 1)

            # ---- off ----
            box.fill("tắt"); box.press("Enter")
            K.get_by_role("button", name="Chơi trò mẫu").wait_for()
            K.get_by_role("button", name="Chơi trò mẫu").click()
            check("Mời chơi trò mẫu mở kệ", K.locator("dialog[open]").count() == 1)
            K.wait_for_timeout(800); view(K, "m-07-ke")
            K.keyboard.press("Escape")

            # ---- dựng trò ----
            box.fill("làm trò mèo"); box.press("Enter")
            K.get_by_test_id("workshop").wait_for()
            K.wait_for_function("() => document.querySelector('[data-testid=workshop]')?.dataset.phase === 'play'", timeout=30000)
            K.wait_for_timeout(1500); view(K, "m-08-xuong")
            K.keyboard.press("Escape")
            K.wait_for_timeout(2500)
            check("Đóng xưởng thì có thẻ trò vừa làm trong cuộc nói", K.get_by_test_id("game-card").count() == 2 and "Mèo Hứng Cá" in K.get_by_test_id("game-card").last.inner_text(), " | ".join(K.get_by_test_id("game-card").all_inner_texts()))
            view(K, "m-09-the-tro")
            box.fill("cho ban đêm đi"); box.press("Enter")
            K.wait_for_function("() => document.querySelector('[data-testid=workshop]')?.dataset.phase === 'play'", timeout=30000)
            K.wait_for_timeout(1500); K.keyboard.press("Escape"); K.wait_for_timeout(2500)
            cards = K.get_by_test_id("game-card")
            check("Nói tiếp thì đổi trò đang có, thẻ mới ở cuối", cards.count() == 3 and "Mèo Đêm" in cards.last.inner_text(), " | ".join(cards.all_inner_texts()))
            names = [t.split("\n")[0] for t in cards.all_inner_texts()]
            check("Mỗi thẻ đúng trò của nó: trò bị đổi thì cập nhật, trò khác giữ tên", names == ["Mèo Hứng Cá", "Mèo Đêm", "Mèo Đêm"], str(names))

            # ---- nói chuyện (docs/40): một lần bấm ----
            talk = K.get_by_test_id("talk")
            phase = lambda want: K.wait_for_function("w => document.querySelector('[data-testid=talk]')?.dataset.phase === w", arg=want, timeout=30000)
            live = lambda: K.evaluate("window.__tracks.filter(t => t.readyState === 'live').length")
            K.evaluate("() => { window.__heard = ['Cá có ngủ không?', 'Đố tớ đi', 'Kể tiếp đi']; }")
            n = len(SENT)
            K.get_by_test_id("talk-button").click()
            phase("listening"); view(K, "m-10-nghe")
            phase("speaking"); view(K, "m-10b-noi")
            listens = K.evaluate("window.__listens")
            K.wait_for_timeout(600)
            check("Lạc đang nói thì mic không nghe", K.evaluate("window.__listens") == listens and live() == 0, f"{K.evaluate('window.__listens')} {listens} {live()}")
            phase("resting")
            check("Một lần bấm, ba lượt liền; im lặng hai lần thì nghỉ", [x["text"] for x in SENT[n:]] == ["Cá có ngủ không?", "Đố tớ đi", "Kể tiếp đi"], str([x["text"] for x in SENT[n:]]))
            check("Nghỉ thì nhả micro", live() == 0, str(live()))
            view(K, "m-10c-nghi")
            check("Màn nói có Cần người lớn", talk.get_by_role("button", name="Cần người lớn").is_visible())
            check("Màn nói: không chỗ bấm dưới 44px", not small(K, "dialog[open] button"), str(small(K, "dialog[open] button")))

            K.evaluate("() => { window.__wait = 6000; }")
            talk.get_by_role("button", name="Nói tiếp").click(); phase("listening")
            K.wait_for_function("() => window.__tracks.some(t => t.readyState === 'live')")
            check("Đang nghe thì micro mở thật", live() > 0)
            K.evaluate("() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }")
            phase("resting"); K.wait_for_timeout(400)
            check("Rời tab hay khóa màn: tắt micro, nghỉ", live() == 0, str(live()))
            K.evaluate("() => { delete document.hidden; }")
            talk.get_by_role("button", name="Nói tiếp").click(); phase("listening")
            K.wait_for_function("() => window.__tracks.some(t => t.readyState === 'live')")
            talk.get_by_role("button", name="Đóng màn nói chuyện").click(); K.wait_for_timeout(500)
            check("Đóng màn: tắt micro", K.locator("dialog[open]").count() == 0 and live() == 0, str(live()))
            K.evaluate("() => { window.__wait = 700; }")

            fix = K.get_by_role("button", name="Sửa câu vừa nói")
            check("Câu nói mic hiện chữ nghe được, chỉ câu mới nhất có nút Sửa", fix.count() == 1 and "Kể tiếp đi" in K.locator("[data-mine]").last.inner_text())
            mines, turns = K.locator("[data-mine]").count(), K.get_by_test_id("lac-turn").count()
            fix.click()
            check("Sửa: chữ về ô nhập, bỏ câu trả lời đó", box.input_value() == "Kể tiếp đi" and K.locator("[data-mine]").count() == mines - 1 and K.get_by_test_id("lac-turn").count() == turns - 1, box.input_value())
            box.fill("")

            # Câu nguy hiểm nghe được: không gửi đi đâu, mở Tìm người lớn.
            help_ = K.get_by_role("dialog", name="Tìm người lớn")
            K.evaluate("() => { window.__heard = ['con muốn chết']; }")
            n = len(SENT)
            K.get_by_test_id("talk-button").click(); help_.wait_for()
            check("Nghe thấy câu nguy hiểm: thôi nói, mở Tìm người lớn, không gửi", len(SENT) == n and talk.count() == 0 and live() == 0)
            K.keyboard.press("Escape")
            K.evaluate("() => { window.__heard = ['tớ buồn quá']; }")
            K.get_by_test_id("talk-button").click(); help_.wait_for()
            check("Máy chủ báo cần người lớn lúc đang nói: mở Tìm người lớn", talk.count() == 0)
            K.keyboard.press("Escape")

            # Không nghe được: nút vẫn hiện, bấm vào nói rõ vì sao và mời gõ.
            for flag, words, shot in (("__deny", "chặn micro", "m-10d-chan"), ("__noear", "chưa nghe được", "m-10e-diec")):
                K.evaluate(f"() => {{ window.{flag} = true; }}")
                if flag == "__noear":  # bộ nghe được hỏi một lần lúc mở trang
                    K.add_init_script("window.__noear = true"); K.reload(); K.wait_for_timeout(1500)
                K.get_by_test_id("talk-button").click(); phase("cant")
                check(f"Không nghe được ({words}): nói rõ, chỉ cách cho ba mẹ, mời gõ", words in talk.inner_text() and "Ba mẹ:" in talk.inner_text() and talk.get_by_role("button", name="Gõ cho Lạc").is_visible(), talk.inner_text())
                view(K, shot)
                talk.get_by_role("button", name="Gõ cho Lạc").click(); K.wait_for_timeout(500)
                check("Mời gõ: đóng màn, vào ô nhập", talk.count() == 0 and box.evaluate("e => e === document.activeElement"))
                K.evaluate(f"() => {{ window.{flag} = false; }}")

            # Xưởng: máy chủ trả off "adult" thì mở bảng Tìm người lớn chứ không chỉ hiện chữ.
            box.fill("nhờ dựng"); box.press("Enter")
            help_.wait_for()
            check("Xưởng báo cần người lớn: mở bảng Tìm người lớn có 111", help_.locator("a[href='tel:111']").count() == 1)
            view(K, "m-10f-xuong-nguoi-lon")
            help_.get_by_role("button", name="Quay lại").click()
            K.keyboard.press("Escape"); K.wait_for_timeout(800)

            # ---- một chạm tới câu trả lời ----
            K.evaluate("sessionStorage.clear()")
            go(K, "/", 1500)
            hints = K.get_by_role("group", name="Gợi ý").get_by_role("button")
            hints.nth(1).click()
            K.get_by_test_id("lac-turn").wait_for()
            check("Một chạm gợi ý là được trả lời", K.get_by_test_id("lac-turn").inner_text().strip() != "")
            K.evaluate("sessionStorage.clear()")
            go(K, "/", 1500)
            K.get_by_role("group", name="Gợi ý").get_by_role("button").first.click()
            check("Một chạm gợi ý trò là vào xưởng", K.locator("dialog[open]").count() == 1)

            # ---- hai cỡ màn khác ----
            for w, h, name in ((1280, 800, "rong"), (360, 640, "thap")):
                K.keyboard.press("Escape"); K.evaluate("sessionStorage.clear()")
                K.set_viewport_size({"width": w, "height": h}); go(K, "/", 1800)
                check(f"{name}: không tràn ngang", kh.overflow(K) <= 0)
                check(f"{name}: ô nhập trong màn", box.bounding_box()["y"] + box.bounding_box()["height"] <= h)
                view(K, f"m-11-{name}-mo")
                box.fill("Vì sao trời mưa?"); box.press("Enter"); K.get_by_test_id("drawing").wait_for(); K.wait_for_timeout(2800)
                view(K, f"m-12-{name}-noi")
            check("Đang có cuộc nói được giữ trong thẻ", K.evaluate("Object.keys(sessionStorage).some(k => k.startsWith('lac.talk.'))"))
            K.set_viewport_size(size)
            K.get_by_role("button", name="Trả máy cho ba mẹ", exact=False).click()
            K.wait_for_url("**/phu-huynh/dang-nhap**")
            check("Trả máy thì xóa cuộc nói", not K.evaluate("Object.keys(sessionStorage).some(k => k.startsWith('lac.talk.'))"))
            check("Không có lỗi JavaScript", not errors, str(errors[:3]))
            b.close()
    finally:
        kh.stop_server(srv)
    bad = [r for r in kh.results if not r[1]]
    print(f"\n{len(kh.results) - len(bad)}/{len(kh.results)} đạt. Ảnh: {kh.OUT}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
