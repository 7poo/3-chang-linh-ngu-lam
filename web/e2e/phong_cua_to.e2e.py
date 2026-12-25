"""
docs/34 mục 5: căn phòng do bé bày. Trình duyệt thật, máy chủ thật, CSDL tạm, dữ liệu GIẢ.
Chạy từ web/ sau `npm run build` (cùng LAC_DIST_DIR):
  python e2e/phong_cua_to.e2e.py        (cổng 3755; LAC_E2E_OUT giữ ảnh; LAC_E2E_DEV=1 dùng `next dev`; LAC_E2E_BASE dùng máy đang chạy)
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date
from playwright.sync_api import sync_playwright

PORT = 3755
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
OUT = os.environ.get("LAC_E2E_OUT") or tempfile.mkdtemp(prefix="lac-phong-")
os.makedirs(OUT, exist_ok=True)
results, errors = [], []
SPOTS = ["tuong-1", "tuong-2", "tuong-3", "ke-1", "ke-2", "ke-3", "ke-4", "san-1", "san-2"]


def check(name, ok, detail=""):
    results.append(bool(ok))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def start_server():
    if os.environ.get("LAC_E2E_BASE"):
        return None
    env = dict(os.environ, LAC_DB=os.path.join(tempfile.mkdtemp(prefix="lac-db-"), "e2e.sqlite"), LAC_SESSION_SECRET=secrets.token_hex(32))
    dev = os.environ.get("LAC_E2E_DEV")
    if not dev:
        env["NODE_ENV"] = "production"
    log = open(os.path.join(OUT, "server.log"), "w", encoding="utf-8")
    p = subprocess.Popen(f"npx next {'dev' if dev else 'start'} -p {PORT}", shell=True, env=env, stdout=log, stderr=log)
    for _ in range(90):
        try:
            urllib.request.urlopen(BASE + "/api/health", timeout=60); return p
        except Exception:
            time.sleep(1)
    stop_server(p); raise SystemExit("Máy chủ không lên")


def stop_server(p):
    if p is None: return
    if os.name == "nt": subprocess.run(f"taskkill /PID {p.pid} /T /F", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else: p.terminate()


def api(ctx, method, path, body=None):
    r = ctx.request.fetch(BASE + path, method=method, data=json.dumps(body) if body is not None else None,
                          headers={"content-type": "application/json", "origin": BASE, **({"idempotency-key": secrets.token_hex(8)} if method == "POST" else {})}, timeout=90000)
    try: return r.status, r.json()
    except Exception: return r.status, None


def go(page, path="/tien-bo", wait=900):
    page.goto(BASE + path, timeout=120000); page.wait_for_load_state("networkidle")
    page.locator("[data-room]").wait_for(timeout=90000)
    page.wait_for_function("() => { const b = document.querySelector('[data-mode=bay]'); if (b) return true; const x = [...document.querySelectorAll('button')].find(e => e.innerText.includes('Bày phòng')); return x && !x.disabled }", timeout=90000)
    page.wait_for_timeout(wait)


def shot(page, name):
    page.wait_for_timeout(250)
    page.screenshot(path=os.path.join(OUT, name + ".png"))


def overflow(page):
    return page.evaluate("Math.max(document.documentElement.scrollWidth - window.innerWidth, ...[...document.querySelectorAll('.main')].map(e => e.scrollWidth - e.clientWidth))")


def small(page):
    return page.evaluate("""() => [...document.querySelectorAll('.main a[href], .main button')].filter(e => e.checkVisibility()).map(e => [e, e.getBoundingClientRect()])
      .filter(([e, r]) => r.width < 47.5 || r.height < 47.5).map(([e, r]) => (e.getAttribute('aria-label') || e.innerText || e.tagName).slice(0, 24) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height))""")


def spot(page, s):
    return page.locator(f"[data-spot={s}]")


def item(page, ref):
    return page.locator(f"[data-item='{ref}']")


def tab(page, t):
    page.locator(f"[data-tab={t}]").click()


def center(loc):
    loc.scroll_into_view_if_needed(); b = loc.bounding_box()
    return b["x"] + b["width"] / 2, b["y"] + b["height"] / 2


def drag(page, src, dst):
    x, y = center(src)
    b = dst.bounding_box()
    page.mouse.move(x, y); page.mouse.down()
    page.mouse.move(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2, steps=12); page.mouse.up()
    page.wait_for_timeout(250)


def open_edit(page):
    page.get_by_role("button", name="Bày phòng").click(); page.locator("[data-mode=bay]").wait_for(); page.wait_for_timeout(300)


def done(page):
    page.get_by_role("button", name="Xong", exact=True).click(); page.locator("[data-mode=ngam]").wait_for(); page.wait_for_timeout(700)


def look(page):
    return page.evaluate("""() => { const s = document.querySelector('[data-scene]'); return [s.querySelector('[data-wall]').dataset.wall, s.querySelector('[data-view]').dataset.view,
      s.querySelector('[data-rug]').dataset.rug, s.querySelector('[data-wear]')?.dataset.wear ?? null] }""")


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()

            def context(w=390, h=844, **kw):
                c = b.new_context(viewport={"width": w, "height": h}, locale="vi-VN", **kw)
                c.set_default_timeout(60000)
                c.on("page", lambda p: p.on("pageerror", lambda e: errors.append(str(e))))
                return c

            pc = context()
            login = "ph" + secrets.token_hex(4)
            assert api(pc, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà Thử"})[0] == 201

            def child(name, purposes):
                kid = api(pc, "POST", "/api/family/children", {"nickname": name, "age": 9})[1]["child"]["id"]
                for p in purposes:
                    assert api(pc, "PATCH", f"/api/consent/{kid}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})[0] == 200
                return kid, api(pc, "POST", f"/api/family/children/{kid}/account", {"sessionMinutes": 60})[1]

            def signin(acc, **kw):
                c = context(**kw)
                assert api(c, "POST", "/api/auth/child-login", {"login": acc["login"], "pin": acc["pin"]})[0] in (200, 201)
                return c

            kid_id, acc = child("Bi", ["guidance", "growth_journal", "learning_profile", "companion"])
            kc = signin(acc)
            st, t = api(pc, "POST", "/api/tasks", {"child_id": kid_id, "title": "Quét nhà", "kind": "hoc", "category": "viec_nha", "due_date": date.today().isoformat(), "assign": True, "steps": ["Lấy chổi"]})
            assert st == 201, (st, t)
            tid = t["id"]
            get = lambda: api(kc, "GET", f"/api/tasks/{tid}")[1]
            act = lambda path, a: api(kc, "POST", path, {"action": a, "expected_version": get()["version"], "client_action_id": secrets.token_hex(8)})
            assert act(f"/api/tasks/{tid}/actions", "start")[0] == 200
            assert act(f"/api/tasks/{tid}/steps/{get()['steps'][0]['id']}/actions", "mark_step_done")[0] == 200
            assert act(f"/api/tasks/{tid}/actions", "child_report_done")[0] == 200
            st, d = api(kc, "POST", "/api/companion/drawings", {"strokes": [
                {"c": 3, "w": 2, "p": [760, 140, 800, 120, 840, 150, 830, 200, 780, 210, 750, 180, 760, 140]},
                {"c": 4, "w": 2, "p": [0, 650, 250, 520, 500, 660, 750, 540, 1000, 640]},
                {"c": 1, "w": 1, "p": [240, 560, 240, 420, 340, 320, 440, 420, 440, 560, 240, 560]},
                {"c": 5, "w": 1, "p": [240, 420, 440, 420]}]})
            assert st in (200, 201), (st, d)
            drawing = "tranh:" + d["drawing"]["id"]
            server = lambda: api(kc, "GET", "/api/companion/room")[1]["room"]

            K = kc.new_page()
            # ---------- ngày 1 ----------
            go(K)
            room = K.locator("[data-room]")
            check("Phòng dọc, bức vẽ thật", room.get_attribute("data-room") == "scene" and K.locator("[data-scene=doc]").count() == 1)
            check("Lối vào có nhãn: Kệ của tớ, Thư, Bày phòng, Lạc là AI",
                  K.locator("a[data-thing=shelf]").inner_text().strip() == "Kệ của tớ" and K.locator("a[data-thing=mail]").inner_text().startswith("Thư")
                  and K.get_by_role("button", name="Bày phòng").bounding_box()["height"] >= 59 and K.locator("a[href='/gioi-thieu']").count() >= 1 and K.get_by_role("link", name="Tìm người lớn").count() == 1)
            h = K.locator("[data-scene]").bounding_box()["height"]
            check("390×844: phòng cao ≥ 500 px, không tràn, nút ≥ 48", h >= 500 and overflow(K) <= 1 and not small(K), f"{h:.0f}px {small(K)[:4]}")
            shot(K, "1-ngay1-390")
            K.locator("button[data-spot=ke-3]").click(); K.wait_for_timeout(500)
            said = K.locator("[data-room] [role=status]").first.inner_text()
            check("Chạm món: Lạc nói về đúng món", "Khủng long" in said, said)
            K.get_by_role("button", name="Lạc", exact=True).click(); K.wait_for_timeout(500)
            check("Chạm Lạc: nói một câu", K.locator("[data-room] [role=status]").first.inner_text() not in ("", said))
            shot(K, "1b-lac-noi-390")

            # ---------- bày: bốn mặt ----------
            open_edit(K)
            check("Vào bày: tiêu điểm ở Xong, thanh tab ẩn, khay có 5 tab, không cuộn ngang",
                  K.evaluate("document.activeElement.innerText.trim()") == "Xong" and K.evaluate("document.documentElement.dataset.focus") == "1" and K.locator("[role=tab]").count() == 5 and overflow(K) <= 1)
            box = K.locator("[data-scene]").bounding_box()
            check("Phòng thấy đủ khi khay mở", box["y"] >= 0 and box["y"] + box["height"] <= K.locator("[role=tablist]").bounding_box()["y"] and box["width"] >= 300, str({k: round(v) for k, v in box.items()}))
            counts = []
            for t_, key, val in (("tuong", 0, "dem"), ("cua", 1, "troi-sao"), ("tham", 2, "sao"), ("lac", 3, "khan")):
                tab(K, t_); counts.append(K.locator("[data-option]").count())
                for opt in K.locator("[data-option]").all():
                    opt.click(); name = opt.get_attribute("data-option")
                    if look(K)[key] != (None if name == "khong" else name):
                        check(f"Đổi {t_} {name}", False, str(look(K)))
                    if t_ == "lac" and name != "khong":
                        K.locator("button[aria-label=Lạc], [data-scene] [data-wear]").first.wait_for()
                        K.locator("[data-scene] span:has([data-wear])").last.screenshot(path=os.path.join(OUT, f"mac-{name}.png"))
                K.locator(f"[data-option={val}]").click()
                shot(K, f"3-bay-{t_}-390")
            check("5 tường, 6 cảnh, 4 thảm, 4 đồ và không mặc; đổi là thấy ngay", counts == [5, 6, 4, 5] and look(K) == ["dem", "troi-sao", "sao", "khan"], f"{counts} {look(K)}")

            # ---------- bày: chín chỗ ----------
            tab(K, "do")
            for ref in ("do:ball", "do:globe", drawing, f"viec:{tid}"):
                check(f"Khay có {ref.split(':')[0]}", item(K, ref).count() == 1)
            check("Có ô Vẽ tranh", K.locator("a[data-draw]").get_attribute("href") == "/tien-bo/ve")
            spot(K, "tuong-1").click(); item(K, drawing).click()
            check("Chạm chỗ rồi chạm món", spot(K, "tuong-1").get_attribute("data-thing-ref") == drawing)
            item(K, f"viec:{tid}").click()
            check("Chạm món: cầm trên tay, hỏi đặt đâu", item(K, f"viec:{tid}").get_attribute("aria-pressed") == "true" and "Con đặt ở đâu?" in K.locator("section").inner_text())
            spot(K, "tuong-2").click()
            check("...rồi chạm chỗ", spot(K, "tuong-2").get_attribute("data-thing-ref") == f"viec:{tid}")
            drag(K, item(K, "do:rai-ca"), spot(K, "san-1"))
            check("Kéo từ khay thả vào phòng", spot(K, "san-1").get_attribute("data-thing-ref") == "do:rai-ca", str(spot(K, "san-1").get_attribute("data-thing-ref")))
            drag(K, spot(K, "san-1"), spot(K, "san-2"))
            check("Kéo món sang chỗ khác", spot(K, "san-2").get_attribute("data-thing-ref") == "do:rai-ca" and not spot(K, "san-1").get_attribute("data-thing-ref"))
            spot(K, "san-2").click(); K.locator("[data-remove]").click(); K.wait_for_timeout(200)
            check("Cất đi gỡ món, tiêu điểm ở chỗ vừa gỡ", not spot(K, "san-2").get_attribute("data-thing-ref") and K.evaluate("document.activeElement.dataset.spot") == "san-2")
            spot(K, "tuong-3").focus(); K.keyboard.press("Enter"); item(K, "do:cai-dieu").focus(); K.keyboard.press("Enter")
            spot(K, "ke-1").click(); item(K, "do:ball").click()
            spot(K, "ke-2").focus(); K.keyboard.press("Space"); item(K, "do:den-long").focus(); K.keyboard.press("Enter")
            check("Bàn phím đặt được", spot(K, "tuong-3").get_attribute("data-thing-ref") == "do:cai-dieu" and spot(K, "ke-2").get_attribute("data-thing-ref") == "do:den-long")
            item(K, "do:music").click(); K.keyboard.press("Escape")
            check("Esc bỏ món đang cầm, chưa thoát bày", item(K, "do:music").get_attribute("aria-pressed") == "false" and room.get_attribute("data-mode") == "bay")
            K.locator("[data-tab=do]").focus(); K.keyboard.press("ArrowRight")
            check("Mũi tên đổi tab", K.locator("[data-tab=tuong]").get_attribute("aria-selected") == "true")
            tab(K, "do")
            for s, ref in (("ke-4", "do:globe"), ("san-1", "do:ruong"), ("san-2", "do:meo-mun")):
                spot(K, s).click(); item(K, ref).click()
            full = [spot(K, s).get_attribute("data-thing-ref") for s in SPOTS]
            check("Đặt đủ chín chỗ", all(full), str(full))
            check("Vùng chạm khi bày ≥ 48 px", not small(K), str(small(K)[:5]))
            shot(K, "3-bay-do-390")
            done(K)
            check("Xong: tiêu điểm về Bày phòng", "Bày phòng" in K.evaluate("document.activeElement.innerText"))
            shot(K, "2-da-bay-390")
            st_ = server()
            check("Máy chủ giữ cách bày", [st_["wall"], st_["view"], st_["rug"], st_["wear"]] == ["dem", "troi-sao", "sao", "khan"] and len(st_["spots"]) == 9, json.dumps(st_))
            go(K)
            check("Tải lại vẫn còn", look(K) == ["dem", "troi-sao", "sao", "khan"] and K.locator("button[data-spot]").count() == 9)
            K.locator("button[data-spot=tuong-2]").click(); K.wait_for_timeout(500)
            said = K.locator("[data-room] [role=status]").first.inner_text()
            check("Chạm dấu việc: tên và ngày", "Quét nhà" in said and f"{date.today().day}/{date.today().month}" in said, said)

            # ---------- ?dat= ----------
            go(K, "/tien-bo?dat=do:music", 1200)
            check("?dat=: vào thẳng chế độ bày, cầm sẵn món", room.get_attribute("data-mode") == "bay" and item(K, "do:music").get_attribute("aria-pressed") == "true" and "Con đặt ở đâu?" in K.locator("section").inner_text())
            shot(K, "4-dat-390")
            spot(K, "ke-1").click(); K.wait_for_timeout(1200)
            check("?dat=: đặt xong thì gỡ tham số", K.url.endswith("/tien-bo") and spot(K, "ke-1").get_attribute("data-thing-ref") == "do:music" and room.get_attribute("data-mode") == "bay", K.url)
            go(K, "/tien-bo?dat=do:banh-may", 1200); done(K)
            check("?dat=: bấm Xong cũng gỡ tham số", K.url.endswith("/tien-bo"), K.url)

            # ---------- lưu hỏng ----------
            K.route("**/api/companion/room", lambda r: r.fulfill(status=500, content_type="application/json", body='{"error":{"code":"internal","message":"x"}}') if r.request.method == "PUT" else r.fallback())
            open_edit(K); tab(K, "tuong"); K.locator("[data-option=la]").click(); K.wait_for_timeout(1500)
            check("Lưu hỏng thì báo gọn", "Chưa lưu được" in K.locator("section").inner_text())
            K.unroute("**/api/companion/room")
            K.locator("[data-option=hong]").click(); K.wait_for_timeout(1500)
            check("Đổi lại thì lưu được", server()["wall"] == "hong" and "Chưa lưu được" not in K.locator("section").inner_text())
            done(K)

            # ---------- thư ----------
            assert api(pc, "POST", f"/api/journal/{kid_id}", {"text": "Tối nay cả nhà đọc truyện.", "aspect": "quan_he", "topic": None, "marker": "thuong", "visibility": "shared", "happened_on": date.today().isoformat()})[0] == 201
            go(K, wait=1500)
            label = K.locator("a[data-thing=mail]").inner_text()
            check("Thư mới: phong bì ló ra, cờ dựng, không số", K.locator("a [data-peek]").count() == 1 and K.locator("a [data-flag=up]").count() == 1 and "có thư mới" in label and not re.search(r"\d", label), label)
            shot(K, "5-co-thu-390")
            K.locator("a[data-thing=shelf]").focus(); K.keyboard.press("Enter"); K.wait_for_url("**/tien-bo/vuon", timeout=90000)
            check("Kệ của tớ mở /tien-bo/vuon", True)

            # ---------- 360, 820, 1280, 200% ----------
            for w, hh in ((360, 640), (820, 1180), (1280, 800)):
                K.set_viewport_size({"width": w, "height": hh})
                go(K)
                sc = K.locator("[data-scene]").bounding_box()
                check(f"{w}×{hh} ngắm: không tràn, nút ≥ 48", overflow(K) <= 1 and not small(K), f"{sc['width']:.0f}×{sc['height']:.0f} {small(K)[:4]}")
                if w == 1280:
                    end = K.get_by_role("button", name="Bày phòng").bounding_box()
                    check("1280: phòng ngang chiếm bề ngang, không phải thẻ dọc", K.locator("[data-scene=ngang]").count() == 1 and sc["width"] >= 850 and end["y"] + end["height"] <= hh, f"{sc['width']:.0f}, đáy nút {end['y'] + end['height']:.0f}")
                shot(K, f"2-da-bay-{w}")
                open_edit(K); tab(K, "do")
                sc = K.locator("[data-scene]").bounding_box()
                check(f"{w}×{hh} bày: phòng trọn trong màn, không tràn", overflow(K) <= 1 and sc["y"] >= 0 and sc["y"] + sc["height"] <= hh + 1, f"{sc['width']:.0f}×{sc['height']:.0f}")
                check(f"{w}×{hh} bày: vùng chạm ≥ 48", not small(K), str(small(K)[:5]))
                xong = K.get_by_role("button", name="Xong", exact=True).bounding_box()
                check(f"{w}×{hh} bày: thấy nút Xong", xong["y"] >= 0 and xong["y"] + xong["height"] <= hh)
                if w == 1280:
                    check("1280: khay bên phải", K.locator("section").bounding_box()["x"] >= sc["x"] + sc["width"])
                shot(K, f"3-bay-{w}")
                done(K)

            K.set_viewport_size({"width": 360, "height": 780}); K.emulate_media(reduced_motion="reduce")
            go(K)
            K.evaluate("document.documentElement.style.fontSize = '200%'"); K.wait_for_timeout(800)
            check("360 chữ 200%: danh sách dưới bức vẽ, không tràn", room.get_attribute("data-room") == "list" and overflow(K) <= 1 and not small(K), f"{overflow(K)} {small(K)[:4]}")
            K.screenshot(path=os.path.join(OUT, "6-200-ngam.png"), full_page=True)
            open_edit(K); tab(K, "do")
            spot(K, "ke-1").click(); item(K, "do:bach-tuoc").click(); K.wait_for_timeout(1200)
            check("360 chữ 200%: vẫn bày được, không tràn", server()["spots"].get("ke-1") == "do:bach-tuoc" and overflow(K) <= 1, f"{overflow(K)}")
            K.screenshot(path=os.path.join(OUT, "6-200-bay.png"))
            check("Giảm chuyển động: không có hoạt ảnh trong phòng", K.evaluate("[...document.querySelectorAll('[data-room] *')].every(e => getComputedStyle(e).animationName === 'none')"))

            # ---------- chưa bật quyền nhớ ----------
            _, acc2 = child("Na", ["guidance"])
            nc = signin(acc2)
            N = nc.new_page()
            puts = []
            N.on("request", lambda r: puts.append(r.url) if r.method == "PUT" else None)
            go(N)
            check("Chưa bật sổ: không có Thư, vẫn có Kệ", N.locator("[data-thing=mail]").count() == 0 and N.locator("a[data-thing=shelf]").count() == 1)
            shot(N, "1c-ngay1-khong-so-390")
            N.set_viewport_size({"width": 1280, "height": 800}); go(N)
            check("1280 ngày đầu: phòng ngang", N.locator("[data-scene=ngang]").count() == 1 and overflow(N) <= 1)
            shot(N, "1-ngay1-1280")
            N.set_viewport_size({"width": 390, "height": 844}); go(N)
            open_edit(N)
            check("Chưa bật nhớ: một dòng nhắc", "Đóng máy là mình quên. Nhờ ba mẹ bật nhớ nhé." in N.locator("section").inner_text())
            N.locator("[data-option=troi]").click(); tab(N, "lac"); N.locator("[data-option=mu]").click()
            tab(N, "do"); spot(N, "san-1").click(); item(N, "do:khung-long").click()
            shot(N, "3-bay-chua-nho-390")
            done(N); go(N)
            check("Chưa bật nhớ: tải lại trong tab vẫn còn, không ghi lên máy chủ", look(N)[0] == "troi" and look(N)[3] == "mu" and N.locator("button[data-spot=san-1]").count() == 1 and not puts, str(look(N)))
            check("Không lỗi trang", not errors, "; ".join(errors[:3]))
            b.close()
    finally:
        stop_server(srv)
    fails = results.count(False)
    print(f"\n{len(results) - fails}/{len(results)} đạt. Ảnh ở {OUT}")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
