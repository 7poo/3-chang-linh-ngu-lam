"""
docs/31 phần C: Nhà theo buổi (đúng một việc nổi bật) và Soạn cặp theo thời khóa biểu. Đồng hồ trình duyệt được ghim theo giờ Việt Nam.
  PYTHONUTF8=1 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/nha_soan_cap.e2e.py
Tự mở `next start` cổng 3531 (theo LAC_DIST_DIR nếu có). Ảnh ở LAC_E2E_OUT. Dữ liệu giả.
"""
import json, os, secrets, subprocess, sys, tempfile, time, urllib.request
from datetime import datetime, timedelta, timezone
from playwright.sync_api import sync_playwright
from _wordcount import count_words, HEIGHT_JS

PORT = 3531
BASE = f"http://localhost:{PORT}"
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, ".."))
OUT = os.environ.get("LAC_E2E_OUT") or tempfile.mkdtemp(prefix="lac-nha-")
os.makedirs(OUT, exist_ok=True)
VN = timezone(timedelta(hours=7))
TODAY = datetime.now(VN).date()
SUNDAY_NEXT = (TODAY + timedelta(days=1)).weekday() == 6
FULL = "Cặp ngày mai đủ đồ rồi."
results = []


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
    env = dict(os.environ, LAC_DB=os.path.join(tempfile.mkdtemp(prefix="lac-nha-db-"), "e2e.sqlite"), LAC_SESSION_SECRET=secrets.token_hex(32), NODE_ENV="production")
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


def key():
    return {"idempotency-key": "nha-" + secrets.token_hex(8)}


def go(page, path, hour, wait=900):
    page.clock.set_fixed_time(datetime(TODAY.year, TODAY.month, TODAY.day, hour, 0, tzinfo=VN))
    page.goto(BASE + path); page.wait_for_load_state("networkidle"); page.wait_for_timeout(wait)


def focus(page):
    """(loại khối nổi bật, số khối). Việc là thẻ lớn home-task khi không có home-focus."""
    big = page.get_by_test_id("home-focus")
    if big.count():
        return big.get_attribute("data-kind"), big.count()
    return "task", page.get_by_test_id("home-task").count()


def lanes(page):
    return [t.strip() for t in page.locator("main section[aria-label='Lối đi'] a").all_inner_texts()]


def shot(page, name):
    page.screenshot(path=os.path.join(OUT, name + ".png"), full_page=False)


def budget(page, name, words, height):
    w, h = count_words(page)["ui_words"], page.evaluate(HEIGHT_JS)
    check(f"{name}: {w} từ (<= {words}), cao {h}px (<= {height})", w <= words and h <= height)


