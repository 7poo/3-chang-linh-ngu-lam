"""
Vòng 31C: Kể chuyện từng bước, câu mở sẵn, ba cách nhỏ sau Mệt/Buồn/Lo, câu nêu đúng việc ở vườn, và vòng
"con kể -> ba mẹ thấy dòng nhắc -> đáp -> dòng biến mất -> con có thư mới". Dữ liệu GIẢ từ `npm run seed:demo`.
Chạy từ web/ sau `npm run build`:  PYTHONUTF8=1 LAC_DIST_DIR=.next-c python e2e/ke_tung_buoc.e2e.py
Tự seed, mở `next start` cổng 3551 rồi tắt đúng tiến trình đó. LAC_E2E_OUT để giữ ảnh.
"""
import datetime, json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright

PORT = 3551
BASE = f"http://localhost:{PORT}"
WEB = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
OUT = os.environ.get("LAC_E2E_OUT") or tempfile.mkdtemp(prefix="lac-ke-shots-")
CHILD = "demo-child"
TODAY = datetime.date.today()
ZOOM = "html { font-size: 200% !important; } body { font-size: 2rem !important; }"
results, errors = [], []


def check(name, ok, detail=""):
    results.append(bool(ok))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def start_server():
    db = os.path.join(tempfile.mkdtemp(prefix="lac-ke-"), "e2e.sqlite")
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


def shot(page, name):
    page.wait_for_timeout(300)
    page.screenshot(path=os.path.join(OUT, name + ".png"))


def layout_ok(page, tag):
    over = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    check(f"{tag}: không tràn ngang", over <= 1, f"{over}px")
    small = page.evaluate("""() => [...document.querySelectorAll('[data-mood-card] button, [data-mood-card] textarea, [data-calm] a, [data-calm] button, [data-untold]')].filter((e) => {
      const r = e.getBoundingClientRect(); return r.width > 0 && (r.width < 47.5 || r.height < 47.5);
    }).map((e) => (e.innerText || e.tagName).slice(0, 24))""")
    check(f"{tag}: vùng chạm từ 48px", not small, ", ".join(small[:5]))


