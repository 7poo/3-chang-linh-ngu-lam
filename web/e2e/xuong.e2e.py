"""
Xưởng trò chơi trên trình duyệt thật, máy chủ thật, CSDL tạm, dữ liệu GIẢ; chat và dựng trò là máy chủ GIẢ, KHÔNG gọi mô hình.
Kiểm: màn nào của xưởng cũng thoát được bằng ✕; nền phía sau không nhận bàn phím; "Đố lại người nhà" ra đề thật.
Chạy từ web/:  LAC_DIST_DIR=.next-xuonge2e python e2e/xuong.e2e.py   (cổng 3425; LAC_E2E_OUT để giữ ảnh)
"""
import json, os, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import _kh as kh

kh.PORT = 3425
kh.BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{kh.PORT}"
check, api, go = kh.check, kh.api, kh.go
ART = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="70" fill="#f4a261" stroke="#22304f" stroke-width="6"/><circle cx="78" cy="90" r="9" fill="#22304f"/><circle cx="122" cy="90" r="9" fill="#22304f"/></svg>'


def spec(kind, brain, title):
    return {"v": 1, "title": title, "kind": kind, "hero": {"name": "Mèo", "look": "mèo cam"},
            "things": [{"id": "a", "name": "cá", "look": "cá xanh", "good": True}, {"id": "b", "name": "đá", "look": "cục đá", "good": False}],
            "brain": brain, "level": 2, "sky": "#bfe6ff", "ground": "#9fd996", "lives": 3, "speed": 2, "hello": "Chơi nào!", "more": ["a", "b", "c"], "twists": []}


GAMES = {"thám tử": spec("tham_tu", {"t": "suy_luan", "suspects": 4}, "Ai Lấy Cá"),
         "đường": spec("duong", {"t": "duong", "size": 4, "pick": 2}, "Đường Về"),
         "cổng": spec("chay", {"t": "tinh", "op": "nhan", "table": 7, "max": 90}, "Đua Cổng"),
         "mật mã": spec("mat_ma", {"t": "mat_ma"}, "Két Sắt"),
         "cân": spec("can", {"t": "can"}, "Bánh Lạ")}

# Người chơi máy: đọc đáp án trong ván rồi chạm như người (cả ba kiểu đứng yên).
SOLVE = """()=>{const root=document.querySelector('[data-testid=game]'),cv=root.querySelector('canvas');
const nb=(n,c)=>{const x=c%n,y=(c/n)|0,o=[];if(x>0)o.push(c-1);if(x<n-1)o.push(c+1);if(y>0)o.push(c-n);if(y<n-1)o.push(c+n);return o};
const path=b=>{let best=null;const used=new Set([b.start]),p=[b.start];const w=(c,left)=>{if(best&&p.length>=best.length)return;if(c===b.exit){if(b.items.every(i=>used.has(i)))best=[...p];return}if(!left)return;for(const n of nb(b.size,c)){if(b.walls.includes(n)||used.has(n)||(n===b.door&&!used.has(b.key)))continue;used.add(n);p.push(n);w(n,left-1);used.delete(n);p.pop()}};w(b.start,b.budget);return best};
const gates=(g,r,v)=>{if(r===g.rows.length)return v===g.target?[]:null;for(let i=0;i<g.rows[r].length;i++){const q=g.rows[r][i],x=q.op==='+'?v+q.k:q.op==='−'?v-q.k:q.op==='×'?v*q.k:v/q.k,t=gates(g,r+1,x);if(t)return[i,...t]}return null};
let route=null,at=0,wait=0;const t=setInterval(()=>{if(!root.isConnected)return clearInterval(t);if(root.dataset.state!=='play'||wait-->0)return;
const s=root.__xuong(),E=root.__engine,r=cv.getBoundingClientRect(),k=Math.min(r.width/s.w,r.height/s.h),ox=(r.width-s.w*k)/2,oy=r.height-s.h*k;
const ev=(n,x,y)=>cv.dispatchEvent(new PointerEvent(n,{clientX:r.left+ox+x*k,clientY:r.top+oy+y*k,pointerId:1,bubbles:true}));
const mid=q=>{ev('pointerdown',q.x+q.w/2,q.y+q.h/2);ev('pointerup',q.x+q.w/2,q.y+q.h/2)};
if(s.next){route=null;return}
if(s.spec.kind==='tham_tu'){mid(s.picked===s.case.culprit?E.accuseRect(s):E.cardRect(s,s.case.culprit));wait=4}
else if(s.spec.kind==='chay'){if(s.row<s.gates.rows.length)mid(E.gateRect(s,s.row,gates(s.gates,0,s.gates.start)[s.row]));wait=10}
else if(s.spec.kind==='duong'){if(s.running>=0){route=null;return}if(!route){route=path(s.board);at=1;return}
 const c=E.cellCenter(s,route[Math.min(at,route.length-1)]);if(at<route.length){ev(at===1?'pointerdown':'pointermove',c.x,c.y);at++;wait=1}else{ev('pointerup',c.x,c.y);wait=12;route=null}}},60)}"""


