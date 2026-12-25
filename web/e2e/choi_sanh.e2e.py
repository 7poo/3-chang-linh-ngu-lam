"""
docs/33: Nhà "Lạc rủ", tab Chơi, sảnh, danh sách từng kiểu chơi, Kệ truyện, "Lạc nhớ gì?". Trình duyệt thật, máy chủ thật, CSDL tạm, dữ liệu GIẢ.
Chạy từ web/ sau `npm run build` (cùng LAC_DIST_DIR):
  PYTHONUTF8=1 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/choi_sanh.e2e.py
Cổng 3711. Ảnh ở LAC_E2E_OUT.
"""
import json, os, secrets, sqlite3, subprocess, sys, tempfile, time, urllib.request
from datetime import date, datetime, timedelta, timezone
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from _wordcount import count_words

PORT = 3711
BASE = f"http://localhost:{PORT}"
WEB = os.path.normpath(os.path.join(HERE, ".."))
OUT = os.environ.get("LAC_E2E_OUT") or tempfile.mkdtemp(prefix="lac-choi-")
os.makedirs(OUT, exist_ok=True)
DB = os.path.join(tempfile.mkdtemp(prefix="lac-choi-db-"), "e2e.sqlite")
VN = timezone(timedelta(hours=7))
results = []

# Chơi trọn từng tập bằng máy chơi thật (lựa chọn đầu, gợi ý đầu) để có trạng thái hợp lệ.
STATES = """
import { ALL } from "./lib/companion/content/all.ts";
import { begin, step, view, carryOf } from "./lib/companion/engine.ts";
const out = {};
for (const s of ALL.filter((x) => x.activity === "phieu-luu")) {
  let st = begin(s), half = null;
  for (let i = 0; i < 60 && !st.done; i++) {
    const v = view(s, st), n = v.node;
    st = step(s, st, v.choices.length ? { type: "choose", id: v.choices[0].id } : n.ask ? { type: "say", text: n.ask.ideas[0] } : n.tool ? { type: "tool", skipped: true } : { type: "next" });
    if (i === 2) half = st;
  }
  out[s.id] = { done: st, half, series: s.series?.id ?? null, no: s.series?.no ?? 1, title: s.title };
}
console.log(JSON.stringify(out));
"""


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def start_server():
    try:
        urllib.request.urlopen(BASE + "/api/health", timeout=2)
    except Exception:
        pass
    else:
        raise SystemExit(f"Cổng {PORT} đang có máy chủ khác")
    env = dict(os.environ, LAC_DB=DB, LAC_SESSION_SECRET=secrets.token_hex(32), NODE_ENV="production")
    p = subprocess.Popen(f"npx next start -p {PORT}", shell=True, cwd=WEB, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try:
            urllib.request.urlopen(BASE + "/api/health", timeout=2); return p
        except Exception:
            time.sleep(1)
    stop_server(p); raise SystemExit("Máy chủ không lên")


def stop_server(p):
    if os.name == "nt": subprocess.run(f"taskkill /PID {p.pid} /T /F", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else: p.terminate()


def api(ctx, method, path, body=None, headers=None):
    r = ctx.request.fetch(BASE + path, method=method, data=json.dumps(body) if body is not None else None,
                          headers={"content-type": "application/json", **(headers or {})})
    try: data = r.json()
    except Exception: data = None
    return r.status, data


def go(page, path, wait=900):
    page.goto(BASE + path); page.wait_for_load_state("networkidle"); page.wait_for_timeout(wait)


def shot(page, name):
    page.screenshot(path=os.path.join(OUT, name + ".png"), full_page=False)


SPOTS = """() => [...document.querySelectorAll('.main a, .main button, .main input, .main textarea, .main summary, .main select')]
  .filter(e => e.checkVisibility() && e.getBoundingClientRect().width > 1).length"""


def fits(page, name):
    over = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    inner = page.evaluate("(() => { const m = document.querySelector('.main'); return m.scrollWidth - m.clientWidth; })()")
    small = page.evaluate("""() => [...document.querySelectorAll('.main button, .main a')].filter(e => e.checkVisibility() && !e.closest('header'))
        .filter(e => { const r = e.getBoundingClientRect(); return r.height < 47.5 || r.width < 47.5; }).map(e => e.textContent.trim().slice(0, 20))""")
    cut = page.evaluate("""() => [...document.querySelectorAll('.rail-label')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > e.parentElement.getBoundingClientRect().right + 1).map(e => e.textContent)""")
    check(f"{name}: không tràn ngang, nút >= 48px, nhãn tab không bị cắt", over <= 1 and inner <= 1 and not small and not cut, f"dư {over}/{inner}px; nhỏ {small[:4]}; cắt {cut}")


def main():
    made = subprocess.run(["node", "--input-type=module", "-e", STATES], cwd=WEB, capture_output=True, text=True, encoding="utf-8")
    assert made.returncode == 0, made.stderr[-600:]
    states = json.loads(made.stdout)
    series = {}
    for sid, s in states.items():
        series.setdefault(s["series"], []).append((s["no"], sid))
    first, second = [sid for _, sid in sorted(next(v for v in series.values() if len(v) > 1))][:2]

    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            size = {"width": 390, "height": 844}
            pc = b.new_context(viewport=size)
            assert api(pc, "POST", "/api/auth/register", {"login": "cs" + secrets.token_hex(4), "pin": "123456", "familyName": "Nhà chơi"})[0] == 201
            kids = {}
            for nick, purposes in (("Na", ["guidance", "companion"]), ("Bin", ["guidance"])):
                cid = api(pc, "POST", "/api/family/children", {"nickname": nick, "age": 9})[1]["child"]["id"]
                for p in purposes:
                    assert api(pc, "PATCH", f"/api/consent/{cid}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})[0] == 200
                acc = api(pc, "POST", f"/api/family/children/{cid}/account", {"sessionMinutes": 60})[1]
                cc = b.new_context(viewport=size, locale="vi-VN", timezone_id="Asia/Ho_Chi_Minh")
                assert api(cc, "POST", "/api/auth/child-login", {"login": acc["login"], "pin": acc["pin"]})[0] in (200, 201)
                kids[nick] = (cid, cc)
            (na, nc), (bn, bc) = kids["Na"], kids["Bin"]
            tid = api(pc, "POST", "/api/tasks", {"child_id": na, "title": "Đọc một trang truyện", "kind": "hoc", "due_date": date.today().isoformat(), "assign": True}, {"idempotency-key": "cs-" + secrets.token_hex(8)})
            assert tid[0] == 201, tid
            K = nc.new_page()
            # Ghim 16 giờ: kết quả không phụ thuộc lúc chạy.
            noon = datetime.now(VN).replace(hour=16, minute=0)
            K.clock.set_fixed_time(noon)
            errors = []
            K.on("pageerror", lambda e: errors.append(str(e)))
            put = lambda state: api(nc, "PUT", "/api/companion/runs", {"script": state["script"], "state": state})

            # ---------- Nhà ----------
            go(K, "/")
            box = K.get_by_test_id("invite")
            line = box.locator("p").first.inner_text()
            check("Nhà: Lạc rủ một câu (<= 16 tiếng) và một nút", len(line.split()) <= 16 and box.locator("a, button").count() == 1, line)
            check("Nhà: tối đa 7 chỗ bấm", K.evaluate(SPOTS) <= 7, str(K.evaluate(SPOTS)))
            lac = K.evaluate("document.querySelector('img.lac').getBoundingClientRect().width")
            check("Nhà: Lạc 112-128px, còn 'Lạc là AI' dẫn tới /gioi-thieu", 111 <= lac <= 129 and K.locator("main a[href='/gioi-thieu']").inner_text().strip() == "Lạc là AI", f"{lac:.0f}")
            check("Nhà: tab thứ ba là Chơi", K.locator(".rail a").nth(2).get_attribute("href") == "/choi")
            words = count_words(K)["ui_words"]
            check("Nhà: tối đa 40 từ", words <= 40, str(words))
            shot(K, "nha")

            # Dữ liệu companion về muộn thì thẻ việc không nhảy chỗ.
            held = []
            K.route("**/api/companion", lambda route: held.append(route))  # giữ lại, chưa trả lời
            K.goto(BASE + "/"); K.get_by_test_id("home-task").wait_for()
            K.wait_for_timeout(1500)
            before = K.get_by_test_id("home-task").bounding_box()["y"]
            early = K.get_by_test_id("invite").locator("a, button").count()
            for route in held: route.continue_()
            K.get_by_test_id("invite").locator("a, button").first.wait_for(timeout=15000)
            after = K.get_by_test_id("home-task").bounding_box()["y"]
            check("Nhà: lời rủ về muộn không đẩy thẻ việc", held and early == 0 and abs(after - before) <= 2, f"{before} -> {after}, nút lúc đầu {early}")
            K.unroute("**/api/companion")

            # ---------- Sảnh ----------
            go(K, "/choi")
            tiles = K.locator("main nav[aria-label='Các trò'] a")
            check("Sảnh: sáu ô, đúng đường", [tiles.nth(i).get_attribute("href") for i in range(tiles.count())] == [f"/choi/{x}" for x in ("phieu-luu", "do-vui", "vi-sao", "day-lac", "noi-voi-lac", "tap-noi")])
            check("Sảnh: nhãn mỗi ô <= 4 từ", all(len(t.split()) <= 4 for t in tiles.all_inner_texts()), str(tiles.all_inner_texts()))
            check("Sảnh: lời rủ có nút, có lối Kệ truyện và Lạc nhớ gì", K.get_by_test_id("invite").locator("a, button").count() >= 1 and K.locator("main a[href='/choi/ke']").count() == 1 and K.locator("main a[href='/choi/lac-nho']").count() == 1)
            check("Sảnh: tab Chơi đang chọn", K.locator(".rail a[aria-current=page]").get_attribute("href") == "/choi")
            shot(K, "choi")

            # ---------- Kệ trống, con đường truyện ----------
            go(K, "/choi/ke")
            check("Kệ trống: một nút đi phiêu lưu", "Kệ còn trống." in K.inner_text("main") and K.locator("main a[href='/choi/phieu-luu']").count() == 1)
            shot(K, "ke-trong")
            assert put(states[first]["half"])[0] == 200
            go(K, "/")
            act = K.get_by_test_id("invite").locator("a")
            check("Đang dở: Nhà rủ đi tiếp đúng tập", act.get_attribute("href") == f"/choi/phieu-luu/{first}" and act.inner_text().strip() == "Đi tiếp", K.get_by_test_id("invite").inner_text())
            go(K, "/choi/phieu-luu")
            check("Con đường: tập đang dở có nhãn", "Đang dở" in K.locator(f"a[data-episode='{first}']").inner_text())
            assert put(states[first]["done"])[0] == 200
            go(K, "/choi/phieu-luu")
            road = K.locator(f"a[data-episode='{first}']")
            nxt = K.locator(f"a[data-episode='{second}']")
            check("Con đường: tập xong có dấu, tập kế nổi bật, tập sau vẫn bấm được", "Đã xong" in road.inner_text() and nxt.bounding_box()["height"] > road.bounding_box()["height"]
                  and K.locator("a[data-episode]").count() == len(states), str(K.locator("a[data-episode]").count()))
            shot(K, "phieu-luu")

            # ---------- Kệ có truyện ----------
            go(K, "/choi/ke")
            check("Kệ: truyện đã xong thành một cuốn", K.locator(f"button[data-book='{first}']").count() == 1)
            shot(K, "ke")
            K.locator(f"button[data-book='{first}']").click(); K.wait_for_timeout(600)
            total = int(K.locator("main span[aria-label^='Trang ']").inner_text().split("/")[1])
            check("Đọc lại: từng trang, có hình cảnh", total >= 4 and K.locator("main article img").count() >= 1, str(total))
            shot(K, "ke-trang-1")
            marked = 0
            for i in range(total):
                marked += K.locator("main mark").count()
                if i < total - 1: K.get_by_role("button", name="Tiếp", exact=True).click(); K.wait_for_timeout(150)
            mine = [v for v in states[first]["done"]["slots"].values() if v]
            check("Đọc lại: chữ của bé được tô nhẹ", marked > 0 or not mine, f"{marked} chỗ, ô {mine}")
            K.get_by_role("button", name="Xóa cuốn này").click()
            check("Xóa: hỏi lại trước", K.get_by_role("button", name="Giữ lại").count() == 1)
            K.get_by_role("button", name="Giữ lại").click()
            K.get_by_role("button", name="Xóa cuốn này").click(); K.get_by_role("button", name="Xóa", exact=True).click(); K.wait_for_timeout(1200)
            check("Xóa xong: kệ trống và máy chủ đã xóa", "Kệ còn trống." in K.inner_text("main") and not api(nc, "GET", "/api/companion")[1]["runs"])

            # ---------- Lạc nhớ gì ----------
            put(states[first]["done"])
            go(K, "/choi/lac-nho")
            check("Lạc nhớ gì: năm điều và truyện đang nhớ", K.locator("li[data-memory]").count() == 5 and states[first]["title"].split("{")[0].strip() in K.inner_text("main"))
            K.locator("li[data-memory='con_vat'] button").first.click()
            K.get_by_role("button", name="Mèo", exact=True).click(); K.wait_for_timeout(900)
            go(K, "/choi/lac-nho")
            check("Điền rồi tải lại vẫn nhớ", "Mèo" in K.locator("li[data-memory='con_vat']").inner_text())
            shot(K, "lac-nho")
            sent = []
            K.on("request", lambda r: sent.append(r.url) if r.method != "GET" and "/api/companion" in r.url else None)
            K.locator("li[data-memory='mau'] button").first.click()
            K.locator("main input").fill("bố đánh con"); K.locator("main input").press("Enter"); K.wait_for_timeout(700)
            check("Câu nguy hiểm: dừng, chỉ 111 và người lớn, không gửi đi", "111" in K.inner_text("main") and not sent, str(sent))
            go(K, "/choi/lac-nho")
            K.get_by_role("button", name="Quên: Con vật con thích").click(); K.wait_for_timeout(900)
            check("Xóa một điều", "Kể mình nghe nhé" in K.locator("li[data-memory='con_vat']").inner_text() and not api(nc, "GET", "/api/companion")[1]["memory"])
            K.get_by_role("button", name="Quên hết").click()
            check("Quên hết: hỏi lại", K.get_by_role("button", name="Giữ lại").count() == 1)
            K.get_by_role("button", name="Quên hết").click(); K.wait_for_timeout(1200)
            check("Quên hết: máy chủ sạch", not api(nc, "GET", "/api/companion")[1]["runs"])

            # ---------- Lời hẹn ----------
            assert api(nc, "PUT", "/api/companion/follow-up", {"code": "lam_thu"})[0] == 200
            with sqlite3.connect(DB) as db:
                db.execute("UPDATE companion_follow_up SET due_on = '2000-01-01'")
            go(K, "/")
            box = K.get_by_test_id("invite")
            check("Lời hẹn: hỏi lại một câu, ba câu đáp ngay tại Nhà, vẫn <= 7 chỗ bấm", box.locator("button").count() == 3 and "làm thử" in box.inner_text() and K.evaluate(SPOTS) <= 7 and K.get_by_test_id("home-task").count() == 1, f"{K.evaluate(SPOTS)} {box.inner_text()!r}")
            shot(K, "nha-loi-hen")
            box.get_by_role("button", name="Chưa", exact=True).click(); K.wait_for_timeout(900)
            check("Đáp 'Chưa': Lạc không trách, lời hẹn hết", "Chưa cũng không sao" in box.inner_text() and api(nc, "GET", "/api/companion")[1]["followUp"] is None)

            # ---------- Vì sao, Dạy Lạc ----------
            go(K, "/choi/vi-sao")
            K.get_by_role("button", name="Hỏi câu của con").click()
            K.locator("main input").fill("vì sao xyz abc"); K.locator("main input").press("Enter"); K.wait_for_timeout(700)
            check("Hỏi câu không có bài: Lạc nói chưa biết, không bịa", "Mình chưa biết câu này." in K.inner_text("main"))
            shot(K, "vi-sao-hoi")
            for kind in ("vi-sao", "day-lac", "tap-noi"):
                go(K, f"/choi/{kind}")
                n = K.locator("main a[data-card]").count()
                check(f"{kind}: một thẻ to và tối đa ba thẻ", n <= 4 and (n > 0 or "đang viết thêm" in K.inner_text("main")), str(n))
                shot(K, kind)

            # ---------- Nghỉ ----------
            go(K, "/")
            K.evaluate("t => sessionStorage.setItem('lac.choi.played', JSON.stringify([t, t, t]))", int(noon.timestamp() * 1000))
            go(K, "/")
            K.get_by_test_id("invite").get_by_role("button", name="Nghỉ thôi").click()
            check("Chơi ba thứ liền: rủ nghỉ, bấm thì Lạc dặn nghỉ mắt", "vươn vai" in K.get_by_test_id("invite").inner_text())
            K.evaluate("sessionStorage.removeItem('lac.choi.played')")

            # ---------- Chưa bật "Lạc nhớ khi chơi" ----------
            B = bc.new_page()
            go(B, "/choi/lac-nho")
            check("Chưa bật: nói ngắn, không có ô nhớ", "Ba mẹ chưa bật cho Lạc nhớ. Con vẫn chơi được." in B.inner_text("main") and B.locator("li[data-memory]").count() == 0)
            go(B, "/choi")
            check("Chưa bật: sảnh không có cảnh báo dài", "Ba mẹ" not in B.inner_text("main"))
            go(B, "/")
            check("Chưa bật, chưa có việc: Nhà vẫn <= 7 chỗ bấm", B.evaluate(SPOTS) <= 7, str(B.evaluate(SPOTS)))
            shot(B, "nha-khong-viec")

            # ---------- 360px, chữ 200% ----------
            put(states[first]["done"])
            K.set_viewport_size({"width": 360, "height": 780})
            for path in ("/", "/choi", "/choi/phieu-luu", "/choi/vi-sao", "/choi/ke", "/choi/lac-nho", "/gioi-thieu"):
                go(K, path); fits(K, f"{path} 360")
                K.evaluate("document.documentElement.style.fontSize = '200%'"); K.wait_for_timeout(500)
                fits(K, f"{path} 360 chữ 200%"); shot(K, "200-" + (path.strip("/").replace("/", "-") or "nha"))
            check("Không lỗi trang", not errors, str(errors[:3]))
            b.close()
    finally:
        stop_server(srv)
    bad = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(bad)}/{len(results)} đạt. Ảnh ở {OUT}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