def fits(page, name):
    over = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    small = page.evaluate("""() => [...document.querySelectorAll('main button, main a')].filter(e => e.checkVisibility() && !e.closest('header'))
        .filter(e => { const r = e.getBoundingClientRect(); return r.height < 47.5 || r.width < 47.5; }).map(e => e.textContent.trim().slice(0, 20))""")
    check(f"{name}: không tràn ngang, nút >= 48px", over <= 1 and not small, f"dư {over}px; nhỏ {small[:4]}")


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            cp = b.new_context()
            assert api(cp, "POST", "/api/auth/register", {"login": "nha" + secrets.token_hex(4), "pin": "123456", "familyName": "Nhà cặp"})[0] == 201
            kids = {}
            for nick, purposes in (("Ann", ["guidance", "growth_journal"]), ("Bo", ["guidance"])):
                cid = api(cp, "POST", "/api/family/children", {"nickname": nick, "age": 9})[1]["child"]["id"]
                for p in purposes:
                    assert api(cp, "PATCH", f"/api/consent/{cid}", {"purpose": p, "status": "granted", "policy_version": "p0.1"})[0] == 200
                acc = api(cp, "POST", f"/api/family/children/{cid}/account", {"sessionMinutes": 60})[1]
                cc = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN", timezone_id="Asia/Ho_Chi_Minh")
                assert api(cc, "POST", "/api/auth/child-login", {"login": acc["login"], "pin": acc["pin"]})[0] in (200, 201)
                kids[nick] = (cid, cc)
            (ann, ac), (bo, bc) = kids["Ann"], kids["Bo"]
            C, B = ac.new_page(), bc.new_page()
            errors = []
            for page in (C, B):
                page.on("pageerror", lambda e: errors.append(str(e)))

            def task(kid, title, kind="hoc"):
                st, t = api(cp, "POST", "/api/tasks", {"child_id": kid, "title": title, "kind": kind, "due_date": TODAY.isoformat(), "assign": True}, key())
                assert st == 201, (st, t)
                return t

            # ---------- Nhà khi chưa có việc ----------
            go(C, "/", 10)
            check("10 giờ, chưa có việc: nổi bật Hỏi bài, đúng một khối", focus(C) == ("ask", 1), str(focus(C)))
            check("Lối còn lại: Kể chuyện, Soạn cặp (lời rủ của Lạc chiếm một chỗ, docs/33)", lanes(C) == ["Kể chuyện", "Soạn cặp"], str(lanes(C)))
            adult = C.locator("main header").get_by_role("link", name="Tìm người lớn", exact=True)
            check("Giữ 'Lạc là AI' và 'Tìm người lớn' (biểu tượng ở đầu trang)", "Lạc là AI" in C.inner_text("main") and adult.count() == 1 and adult.is_visible() and adult.get_attribute("href") == "/gioi-thieu/nguoi-lon")
            budget(C, "Nhà ban ngày", 40, 844); shot(C, "nha-sang-hoi-bai")

            task(ann, "Đọc một trang truyện")
            go(C, "/", 10)
            check("10 giờ, có việc học: việc đó nổi bật, Hỏi bài chỉ còn ở tab", focus(C) == ("task", 1) and "Hỏi bài" not in lanes(C) and C.locator(".rail a[href='/hoi-bai']").is_visible(), f"{focus(C)} {lanes(C)}")
            check("Đang có việc mở: tối đa ba lối nhỏ, Tự chọn việc không ở Nhà", len(lanes(C)) <= 3 and "Tự chọn việc" not in lanes(C), str(lanes(C)))
            budget(C, "Nhà ban ngày có việc", 40, 844); shot(C, "nha-sang-viec")
            go(C, "/viec-hom-nay", 10)
            check("Đang có việc mở: Tự chọn việc nằm ở trang Việc", C.locator("main a[href='/viec-hom-nay/tu-chon']").count() == 1)

            go(C, "/", 19)
            row = C.get_by_test_id("home-task")
            check("19 giờ, cặp mai chưa xong: nổi bật Soạn cặp" if not SUNDAY_NEXT else "19 giờ, mai nghỉ: nổi bật Kể chuyện",
                  focus(C)[0] == ("tell" if SUNDAY_NEXT else "bag"), str(focus(C)))
            big = C.get_by_test_id("home-focus").bounding_box()
            check("Việc đang chờ thu thành một dòng nhỏ hơn, không mất", row.count() == 1 and row.bounding_box()["height"] < big["height"], str((row.bounding_box(), big)))
            check("Lối nhỏ thấp hơn khối nổi bật", all(a.bounding_box()["height"] < big["height"] for a in C.locator("main section[aria-label='Lối đi'] a").all()))
            budget(C, "Nhà buổi tối", 40, 844); shot(C, "nha-toi-cap")

            # ---------- Soạn cặp ----------
            if not SUNDAY_NEXT:
                go(C, "/chuan-bi-cap", 19)
                check("Chưa có thời khóa biểu: hỏi ngay, thấy môn, chưa có 'Xong', không 'Tập thử'", "Mai con học gì?" in C.inner_text("main") and C.get_by_role("button", name="Toán", exact=True).count() == 1
                      and C.get_by_role("button", name="Xong", exact=True).count() == 0 and C.get_by_role("button", name="Nghỉ học").count() == 1 and "Tập thử" not in C.inner_text("main"))
                budget(C, "Soạn cặp chưa chọn môn", 35, 844); shot(C, "cap-moi")
                check("Chọn môn bằng chạm, không có ô gõ chữ", C.locator("main input, main textarea").count() == 0)
                days = C.locator("[role=group][aria-label='Chọn thứ'] button")
                check("Lần đầu không có hàng chọn thứ", days.count() == 0)
                for s in ("Toán", "Tiếng Việt", "Thể dục"):
                    C.get_by_role("button", name=s, exact=True).click()
                fits(C, "Chọn môn 390"); shot(C, "cap-chon-mon")
                C.get_by_role("button", name="Xong", exact=True).click(); C.wait_for_timeout(900)
                items = C.locator("main section[aria-label='Cặp ngày mai'] button[aria-pressed]")
                names = [items.nth(i).get_attribute("aria-label") for i in range(items.count())]
                check("Đồ suy ra từ môn", names == ["Sách vở Toán", "Sách vở Tiếng Việt", "Giày", "Đồ thể dục", "Hộp bút", "Bình nước"], str(names))
                budget(C, "Soạn cặp đang soạn", 35, 1000); fits(C, "Soạn cặp 390"); shot(C, "cap-chua-soan")
                bag = C.get_by_test_id("bag")
                items.nth(0).click(); C.wait_for_timeout(400)
                check("Chạm món: món vào cặp", items.nth(0).get_attribute("aria-pressed") == "true" and bag.locator("img").count() == 1)
                items.nth(0).click(); C.wait_for_timeout(400)
                check("Chạm lại: lấy ra", items.nth(0).get_attribute("aria-pressed") == "false" and bag.locator("img").count() == 0)
                items.nth(0).focus(); C.keyboard.press("Space"); C.wait_for_timeout(300)
                check("Bàn phím: phím cách cho món vào cặp", items.nth(0).get_attribute("aria-pressed") == "true")
                for i in range(1, items.count() - 1):
                    items.nth(i).click()
                C.wait_for_timeout(900)
                check("Còn thiếu một món: chưa nói đủ", FULL not in C.inner_text("main"))
                shot(C, "cap-dang-soan")
                items.nth(items.count() - 1).click(); C.wait_for_timeout(900)
                check("Đủ đồ: nói đúng việc đã làm", C.get_by_role("status").filter(has_text=FULL).count() == 1)
                shot(C, "cap-du-do")
                check("Đủ đồ: có một nút to 'Về Nhà'", C.locator("main").get_by_role("link", name="Về Nhà").count() == 1)
                C.get_by_role("button", name="Sửa môn").click(); C.wait_for_timeout(300)
                check("'Sửa môn' có đủ Thứ 2 đến Thứ 7", days.count() == 6)
                st, saved = api(ac, "GET", "/api/bag")
                check("Máy chủ lưu môn và đồ đã soạn", st == 200 and len(saved["packed"]["items"]) == 6, str(saved))
                go(C, "/chuan-bi-cap", 19)
                check("Tải lại vẫn đủ đồ", FULL in C.inner_text("main"))
                go(C, "/", 19)
                check("Cặp xong, Sổ lớn lên bật: tối nổi bật Kể chuyện", focus(C) == ("tell", 1), str(focus(C)))
                check("Soạn cặp vẫn tìm thấy ở hàng lối nhỏ", "Soạn cặp" in lanes(C) and "Hỏi bài" not in lanes(C), str(lanes(C)))
                shot(C, "nha-toi-ke")

                C.set_viewport_size({"width": 360, "height": 780})
                for path in ("/", "/chuan-bi-cap"):
                    go(C, path, 19); fits(C, f"{path} 360")
                    C.evaluate("document.documentElement.style.fontSize = '200%'"); C.wait_for_timeout(400)
                    fits(C, f"{path} 360 chữ 200%"); shot(C, "200-" + (path.strip("/") or "nha"))
                C.set_viewport_size({"width": 390, "height": 844})

                # Bé khác trong cùng nhà không thấy gì của Ann; không Sổ lớn lên thì không mời kể.
                st, other = api(bc, "GET", "/api/bag?child_id=" + ann)
                check("Bo gửi child_id của Ann vẫn chỉ thấy cặp của mình", st == 200 and other == {"days": {}, "packed": None}, str(other))
                go(B, "/chuan-bi-cap", 19)
                B.get_by_role("button", name="Nghỉ học").click(); B.wait_for_timeout(900)
                check("Ngày mai không học thì nói vậy", "Ngày mai không học." in B.inner_text("main")); shot(B, "cap-nghi")
            go(B, "/", 19)
            check("Mai nghỉ, chưa bật Sổ lớn lên: tối quay về Hỏi bài, không Kể chuyện", focus(B) == ("ask", 1) and "Kể chuyện" not in lanes(B), f"{focus(B)} {lanes(B)}")

            # ---------- việc ba mẹ giao và việc đang dở ----------
            t = task(ann, "Soạn cặp cho ngày mai", "cap")
            go(C, "/chuan-bi-cap", 19)
            main_text = C.inner_text("main")
            check("Việc ba mẹ giao: nút ghi 'Soạn cặp', không 'Mở việc'", C.get_by_test_id("cap-today").count() == 1 and "Soạn cặp" in C.get_by_test_id("cap-today").inner_text() and "Mở việc" not in main_text)
            C.get_by_test_id("cap-today").click(); C.wait_for_url(f"**/viec-hom-nay/{t['id']}")
            C.get_by_role("button", name="Bắt đầu", exact=True).click(); C.wait_for_timeout(1200)
            for hour in (10, 19):
                go(C, "/", hour)
                check(f"{hour} giờ, đang làm dở: luôn ưu tiên việc đó", focus(C) == ("task", 1) and t["id"] in C.get_by_test_id("home-task").get_attribute("href"), str(focus(C)))
            check("Không lỗi trang", not errors, str(errors[:3]))
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt. Ảnh ở {OUT}")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