def start_server():
    if os.environ.get("LAC_E2E_BASE"): return None
    env = dict(os.environ, LAC_DB=os.path.join(tempfile.mkdtemp(prefix="lac-db-"), "e2e.sqlite"), LAC_SESSION_SECRET=secrets.token_hex(32),
               LAC_MEDIA_DIR=tempfile.mkdtemp(prefix="lac-media-"), LAC_AI_MODE="mock")
    env.pop("NODE_ENV", None)
    env.setdefault("LAC_DIST_DIR", ".next-xuonge2e")
    p = subprocess.Popen(f"npx next dev -p {kh.PORT}", shell=True, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(90):
        try: urllib.request.urlopen(kh.BASE + "/api/health", timeout=5); return p
        except Exception: time.sleep(1)
    kh.stop_server(p); raise SystemExit("Máy chủ không lên")


def fake_chat(route):
    words = json.loads(route.request.post_data)["text"]
    body = "".join(json.dumps(e, ensure_ascii=False) + "\n" for e in [{"t": "make", "idea": words}, {"t": "done"}])
    route.fulfill(status=200, content_type="application/x-ndjson", body=body)


def fake_game(route):
    idea = json.loads(route.request.post_data)["idea"]
    route.fulfill(json={"spec": next(v for k, v in GAMES.items() if k in idea)})


def view(p, name):
    p.screenshot(path=os.path.join(kh.OUT, name + ".png"))


def shop(p):
    return p.get_by_test_id("workshop")


def open_game(K, word):
    box = K.get_by_label("Nói với Lạc", exact=True)
    box.fill("làm trò " + word); box.press("Enter")
    K.wait_for_selector("[data-testid=game][data-state=intro]", timeout=60000)


def start(K):
    K.get_by_role("button", name="Chơi!").click()
    K.wait_for_selector("[data-testid=game][data-state=play]")


def win(K):
    K.evaluate(SOLVE)
    K.wait_for_selector("[data-testid=over]", timeout=90000)


STATE = """()=>{const root=document.querySelector('[data-testid=game]'),s=root.__xuong();return{st:root.dataset.state,busy:s.next||s.wait>0,
secret:s.code&&s.code.secret,cur:s.code&&s.code.cur,n:s.code?s.code.rule.n:s.scale?s.scale.rule.n:0,tilt:s.scale&&s.scale.tilt,
left:s.scale&&s.scale.left,cands:s.scale&&s.scale.poss.flatMap((x,i)=>x.h||x.l?[i]:[])}}"""


def keys_win(K, lose=False):
    """Mật mã và cân chơi hết bằng BÀN PHÍM. `lose`: cố tình đoán sai cho tới thua."""
    end = time.time() + 120
    while time.time() < end:
        s = K.evaluate(STATE)
        if s["st"] in ("win", "lose"): break
        if s["st"] != "play" or s["busy"]: time.sleep(.15); continue
        if s["secret"] is not None:
            want = list(s["secret"])
            if lose: want = [next(k for k in range(s["n"]) if k not in s["secret"])] + want[1:]
            for _ in range(len(want)): K.keyboard.press("Backspace"); time.sleep(.05)
            for k in want: K.keyboard.press(str(k + 1)); time.sleep(.05)
            K.keyboard.press("Enter")
        else:
            c = s["cands"]
            if len(c) == 1 or lose or not s["left"]:
                target = next(i for i in range(s["n"]) if i not in c) if lose and len(c) < s["n"] else c[0]
                K.keyboard.press("c"); time.sleep(.05)
                point(K, target, s["n"])
            else:
                size = -(-len(c) // 3)
                for a, b in zip(c[:size], c[size:size * 2]):
                    point(K, a, s["n"]); point(K, b, s["n"])
                time.sleep(.1); K.keyboard.press("Enter")
        time.sleep(.25)
    K.wait_for_selector("[data-testid=over]", timeout=60000)


def point(K, i, n):
    """Phím số chọn món 1..8; món xa hơn đi bằng mũi tên rồi bấm cách."""
    if i < 8: K.keyboard.press(str(i + 1))
    else:
        K.keyboard.press("8"); K.keyboard.press("8")
        for _ in range(i - 7): K.keyboard.press("ArrowRight"); time.sleep(.03)
        K.keyboard.press(" ")
    time.sleep(.08)


def end_card(K, width, height, won, name, choices=4):
    card = shop(K).get_by_test_id("over")
    first = card.locator("button").first.get_attribute("data-testid")
    if won:
        top = card.locator("button").first.inner_text()
        check(f"{width}: {name}: nút lớn nhất là chính trò này ở mức kế", top.startswith("Thử mức"), top)
    check(f"{width}: {name}: {'thắng thì thử thách tiếp nối' if won else 'thua thì Chơi lại'} đứng đầu", first == ("next" if won else "again"), str(first))
    check(f"{width}: {name}: hết ván đúng {choices} lựa chọn", card.locator("button").count() == choices, str(card.locator("button").all_inner_texts()))
    scroll = "() => [...document.querySelectorAll('[data-testid=over]')].map(c => c.parentElement.scrollHeight - c.parentElement.clientHeight)[0]"
    if height >= 800:
        check(f"{width}: {name}: thẻ hết ván không có thanh cuộn", K.evaluate(scroll) <= 0, str(K.evaluate(scroll)))
    card.get_by_role("button", name="Đổi trò").click(); time.sleep(.5)
    check(f"{width}: {name}: mở Đổi trò thấy ba ý và ô gõ", card.get_by_role("group", name="Ý đổi trò").get_by_role("button").count() == 3 and card.get_by_label("Đổi gì nữa?").is_visible())
    if height >= 800:
        check(f"{width}: {name}: mở Đổi trò vẫn không cuộn", K.evaluate(scroll) <= 0, str(K.evaluate(scroll)))
    view(K, f"{name}-doitro-{width}")
    card.get_by_role("button", name="Đổi trò").click()


def leave(K, where):
    """✕ phải ăn một cú chạm thật (Playwright từ chối nếu bị lớp khác che)."""
    try:
        shop(K).get_by_role("button", name="Đóng trò chơi").click(timeout=4000)
        shop(K).wait_for(state="detached", timeout=4000); ok = True
    except Exception: ok = False
    check(f"✕ thoát được ở {where}", ok)


def journal(b):
    """Trò vừa dựng, chơi ngay ván đầu mà thắng gọn: hành trình ghi là con tự làm (mã ván xin sau khi trò đã cất)."""
    pc, kc = kh.family(b, {"width": 390, "height": 844}, ("companion", "growth_journal"))
    K = kc.new_page(); K.set_default_timeout(60000)
    K.route("**/api/tutor/voice", lambda r: r.fulfill(json={"tts": False, "stt": False}))
    K.route("**/api/lac/chat", fake_chat)
    K.route("**/api/lac/game", fake_game)
    K.route("**/api/lac/sprite", lambda r: r.fulfill(json={"svg": ART}))
    K.goto(kh.BASE + "/"); K.get_by_label("Nói với Lạc", exact=True).wait_for(timeout=120000); time.sleep(2)
    open_game(K, "thám tử"); start(K)
    time.sleep(10)  # người thật không xong ba vụ án trong vài giây; máy chủ không tính ván nhanh bất thường
    with K.expect_response(lambda r: r.url.endswith("/api/lac/journey") and r.request.method == "POST", timeout=90000):
        win(K)
    acts = api(kc, "GET", "/api/lac/journey/day")[1]["acts"]
    vans = [a for a in acts if a["kind"] == "van"]
    check("trò mới, thắng ngay ván đầu: hành trình ghi một ván tự làm", len(vans) == 1 and vans[0].get("ok") and vans[0].get("alone"), str(vans))
    view(K, "hanhtrinh-ketqua-390")
    pc.close(); kc.close()


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            for width, height in ((390, 844), (1280, 800)):
                pc, kc = kh.family(b, {"width": width, "height": height}, ("companion",))
                K = kc.new_page(); K.set_default_timeout(60000); K.set_default_navigation_timeout(120000)
                errors = []; K.on("pageerror", lambda e: errors.append(str(e)))
                K.route("**/api/tutor/voice", lambda r: r.fulfill(json={"tts": False, "stt": False}))
                K.route("**/api/lac/chat", fake_chat)
                K.route("**/api/lac/game", fake_game)
                K.route("**/api/lac/sprite", lambda r: r.fulfill(json={"svg": ART}))
                K.goto(kh.BASE + "/"); K.get_by_label("Nói với Lạc", exact=True).wait_for(timeout=120000); time.sleep(2)
                tag = f"cuoi-{width}"

                open_game(K, "thám tử"); start(K)
                stray = []
                for _ in range(30):
                    K.keyboard.press("Tab")
                    stray += K.evaluate("() => { const e = document.activeElement; return e && e !== document.body && !e.closest('dialog[open]') ? [e.outerHTML.slice(0, 80)] : []; }")
                check(f"{width}: Tab không lọt ra nền phía sau xưởng", not stray, str(stray[:2]))
                K.get_by_role("button", name="Tạm dừng").click()
                view(K, tag + "-nghi"); leave(K, f"{width}: bảng tạm dừng")

                open_game(K, "thám tử"); start(K); win(K)
                view(K, tag + "-ketqua"); leave(K, f"{width}: bảng kết quả")

                # Đố lại: thám tử.
                open_game(K, "thám tử"); start(K); win(K)
                K.get_by_role("button", name="Đố người nhà").click()
                quiz = K.get_by_test_id("challenge")
                view(K, tag + "-do-thamtu-0")
                done = quiz.get_by_role("button", name="Xong đề")
                check(f"{width}: chưa chọn thủ phạm thì chưa xong đề", done.is_disabled())
                quiz.get_by_role("group", name="Chọn thủ phạm").get_by_role("button").nth(1).click()
                clues = quiz.get_by_role("group", name="Manh mối").get_by_role("button")
                clues.first.click()
                check(f"{width}: một manh mối thì mã đòi thêm", done.is_disabled(), quiz.get_by_role("status").inner_text())
                said = []
                for i in range(1, clues.count()):
                    if not done.is_disabled(): break
                    before = quiz.get_by_role("status").inner_text(); said.append(before)
                    if clues.nth(i).is_enabled(): clues.nth(i).click()
                    if clues.locator("xpath=self::*[@aria-pressed='true']").count() >= 4 and done.is_disabled():
                        quiz.get_by_role("group", name="Manh mối").locator("[aria-pressed=true]").first.click()
                view(K, tag + "-do-thamtu-1")
                check(f"{width}: đủ manh mối thì xong đề", not done.is_disabled(), quiz.get_by_role("status").inner_text())
                done.click()
                K.wait_for_selector("[data-testid=game][data-state=intro]")
                time.sleep(1); view(K, tag + "-do-thamtu-2"); start(K); win(K)
                leave(K, f"{width}: hết ván đề bé ra")
                titles = [g["spec"]["title"] for g in api(kc, "GET", "/api/lac/games")[1]["games"]]
                check(f"{width}: đề cất dưới tên bé", "Đề của Mít" in titles, str(titles))

                # Đố lại: vẽ đường và cổng số.
                for word, name in (("đường", "duong"), ("cổng", "cong")):
                    open_game(K, word); start(K); win(K)
                    K.get_by_role("button", name="Đố người nhà").click()
                    quiz = K.get_by_test_id("challenge")
                    view(K, f"{tag}-do-{name}-0")
                    if name == "duong":
                        board = quiz.get_by_role("group", name="Bàn đường đi").get_by_role("button")
                        board.nth(0).click(); board.nth(15).click(); board.nth(5).click(); board.nth(5).click()
                        check(f"{width}: mã báo đường ngắn nhất", "Ngắn nhất" in quiz.get_by_role("status").inner_text(), quiz.get_by_role("status").inner_text())
                    else:
                        quiz.get_by_role("button", name="Số đích thêm 10").click()
                        check(f"{width}: bé chọn được số đích", quiz.get_by_test_id("target").inner_text() == "40")
                    view(K, f"{tag}-do-{name}-1")
                    leave(K, f"{width}: màn ra đề {name}") if width == 1280 else None
                    if width == 390:
                        quiz.get_by_role("button", name="Xong đề").click()
                        K.wait_for_selector("[data-testid=game][data-state=intro]")
                        start(K); time.sleep(.6); view(K, f"{tag}-do-{name}-2"); win(K)
                        check(f"{width}: đề {name} bé ra chơi thắng được", K.get_by_test_id("game").get_attribute("data-state") == "win")
                        leave(K, f"{width}: hết ván đề {name}")
                # Hai kiểu nghĩ mới (docs/39 mục 5): thắng và thua bằng bàn phím, rồi tự ra đề.
                for word, name in (("mật mã", "matma"), ("cân", "can")):
                    open_game(K, word); time.sleep(.8); view(K, f"{name}-1luat-{width}"); start(K); time.sleep(.6); view(K, f"{name}-2choi-{width}")
                    keys_win(K); time.sleep(.6); view(K, f"{name}-3thang-{width}")
                    check(f"{width}: {name}: chơi bằng bàn phím thắng được", K.get_by_test_id("game").get_attribute("data-state") == "win")
                    end_card(K, width, height, True, name)
                    shop(K).get_by_role("button", name="Chơi lại").click(); start(K)
                    keys_win(K, lose=True); time.sleep(.6); view(K, f"{name}-4thua-{width}")
                    check(f"{width}: {name}: đoán sai thì thua", K.get_by_test_id("game").get_attribute("data-state") == "lose")
                    # Hai kiểu này mở ở mức 1, thua thì không còn mức nào thấp hơn để mời.
                    end_card(K, width, height, False, name, choices=3)
                    shop(K).get_by_role("button", name="Đố người nhà").click()
                    quiz = K.get_by_test_id("challenge")
                    if name == "matma":
                        for k in (2, 0, 4): quiz.get_by_role("group", name="Chọn hình").get_by_role("button").nth(k).click()
                    else:
                        quiz.get_by_role("group", name="Chọn món lạ").get_by_role("button").nth(3).click()
                    view(K, f"{name}-5dode-{width}")
                    quiz.get_by_role("button", name="Xong đề").click()
                    K.wait_for_selector("[data-testid=game][data-state=intro]"); start(K); keys_win(K)
                    check(f"{width}: đề {name} bé ra chơi thắng được", K.get_by_test_id("game").get_attribute("data-state") == "win")
                    leave(K, f"{width}: hết ván đề {name}")

                check(f"{width}: không có lỗi trang", not errors, str(errors[:3]))
                pc.close(); kc.close()
            journal(b)
            b.close()
    finally:
        kh.stop_server(srv)
    bad = [n for n, ok in kh.results if not ok]
    print(f"{len(kh.results) - len(bad)}/{len(kh.results)} đạt. Ảnh: {kh.OUT}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
