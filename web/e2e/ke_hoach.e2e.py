"""
docs/31 B, C: kế hoạch "Khi… thì…", màn Việc không đếm như điểm, loại đã thích đi trước, "Tìm việc để thử".
Trình duyệt thật, máy chủ thật, CSDL tạm, dữ liệu GIẢ. Chạy từ web/ sau `npm run build` (cùng LAC_DIST_DIR):
  python e2e/ke_hoach.e2e.py        (cổng 3541; LAC_E2E_OUT để giữ ảnh)
"""
import json, os, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import date
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from _wordcount import count_words, HEIGHT_JS

PORT = 3541
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
OUT = os.environ.get("LAC_E2E_OUT") or tempfile.mkdtemp(prefix="lac-kh-")
os.makedirs(OUT, exist_ok=True)
results = []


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


def shot(page, name):
    page.screenshot(path=os.path.join(OUT, name + ".png"), full_page=True)


def small_targets(page, sel):
    return page.locator(sel).evaluate_all("els => els.filter(e => e.checkVisibility()).map(e => e.getBoundingClientRect()).filter(r => r.width < 48 || r.height < 48).length")


def overflow(page):
    return page.evaluate("document.documentElement.scrollWidth - window.innerWidth")


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            size = {"width": 390, "height": 844}
            pc = b.new_context(viewport=size, locale="vi-VN")
            login = "kh" + secrets.token_hex(4)
            assert api(pc, "POST", "/api/auth/register", {"login": login, "pin": "123456", "familyName": "Nhà hẹn"})[0] == 201
            kid_id = api(pc, "POST", "/api/family/children", {"nickname": "Ann", "age": 9})[1]["child"]["id"]
            for p in ("guidance", "growth_journal"):
                assert api(pc, "PATCH", f"/api/consent/{kid_id}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})[0] == 200
            acc = api(pc, "POST", f"/api/family/children/{kid_id}/account", {"sessionMinutes": 60})[1]
            kc = b.new_context(viewport=size, locale="vi-VN")
            assert api(kc, "POST", "/api/auth/child-login", {"login": acc["login"], "pin": acc["pin"]})[0] in (200, 201)
            K = kc.new_page()
            errors = []
            K.on("pageerror", lambda e: errors.append(str(e)))

            def give(title):
                st, t = api(pc, "POST", "/api/tasks", {"child_id": kid_id, "title": title, "kind": "hoc", "due_date": date.today().isoformat(), "assign": True, "steps": ["Mở vở", "Làm bài"]}, key())
                assert st == 201, (st, t)
                return t["id"]

            def get(tid):
                return api(kc, "GET", f"/api/tasks/{tid}")[1]

            math, read = give("Ôn bảng nhân"), give("Đọc một truyện")

            # ---------- trang việc chưa bắt đầu: chọn, đổi, bỏ ----------
            go(K, f"/viec-hom-nay/{math}")
            chips = K.locator("button[data-plan]")
            later = K.get_by_role("button", name="Hẹn lúc khác")
            check("Trang việc: bắt đầu được mà không cần chọn giờ; chỉ có một nút 'Hẹn lúc khác'",
                  chips.count() == 0 and later.count() == 1 and K.get_by_role("button", name="Bắt đầu", exact=True).is_enabled())
            later.click(); K.wait_for_timeout(300)
            check("Màn hẹn: tiêu điểm tới câu hỏi, sáu thời điểm có hình, nút >= 48px",
                  K.evaluate("document.activeElement.innerText") == "Con làm lúc nào?" and chips.count() == 6 and K.locator("button[data-plan] img").count() == 6 and small_targets(K, "button[data-plan]") == 0)
            shot(K, "1-chon-luc")
            K.locator("button[data-plan=after_dinner]").focus(); K.keyboard.press("Enter")
            line = K.get_by_test_id("plan-line"); line.wait_for(timeout=10000); K.wait_for_timeout(300)
            check("Bàn phím: chọn 'Ăn tối xong' thành câu, lưu ở máy chủ, tiêu điểm tới 'Đổi lúc khác'",
                  line.inner_text().strip() == "Khi ăn tối xong, thì tớ ôn bảng nhân." and get(math)["plan"] == "after_dinner" and K.evaluate("document.activeElement.getAttribute('aria-label')") == "Đổi lúc khác", line.inner_text())
            shot(K, "2-da-hen")
            K.get_by_role("button", name="Đổi lúc khác").click(); K.locator("button[data-plan=after_bath]").click(); K.wait_for_timeout(900)
            check("Đổi được", get(math)["plan"] == "after_bath" and "Khi tắm xong" in K.get_by_test_id("plan-line").inner_text())
            K.get_by_role("button", name="Bỏ kế hoạch").click(); K.wait_for_timeout(900)
            check("Bỏ kế hoạch được, nút 'Hẹn lúc khác' hiện lại", "plan" not in get(math) and later.count() == 1 and K.get_by_test_id("plan-line").count() == 0)
            later.click(); K.locator("button[data-plan=after_dinner]").click(); K.wait_for_timeout(900)
            go(K, f"/viec-hom-nay/{read}")
            later.click(); K.locator("button[data-plan=after_school]").click(); K.wait_for_timeout(900)
            rest = give("Gấp chăn màn")

            # ---------- màn Việc ----------
            go(K, "/viec-hom-nay", 1300)
            text = K.inner_text("main")
            top = K.get_by_test_id("today-top")
            rows = K.locator("main ul li a[href^='/viec-hom-nay/tsk_']").evaluate_all("els => els.filter(e => e.checkVisibility()).map(e => e.getAttribute('href').split('/').pop())")
            check("Không còn đếm kiểu '1/3 việc'", "/3 việc" not in text and K.locator("main [aria-label*='trên 3 việc']").count() == 0, text[:120].replace("\n", " "))
            check("Việc kế tiếp là việc hẹn sớm nhất, kèm câu 'Khi…'", top.get_attribute("href").endswith(read) and "Khi đi học về, thì tớ đọc một truyện." in top.inner_text())
            check("Các việc còn lại: đã hẹn trước, chưa hẹn sau", rows == [read, math, rest], str(rows))
            n, h = count_words(K)["ui_words"], K.evaluate(HEIGHT_JS)
            check("Ngân sách Việc: <= 50 từ, <= 1050px", n <= 50 and h <= 1050, f"{n} từ, {h}px")
            shot(K, "3-man-viec")

            # ---------- ba mẹ ----------
            P = pc.new_page()
            go(P, "/phu-huynh/dang-nhap")
            P.locator("input").first.fill(login); P.locator("input[type=password]").first.fill("123456")
            P.get_by_role("button", name="Đăng nhập").last.click(); P.wait_for_timeout(2500)
            go(P, f"/phu-huynh/viec/{math}", 1500)
            tx = P.inner_text("main")
            check("Ba mẹ thấy câu kế hoạch, không 'Quá hạn', không nhật ký đổi giờ",
                  "Kế hoạch của con: “Khi ăn tối xong, thì tớ ôn bảng nhân.”" in tx and "Quá hạn" not in tx and "set_plan" not in tx and "Con chọn lúc làm" not in tx, tx[:200].replace("\n", " "))
            shot(P, "4-ba-me")
            P.close()
            assert api(kc, "POST", "/api/auth/child-login", {"login": acc["login"], "pin": acc["pin"]})[0] in (200, 201)

            # ---------- loại đã thích đi trước, chọn kèm thời điểm ----------
            st, lego = api(kc, "POST", "/api/tasks/self", {"template_id": "quet-nha"}, key()); assert st == 201, lego
            def act(tid, body):
                return api(kc, "POST", f"/api/tasks/{tid}/actions", {**body, "expected_version": get(tid)["version"], "client_action_id": secrets.token_hex(8)})
            assert act(lego["id"], {"action": "start"})[0] == 200
            for s in lego["steps"]:
                assert api(kc, "POST", f"/api/tasks/{lego['id']}/steps/{s['id']}/actions", {"action": "mark_step_done", "expected_version": get(lego["id"])["version"], "client_action_id": secrets.token_hex(8)})[0] == 200
            assert act(lego["id"], {"action": "child_report_done"})[0] == 200
            assert api(kc, "PUT", f"/api/tasks/{lego['id']}/like", {"liked": True})[0] == 200
            go(K, "/viec-hom-nay/tu-chon", 1300)
            cards = K.locator("[data-card]")
            check("Loại đã thích (Việc nhà) đứng đầu trong bốn thẻ, vẫn có loại khác",
                  cards.count() == 4 and "viec_nha" in cards.first.get_attribute("class") and len({c.split("_", 1)[0] for c in cards.locator("img").evaluate_all("els => els.map(e => e.alt)")}) >= 2,
                  cards.first.inner_text())
            cards.first.click(); K.wait_for_timeout(400)
            check("Mở thẻ: không chọn giờ ở đây, chưa tạo việc", K.locator("button[data-plan]").count() == 0 and K.get_by_role("button", name="Tớ làm việc này").count() == 1)
            K.get_by_role("button", name="Tớ làm việc này").click()
            K.wait_for_url(lambda u: "/viec-hom-nay/tsk_" in u, timeout=15000); K.wait_for_load_state("networkidle"); K.wait_for_timeout(900)
            own = K.url.rsplit("/", 1)[-1]
            check("Nhận việc chưa kèm kế hoạch", "plan" not in get(own))
            later.click(); K.locator("button[data-plan=weekend]").click(); K.wait_for_timeout(900)
            check("Hẹn ở trang của việc", get(own)["plan"] == "weekend" and "Khi tới cuối tuần" in K.get_by_test_id("plan-line").inner_text())
            shot(K, "5-tu-chon-hen")
            go(K, "/viec-hom-nay/tu-chon?loai=doc")
            check("?loai= hợp lệ thì lọc đúng loại", K.locator("[data-card].x, [data-card]").count() >= 1 and all("doc" in c for c in K.locator("[data-card]").evaluate_all("els => els.map(e => e.className)")))
            go(K, "/viec-hom-nay/tu-chon?loai=%3Cscript%3E")
            check("?loai= lạ thì coi như không lọc", K.locator("[data-card]").count() == 4 and K.get_by_role("button", name="Xem tất cả").count() == 0)

            # ---------- Nhìn lại, Điều tớ thích ----------
            st, d = api(kc, "POST", "/api/journal/mine", {"kind": "reflection", "try": "Con muốn trồng cây đậu."}, key())
            assert st in (200, 201), (st, d)
            go(K, "/tien-bo/nhin-lai", 1300)
            seek = K.get_by_role("link", name="Tìm việc để thử")
            n, h = count_words(K)["ui_words"], K.evaluate(HEIGHT_JS)
            check("'Muốn thử' có nút 'Tìm việc để thử' (>= 48px), ngân sách 40 từ, 1100px", seek.count() == 1 and seek.bounding_box()["height"] >= 48 and n <= 40 and h <= 1100, f"{n} từ, {h}px")
            shot(K, "6-nhin-lai")
            seek.click(); K.wait_for_url(BASE + "/viec-hom-nay/tu-chon", timeout=15000)
            check("Dẫn tới Tự chọn việc, không lọc theo câu con viết", True)
            go(K, "/tien-bo/thich", 1300)
            item = K.locator("button[data-type=task]")  # docs/34: /tien-bo/thich là Kệ lọc "Tớ thích"
            item.first.click(); again = K.locator("[data-zoom] [data-again]")
            check("Kệ: việc đã thích là lối tới loại đó", item.count() == 1 and again.get_attribute("href") == "/viec-hom-nay/tu-chon?loai=viec_nha")
            K.keyboard.press("Escape")
            shot(K, "7-thich")

            # ---------- 360px, chữ 200%, giảm chuyển động ----------
            K.set_viewport_size({"width": 360, "height": 780}); K.emulate_media(reduced_motion="reduce")
            for path in ("/viec-hom-nay", f"/viec-hom-nay/{rest}", "/viec-hom-nay/tu-chon", "/tien-bo/nhin-lai", "/tien-bo/thich"):
                go(K, path, 700)
                check(f"360px {path}: không tràn ngang", overflow(K) <= 1, str(overflow(K)))
                K.evaluate("document.documentElement.style.fontSize = '200%'"); K.wait_for_timeout(500)
                check(f"360px chữ 200% {path}: không tràn ngang", overflow(K) <= 1, str(overflow(K)))
                if path.endswith(rest) or path == "/viec-hom-nay":
                    shot(K, "8-200-" + ("chi-tiet" if path.endswith(rest) else "viec"))
            check("Không lỗi trang", not errors, "; ".join(errors[:3]))
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh ở {OUT}")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