def main():
    srv = start_server()
    os.makedirs(OUT, exist_ok=True)
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()

            def context(width=390):
                c = b.new_context(viewport={"width": width, "height": 844})
                c.on("page", lambda p: p.on("pageerror", lambda e: errors.append(str(e))))
                return c

            kid_ctx, parent_ctx = context(), context()
            assert api(kid_ctx, "POST", "/api/auth/child-login", {"login": "demo-be", "pin": "1357"})[0] in (200, 201)
            assert api(parent_ctx, "POST", "/api/auth/login", {"login": "demo-phuhuynh", "pin": "246810"})[0] in (200, 201)
            mine = lambda: api(kid_ctx, "GET", "/api/journal/mine")[1]
            kid = kid_ctx.new_page()
            writes = []
            kid.on("request", lambda r: writes.append(r.url.replace(BASE, "")) if r.method != "GET" else None)

            def open_tell(zoom=False):
                kid.goto(BASE + "/tien-bo/ke"); kid.locator("[data-mood-card]").wait_for(timeout=60000); kid.wait_for_load_state("networkidle")
                if zoom:
                    kid.add_style_tag(content=ZOOM)
                kid.wait_for_timeout(500)

            open_tell()
            card = kid.locator("[data-mood-card]")
            box = card.locator("textarea")
            nxt = card.locator("[data-next]")
            send = card.get_by_role("button", name="Gửi", exact=True)
            check("Bước 1: một câu hỏi, sáu khuôn mặt lớn, chưa có chủ đề hay ô viết", card.locator("[data-ask]").all_inner_texts() == ["Hôm nay con thấy thế nào?"] and card.locator("[data-pick]").count() == 6 and all(x.bounding_box()["height"] >= 96 for x in card.locator("[data-pick]").all()) and card.locator("[data-aspect]").count() == 0 and box.count() == 0)
            layout_ok(kid, "bước 1")
            shot(kid, "c01-khuon-mat")
            card.locator("[data-pick=vui]").click()
            check("Chọn mặt: gửi luôn được, cạnh đó 'Ba mẹ sẽ đọc được'", send.is_enabled() and "Ba mẹ sẽ đọc được" in card.inner_text() and nxt.inner_text() == "Kể thêm")
            shot(kid, "c02-da-chon-mat")
            nxt.click()
            check("Bước 2: sáu chủ đề có hình, tiêu điểm ở câu hỏi, bỏ qua được", card.locator("[data-aspect] img").count() == 6 and kid.evaluate("document.activeElement.innerText") == "Chuyện về gì?" and nxt.inner_text() == "Bỏ qua")
            layout_ok(kid, "bước 2")
            shot(kid, "c03-chu-de")
            card.locator("[data-aspect=hoc_tap]").click()
            openers = card.locator("[data-opener]")
            check("Bước 3: 2-3 câu mở theo chủ đề", 2 <= openers.count() <= 3 and openers.first.inner_text() == "Hôm nay ở lớp, tớ…", str(openers.all_inner_texts()))
            openers.first.click()
            check("Chạm câu mở: chữ hiện sẵn, con trỏ ở cuối", box.input_value() == "Hôm nay ở lớp, tớ " and kid.evaluate("document.activeElement.tagName === 'TEXTAREA' && document.activeElement.selectionStart === document.activeElement.value.length"))
            check("Chỉ có câu mở: báo chỉ gửi khuôn mặt", "chỉ gửi khuôn mặt" in card.inner_text())
            shot(kid, "c04-cau-mo")
            kid.keyboard.type("được đọc thơ.")
            check("Đang viết: ẩn thanh tab", kid.evaluate("document.documentElement.dataset.focus") == "1")
            back = kid.get_by_role("button", name="Quay lại")
            back.click(); back.click()
            check("Quay lại bước đầu: mặt còn chọn, nói rõ sẽ gửi cả chữ", card.locator("[data-picked=vui]").count() == 1 and "Gửi cả chữ" in card.inner_text() and kid.evaluate("document.documentElement.dataset.focus") is None)
            nxt.click(); card.locator("[data-aspect=hoc_tap]").click()
            story = "Hôm nay ở lớp, tớ được đọc thơ."
            check("Quay lại rồi tới: không mất chữ", box.input_value() == story)
            layout_ok(kid, "bước 3")
            shot(kid, "c05-viet")
            send.click(); card.get_by_text("Đã gửi cho ba mẹ.").wait_for(timeout=30000)
            entry = next((e for e in mine()["entries"] if e["text"] == story), None)
            check("Máy chủ lưu đúng chuyện, mảng và mặt; trang vở về bước đầu", bool(entry) and entry["aspect"] == "hoc_tap" and entry["mood"] == "vui" and card.get_attribute("data-step") == "mood")

            # chỉ câu mở, không chọn mặt: không gửi được
            open_tell(); nxt.click(); nxt.click()
            openers.first.click(); writes.clear()
            check("Chỉ câu mở, không mặt: chưa có nút Gửi", send.count() == 0 and "Viết thêm" in card.inner_text())
            box.press("Enter"); kid.wait_for_timeout(300)
            check("Không có yêu cầu nào đi", not writes, str(writes))

            # ---------- sau Lo: ba cách nhỏ ----------
            open_tell()
            card.locator("[data-pick=lo]").click(); send.click()
            calm = kid.locator("[data-calm]"); calm.wait_for(timeout=30000)
            layout_ok(kid, "mời sau Lo")
            shot(kid, "c06-sau-lo")
            writes.clear()
            calm.get_by_role("button", name="Uống ngụm nước").click(); kid.wait_for_timeout(500)
            stored = kid.evaluate("JSON.stringify([{...localStorage}, {...sessionStorage}])")
            check("Uống nước: chỉ một câu ngắn, không gửi và không ghi lại", "con đi nhé" in calm.inner_text() and not writes and "nước" not in stored, str(writes))
            check("Tìm người lớn vẫn còn", calm.get_by_role("link", name="Tìm người lớn").count() == 1)
            calm.get_by_role("button", name="Để sau").click()
            check("Để sau: trang vở trở lại", card.locator("[data-pick]").count() == 6 and calm.count() == 0)

            kid.set_viewport_size({"width": 360, "height": 780})
            open_tell(zoom=True)
            layout_ok(kid, "360 chữ 200% bước 1"); shot(kid, "c07-360-200")
            card.locator("[data-pick=met]").click(); nxt.click(); layout_ok(kid, "360 chữ 200% bước 2")
            card.locator("[data-aspect=ki_nang]").click(); layout_ok(kid, "360 chữ 200% bước 3")
            send.click(); calm.wait_for(timeout=30000); layout_ok(kid, "360 chữ 200% mời")
            kid.set_viewport_size({"width": 390, "height": 844})

            # ---------- vườn ----------
            kid.goto(BASE + "/tien-bo/vuon"); praise = kid.locator("[data-praise]"); praise.wait_for(timeout=60000); kid.wait_for_timeout(800)
            said = praise.inner_text()
            check("Vườn: một câu nêu đúng một việc có thật, không đếm", re.match(r"(Hôm nay|Hôm qua|Hôm \d\d/\d\d) con ", said) is not None and "nhiều thứ" not in said and said.count(".") == 1, said)
            tiles = kid.locator("ol[aria-label='Kệ của tớ'] button")
            check("Mọi biểu tượng có nhãn cho trình đọc màn hình", all(x.get_attribute("aria-label") for x in tiles.all()))
            shot(kid, "c08-vuon")

            # ---------- ba mẹ thấy dòng nhắc ----------
            # Dọn mọi chuyện con kể chưa đáp trừ chuyện vừa gửi, để thấy dòng biến mất khi đáp.
            for e in mine()["entries"]:
                if e["author"] == "child" and e["id"] != entry["id"]:
                    api(kid_ctx, "DELETE", f"/api/journal/entries/{e['id']}")
            api(kid_ctx, "POST", "/api/journal/mine/seen")
            par = parent_ctx.new_page()
            par.goto(BASE + "/phu-huynh/dang-nhap")
            par.locator("input[type=password]").first.wait_for(timeout=60000); par.wait_for_timeout(1200)
            par.locator("input").first.fill("demo-phuhuynh"); par.locator("input[type=password]").first.fill("246810")
            par.get_by_role("button", name="Đăng nhập").last.click()
            par.wait_for_url("**/phu-huynh", timeout=60000); par.wait_for_timeout(1000)
            par.goto(BASE + "/phu-huynh/tien-bo")
            line = par.locator("[data-untold]"); line.wait_for(timeout=60000); par.wait_for_timeout(800)
            check("Ba mẹ: một dòng nhẹ, không số, dẫn tới đúng chuyện", line.get_attribute("data-untold") == entry["id"] and "Con vừa kể một chuyện" in line.inner_text() and not re.search(r"\d", line.inner_text()))
            layout_ok(par, "dòng nhắc")
            shot(par, "c09-ba-me-dong-nhac")
            line.click()
            bubble = par.locator(f"li[data-entry='{entry['id']}']"); bubble.wait_for(timeout=60000); par.wait_for_timeout(1000)
            check("Bấm dòng: tới trang ngày, tiêu điểm đúng chuyện đó", "xem=ngay" in par.url and par.evaluate("document.activeElement.getAttribute('data-entry')") == entry["id"])
            shot(par, "c10-toi-chuyen")
            bubble.locator("button[data-reply=thuong]").click()
            line.wait_for(state="detached", timeout=30000)
            check("Đáp xong: dòng biến mất", line.count() == 0)
            check("Bé có thư mới", mine()["hasNewMail"] is True)
            kid.goto(BASE + "/tien-bo/thu"); kid.locator("[data-mail]").first.wait_for(timeout=60000); kid.wait_for_timeout(800)
            body = kid.inner_text("body")
            check("Bé thấy lời đáp, không thấy dòng nhắc của ba mẹ", "Ba mẹ thương con" in body and "Con vừa kể một chuyện" not in body)
            shot(kid, "c11-be-thu")
            old = (TODAY - datetime.timedelta(days=1)).isoformat()
            bubble.locator("button[data-reply=thuong]").click()
            line.wait_for(timeout=30000)
            check("Bỏ lời đáp: dòng hiện lại", line.count() == 1)
            api(kid_ctx, "DELETE", f"/api/journal/entries/{entry['id']}")
            par.goto(BASE + "/phu-huynh/tien-bo"); par.locator("[data-scene]").first.wait_for(timeout=60000); par.wait_for_timeout(1200)
            check("Không còn chuyện chưa đáp: không có dòng", line.count() == 0)

            st, _ = api(kid_ctx, "POST", "/api/journal/mine", {"kind": "mood", "mood": "vui"})
            assert st in (200, 201)
            st, _ = api(parent_ctx, "PATCH", f"/api/consent/{CHILD}", {"purpose": "growth_journal", "status": "revoked", "policy_version": "p0.1"})
            par.goto(BASE + "/phu-huynh/tien-bo"); par.locator("[data-journal-off]").wait_for(timeout=60000); par.wait_for_timeout(1000)
            check("Tắt Sổ lớn lên: không có dòng nhắc", st == 200 and line.count() == 0)
            check("Không lỗi trang", not errors, " | ".join(errors[:3]))
            b.close()
    finally:
        stop_server(srv)
    print(f"\n{sum(results)}/{len(results)} đạt · ảnh ở {OUT}")
    sys.exit(0 if all(results) else 1)


if __name__ == "__main__":
    main()
