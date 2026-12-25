"""
Kiểm trình duyệt "Kệ của tớ", "Vẽ tranh", "Thư", "Kể chuyện", "Nhìn lại" (docs/34 mục 5). Dữ liệu GIẢ từ `npm run seed:demo`.
Chạy từ web/ sau `npm run build` (cùng LAC_DIST_DIR nếu có):
  PYTHONUTF8=1 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/ke_va_thu.e2e.py
Tự seed CSDL tạm, mở `next start` cổng 3756 (LAC_E2E_DEV=1 thì `next dev`) rồi tắt đúng tiến trình đó. LAC_E2E_OUT để giữ ảnh.
"""
import datetime, json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright

PORT = 3756
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
WEB = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
OUT = os.environ.get("LAC_E2E_OUT") or tempfile.mkdtemp(prefix="lac-ke-shots-")
CHILD = "demo-child"
TODAY = datetime.date.today()
SHELF = "[aria-label='Kệ của tớ']"
ZOOM = "html { font-size: 200% !important; }"
results, errors = [], []


def check(name, ok, detail=""):
    results.append(bool(ok))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def start_server():
    db = os.path.join(tempfile.mkdtemp(prefix="lac-ke-"), "e2e.sqlite")
    env = dict(os.environ, LAC_DB=db, LAC_SESSION_SECRET=secrets.token_hex(32))
    env.pop("NODE_ENV", None)
    subprocess.run("node scripts/seed-demo.ts", shell=True, cwd=WEB, env=env, check=True, stdout=subprocess.DEVNULL)
    mode = "dev" if os.environ.get("LAC_E2E_DEV") else "start"
    env["NODE_ENV"] = "development" if mode == "dev" else "production"
    p = subprocess.Popen(f"npx next {mode} -p {PORT}", shell=True, cwd=WEB, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(120):
        try:
            urllib.request.urlopen(BASE + "/api/health", timeout=20)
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
    for attempt in range(3):
        try:
            r = ctx.request.fetch(BASE + path, method=method, data=json.dumps(body) if body is not None else None, headers=headers)
            break
        except Exception:
            if attempt == 2 or method == "POST":  # POST không gửi lại: tránh ghi hai lần
                raise
            time.sleep(2)
    try:
        return r.status, r.json()
    except Exception:
        return r.status, None


def go(page, path, ready="main h1, .main h1", wait=900):
    page.goto(BASE + path)
    page.wait_for_load_state("networkidle")
    page.locator(ready).first.wait_for(timeout=90000)
    page.wait_for_timeout(wait)


def shot(page, name):
    page.wait_for_timeout(400)  # chờ hết chuyển động mở thẻ
    w, h = page.viewport_size["width"], page.viewport_size["height"]
    page.screenshot(path=os.path.join(OUT, f"{name}-{w}.png"))


def layout_ok(page, tag):
    over = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    check(f"{tag}: không tràn ngang", over <= 1, f"{over}px")
    small = page.evaluate("""() => [...document.querySelectorAll('.main a[href], .main button, .main input, .main textarea, dialog[open] a, dialog[open] button')].filter((e) => {
      const r = e.getBoundingClientRect(); return e.checkVisibility() && r.width > 1 && (r.width < 47.5 || r.height < 47.5);
    }).map((e) => (e.getAttribute('aria-label') || e.innerText || e.tagName).slice(0, 24) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height))""")
    check(f"{tag}: vùng chạm từ 48px", not small, ", ".join(small[:5]))


def story_state():
    """Đi hết truyện phiêu lưu đầu tiên bằng chính máy chơi của app."""
    src = """
import { loadPack } from './lib/companion/content/index.ts';
import { begin, step } from './lib/companion/engine.ts';
const s = (await loadPack('phieu-luu'))[0];
let st = begin(s);
for (let i = 0; i < 200 && !st.done; i++) {
  const n = s.nodes.find((x) => x.id === st.node);
  const c = n.choices?.find((x) => !x.if || st.flags.includes(x.if));
  st = step(s, st, c ? { type: 'choose', id: c.id } : n.ask ? { type: 'say', text: 'Sao Biển' } : n.tool ? { type: 'tool', skipped: true } : { type: 'next' });
}
console.log(JSON.stringify(st));
"""
    out = subprocess.run(["node", "--input-type=module", "-e", src], cwd=WEB, capture_output=True, encoding="utf-8", check=True).stdout
    return json.loads(out.strip().splitlines()[-1])


def draw(page, a, b, c):
    r = page.locator("[data-paper]").bounding_box()
    at = lambda p: (r["x"] + p[0] * r["width"], r["y"] + p[1] * r["height"])
    page.mouse.move(*at(a)); page.mouse.down()
    page.mouse.move(*at(b), steps=8); page.mouse.move(*at(c), steps=8); page.mouse.up()


def main():
    srv = None if os.environ.get("LAC_E2E_BASE") else start_server()
    os.makedirs(OUT, exist_ok=True)
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()

            def context(width=390, height=844):
                c = b.new_context(viewport={"width": width, "height": height}, locale="vi-VN")
                c.on("page", lambda p: p.on("pageerror", lambda e: errors.append(str(e))))
                return c

            parent = context()
            assert api(parent, "POST", "/api/auth/login", {"login": "demo-phuhuynh", "pin": "246810"})[0] in (200, 201)
            for purpose in ("companion", "growth_journal", "learning_profile"):
                api(parent, "PATCH", f"/api/consent/{CHILD}", {"purpose": purpose, "status": "granted", "policy_version": "p0.1"})
            kid_ctx = context()
            assert api(kid_ctx, "POST", "/api/auth/child-login", {"login": "demo-be", "pin": "1357"})[0] in (200, 201)
            state = story_state()
            st, _ = api(kid_ctx, "PUT", "/api/companion/runs", {"script": state["script"], "state": state})
            check("Lưu một truyện đã xong", state["done"] and st == 200, f"{state['script']} {st}")
            api(kid_ctx, "POST", "/api/journal/mine/seen")
            st, _ = api(parent, "POST", f"/api/journal/{CHILD}", {"text": "Ba thấy con tự gấp chăn. Ba vui lắm.", "aspect": "quan_he", "topic": None, "marker": "thuong", "visibility": "shared", "happened_on": TODAY.isoformat()})
            check("Ba mẹ viết thư", st == 201, str(st))
            _, told = api(kid_ctx, "POST", "/api/journal/mine", {"kind": "moment", "aspect": "so_thich", "text": "Con mê gấp máy bay giấy.", "mood": "vui"})
            kid = kid_ctx.new_page()

            # ---------- vẽ tranh ----------
            go(kid, "/tien-bo/ve", "[data-paper]")
            hang = kid.get_by_role("button", name="Treo lên")
            check("Vẽ: chưa có nét thì chưa bày Treo lên, Hoàn tác", hang.count() == 0 and kid.locator("[data-undo]").count() == 0)
            check("Vẽ: 8 màu, 3 cỡ bút, có lối cho người không vẽ được", kid.locator("[data-color]").count() == 8 and kid.locator("[data-size]").count() == 3 and kid.get_by_role("link", name=re.compile("Không vẽ được")).count() == 1)
            paper = kid.locator("[data-paper]").bounding_box()
            check("Vẽ: giấy rộng gần hết màn, tỉ lệ 4:3", paper["width"] >= 300 and abs(paper["width"] / paper["height"] - 4 / 3) < .05, str(paper))
            kid.locator("[data-color='4']").click(); kid.locator("[data-size='2']").click()
            draw(kid, (.1, .8), (.5, .65), (.9, .8))
            kid.locator("[data-color='3']").click()
            draw(kid, (.7, .2), (.8, .35), (.7, .2))
            kid.locator("[data-color='1']").click(); kid.locator("[data-size='1']").click()
            draw(kid, (.2, .6), (.35, .3), (.5, .6))
            draw(kid, (.1, .1), (.2, .2), (.3, .1))
            check("Vẽ: mỗi lần kéo là một nét", kid.locator("[data-paper] path").count() == 4)
            kid.locator("[data-undo]").click()
            check("Vẽ: hoàn tác bỏ nét cuối", kid.locator("[data-paper] path").count() == 3)
            kid.locator("[data-clear]").click()
            check("Vẽ: xóa hết thì hỏi lại", kid.get_by_role("alertdialog").count() == 1 and kid.evaluate("document.activeElement.innerText") == "Vẽ tiếp")
            kid.get_by_role("button", name="Vẽ tiếp").click()
            kid.get_by_role("link", name="Về căn phòng").click()
            check("Vẽ: rời trang khi đang vẽ thì hỏi", kid.get_by_role("alertdialog", name="Bỏ bức đang vẽ?").count() == 1 and kid.url.endswith("/tien-bo/ve"))
            kid.get_by_role("button", name="Vẽ tiếp").click()
            shot(kid, "ve"); layout_ok(kid, "vẽ 390")
            hang.click()
            kid.wait_for_url(re.compile(r"/tien-bo\?dat=tranh"), timeout=60000)
            _, room = api(kid_ctx, "GET", "/api/companion/room")
            check("Vẽ: Treo lên lưu nét vẽ rồi về phòng", len(room["drawings"]) == 1 and len(room["drawings"][0]["strokes"]) == 3, kid.url)

            # ---------- kệ ----------
            go(kid, "/tien-bo/vuon", SHELF)
            kinds = set(kid.eval_on_selector_all(f"{SHELF} button", "els => els.map(e => e.dataset.type)"))
            check("Kệ: có việc, bài Toán, truyện, tranh, chuyện món thích", kinds >= {"task", "lesson", "story", "drawing", "note"}, str(kinds))
            check("Kệ: bốn bộ lọc, một câu khen việc có thật", kid.locator("[data-filter]").count() == 4 and "con " in kid.locator("[data-praise]").inner_text())
            shot(kid, "ke"); layout_ok(kid, "kệ 390")
            item = kid.locator(f"{SHELF} button[data-type=task]").first
            item.focus(); kid.keyboard.press("Enter")
            box = kid.locator("[data-zoom]")
            tid = item.get_attribute("data-item")[5:]
            check("Kệ: bàn phím mở thẻ, có Đặt vào phòng và tim", box.count() == 1 and box.get_by_role("link", name="Đặt vào phòng").get_attribute("href") == f"/tien-bo?dat=viec:{tid}" and box.locator("[data-heart]").count() == 1)
            heart = box.locator("[data-heart]"); was = heart.get_attribute("aria-pressed")
            other_state = "false" if was == "true" else "true"
            heart.click(); box.locator(f"[data-heart][aria-pressed='{other_state}']").wait_for(timeout=30000)
            check("Kệ: thả tim đổi được", heart.get_attribute("aria-pressed") == other_state)
            if was == "true":
                heart.click(); box.locator("[data-heart][aria-pressed='true']").wait_for(timeout=30000)
            shot(kid, "ke-the-viec"); layout_ok(kid, "thẻ việc 390")
            kid.keyboard.press("Escape"); box.wait_for(state="detached", timeout=5000)  # sự kiện close của dialog tới sau một nhịp
            check("Kệ: Esc đóng, tiêu điểm về đúng vật", box.count() == 0 and kid.evaluate("document.activeElement.dataset.item") == f"task-{tid}")
            kid.locator("[data-filter=thich]").click()
            check("Lọc Tớ thích: chỉ vật đã tim và chuyện món thích", set(kid.eval_on_selector_all(f"{SHELF} button", "els => els.map(e => e.dataset.type)")) <= {"task", "note"} and kid.locator(f"{SHELF} button[data-type=task]").count() >= 1)
            kid.locator("[data-filter=truyen]").click()
            kid.locator(f"{SHELF} button[data-type=story]").first.click()
            check("Truyện: thẻ có Đọc lại và Đặt vào phòng", box.get_by_role("link", name="Đọc lại").count() == 1 and box.get_by_role("link", name="Đặt vào phòng").get_attribute("href").startswith("/tien-bo?dat=truyen:"))
            shot(kid, "ke-the-truyen")
            kid.keyboard.press("Escape")
            kid.locator("[data-filter=tranh]").click()
            kid.locator(f"{SHELF} button[data-type=drawing]").click()
            shot(kid, "ke-the-tranh")
            box.get_by_role("button", name="Xóa tranh").click()
            check("Tranh: xóa thì hỏi một lần", box.get_by_role("button", name="Giữ lại").count() == 1)
            box.get_by_role("button", name="Xóa đi").click()
            box.wait_for(state="detached", timeout=30000)
            _, room = api(kid_ctx, "GET", "/api/companion/room")
            check("Tranh: xóa thật, ngăn trống còn hai lối", not room["drawings"] and kid.locator("[data-empty-shelf] a").count() == 2)
            go(kid, "/tien-bo/thich", SHELF)
            check("/tien-bo/thich chuyển về kệ, lọc Tớ thích", kid.url.endswith("/tien-bo/vuon?loc=thich") and kid.locator("[data-filter=thich]").get_attribute("aria-pressed") == "true")
            go(kid, "/tien-bo/vuon", SHELF)
            kid.get_by_role("button", name="Xem lại", exact=True).click()
            kid.locator("#lich-su-chi-tiet summary").first.click()
            check("Xem lại vẫn ở cuối kệ, có Báo sai", kid.locator("#lich-su-chi-tiet").get_by_role("button", name="Báo sai").count() >= 1)

            # ---------- thư ----------
            go(kid, "/tien-bo/thu", "[data-mail]", 1500)
            check("Thư: phong bì đóng, có chữ Mới, chưa lộ nội dung", kid.locator("li[data-new]").count() >= 1 and "gấp chăn" not in kid.locator("[data-parent-mail]").inner_text())
            shot(kid, "thu"); layout_ok(kid, "thư 390")
            dock = kid.get_by_role("link", name="Viết cho ba mẹ").bounding_box()
            check("Thư: nút chính trong 160px cuối màn", dock["y"] + dock["height"] >= 844 - 160 and dock["y"] + dock["height"] <= 845, str(dock))
            kid.locator("li[data-new] button").first.click()
            letter = kid.locator("[data-letter]")
            kid.wait_for_timeout(600)
            check("Thư: mở ra tờ thư, có Ghim lên tường", "gấp chăn" in letter.inner_text() and letter.get_by_role("link", name="Ghim lên tường").get_attribute("href").startswith("/tien-bo?dat=thu:"))
            shot(kid, "thu-mo"); layout_ok(kid, "tờ thư 390")
            kid.keyboard.press("Escape"); kid.wait_for_timeout(300)
            check("Thư: Esc gấp lại", letter.count() == 0)
            check("Thư: đã đánh dấu mở trên máy chủ", api(kid_ctx, "GET", "/api/journal/mine")[1]["hasNewMail"] is False)
            check("Thư: chuyện đã kể ở dưới, xóa được; đèn lồng Nhìn lại", kid.locator(f"li[data-mine='{told['entry']['id']}']").get_by_role("button", name="Xóa").count() == 1 and kid.get_by_role("link", name="Nhìn lại").count() == 1)

            # ---------- kể chuyện ----------
            go(kid, "/tien-bo/ke", "[data-pick]")
            colors = kid.eval_on_selector_all("[data-pick]", "els => els.map(e => getComputedStyle(e).backgroundColor)")
            sizes = [x.bounding_box() for x in kid.locator("[data-pick]").all()]
            check("Kể: sáu mặt to, sáu màu khác nhau", len(set(colors)) == 6 and min(x["height"] for x in sizes) >= 96 and min(x["width"] for x in sizes) >= 120)
            check("Kể: nút quay lại về Thư", kid.get_by_role("link", name="Về Thư").get_attribute("href") == "/tien-bo/thu")
            shot(kid, "ke-chuyen"); layout_ok(kid, "kể 390")
            kid.locator("[data-pick=vui]").click()
            check("Kể: chọn mặt thì tiêu điểm tới câu của Lạc", "Con thấy vui" in kid.evaluate("document.activeElement.innerText"))
            shot(kid, "ke-chuyen-mat")
            kid.locator("[data-next]").click(); shot(kid, "ke-chuyen-chu-de"); layout_ok(kid, "chủ đề 390")
            kid.locator("[data-aspect=ki_nang]").click()
            kid.locator("[data-mood-card] textarea").fill("Con tự buộc dây giày.")
            shot(kid, "ke-chuyen-viet"); layout_ok(kid, "viết 390")
            kid.get_by_role("button", name="Gửi", exact=True).click()
            kid.get_by_text("Đã gửi cho ba mẹ.").wait_for(timeout=30000)
            check("Kể: gửi được", any(e["text"] == "Con tự buộc dây giày." for e in api(kid_ctx, "GET", "/api/journal/mine")[1]["entries"]))

            # ---------- nhìn lại ----------
            for e in api(kid_ctx, "GET", "/api/journal/mine")[1]["entries"]:
                if e["kind"] == "reflection" and e["happenedOn"].startswith(TODAY.isoformat()[:7]):
                    api(kid_ctx, "DELETE", f"/api/journal/entries/{e['id']}")
            go(kid, "/tien-bo/nhin-lai", "[data-lantern]")
            shot(kid, "nhin-lai"); layout_ok(kid, "nhìn lại 390")
            kid.locator("[data-lantern=try]").click()
            kid.locator("[data-reflect] input").fill("Con muốn trồng cây đậu.")
            shot(kid, "nhin-lai-viet")
            kid.locator("[data-reflect]").get_by_role("button", name="Gửi", exact=True).click()
            kid.get_by_text("Đã gửi cho ba mẹ.").wait_for(timeout=30000)
            check("Nhìn lại: gửi được, không còn ô viết", kid.locator("[data-reflect] form").count() == 0)
            shot(kid, "nhin-lai-da-gui")

            # ---------- cỡ màn khác, chữ 200% ----------
            pages = [("ke", "/tien-bo/vuon", SHELF), ("ve", "/tien-bo/ve", "[data-paper]"), ("thu", "/tien-bo/thu", "[data-mail]"), ("ke-chuyen", "/tien-bo/ke", "[data-pick]"), ("nhin-lai", "/tien-bo/nhin-lai", "[data-lantern]")]
            for w, h in ((1280, 800), (820, 1180), (360, 640)):
                kid.set_viewport_size({"width": w, "height": h})
                for name, path, ready in pages:
                    go(kid, path, ready)
                    layout_ok(kid, f"{name} {w}")
                    shot(kid, name)
                    if w == 1280 and name in ("ve", "thu", "ke-chuyen", "nhin-lai"):
                        scene, dockbox = kid.locator("[data-table-scene]").bounding_box(), kid.locator("[data-table] [role=status]").first.bounding_box()
                        check(f"{name} 1280: cảnh trái, thao tác phải", scene["x"] + scene["width"] <= dockbox["x"])
            kid.set_viewport_size({"width": 360, "height": 640})
            for name, path, ready in pages:
                go(kid, path, ready)
                kid.add_style_tag(content=ZOOM); kid.wait_for_timeout(500)
                layout_ok(kid, f"{name} 360 chữ 200%")
                shot(kid, name + "-200")

            # ---------- chưa bật companion, chưa có gì: kệ trống ----------
            fresh = context()
            login = "ke" + secrets.token_hex(4)
            assert api(fresh, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà Kệ"})[0] == 201
            new = api(fresh, "POST", "/api/family/children", {"nickname": "Mít", "age": 8})[1]["child"]["id"]
            acc = api(fresh, "POST", f"/api/family/children/{new}/account", {"sessionMinutes": 60})[1]
            other = context()
            assert api(other, "POST", "/api/auth/child-login", {"login": acc["login"], "pin": acc["pin"]})[0] in (200, 201)
            y = other.new_page()
            for w, h in ((390, 844), (1280, 800)):
                y.set_viewport_size({"width": w, "height": h})
                go(y, "/tien-bo/vuon", "[data-empty-shelf]")
                check(f"Kệ trống {w}: hai lối có hình, không số", y.locator("[data-empty-shelf] a img").count() == 2 and y.locator(SHELF).count() == 0 and not re.search(r"\d", y.locator("[data-cabinet]").inner_text()))
                shot(y, "ke-trong"); layout_ok(y, f"kệ trống {w}")
            go(y, "/tien-bo/ve", "[data-paper]")
            draw(y, (.2, .2), (.5, .5), (.8, .2))
            y.get_by_role("button", name="Treo lên").click()
            y.wait_for_url(re.compile(r"/tien-bo\?dat=tranh"), timeout=60000)
            check("Chưa bật nhớ: vẫn vẽ và treo được, máy chủ không giữ", api(other, "GET", "/api/companion/room")[1]["drawings"] == [])

            check("Không lỗi trang", not errors, " | ".join(errors[:3]))
            b.close()
    finally:
        stop_server(srv)
    print(f"\n{sum(results)}/{len(results)} đạt · ảnh ở {OUT}")
    sys.exit(0 if all(results) else 1)


main()
