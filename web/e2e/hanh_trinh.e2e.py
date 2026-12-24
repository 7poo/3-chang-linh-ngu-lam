"""
Kiểm trình duyệt "Hành trình của con" (docs/25, TB01–TB08). Dữ liệu GIẢ từ `npm run seed:demo` (CSDL tạm); ca "thử lại" dùng API giả (page.route).
Chạy từ web/ sau `LAC_DIST_DIR=.next-v npm run build`:
  LAC_DIST_DIR=.next-v PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/hanh_trinh.e2e.py
Tự seed CSDL tạm, mở `next start` cổng 3499 rồi tắt đúng tiến trình đó.
Có LAC_E2E_BASE thì dùng máy chủ đang chạy (phải dùng CSDL tạm vừa seed).
Ca (docs/27): bốn góc nhìn bốn dạng hình, mỗi mục ≤90 từ và ≤1300 px; tiêu đề, ≤70 từ, ≤950 px ở 390, 1 CTA chính, nút ≤3 từ, thẻ ghi nhận + nguồn, chi tiết (lượt/bước/bài, kết quả, gợi ý, thử lại, sinh hoạt),
"Chưa đủ thông tin" khi thiếu mã bài, dòng thời gian khi có, không từ cấm, hồ sơ Toán vẫn "Chưa đủ dữ liệu" (không bật luật), thu hồi quyền.
Từ docs/28, docs/29: màn đầu là cuốn sổ (tháng); bốn biểu đồ nằm trong môn Toán (MATH) và Kĩ năng (LIVING).
"""
import json, os, re, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright
from _wordcount import count_words

PORT = 3499
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.abspath(os.path.join(HERE, ".."))
LOGIN, PIN, CHILD = "demo-phuhuynh", "246810", "demo-child"
# docs/29 mục 9: đếm từ giao diện trong nội dung trang, không tính lời người dùng viết; số ngày trên lịch không phải từ.
BOOK_WORDS = r"""() => { const m = document.querySelector('main, .main').cloneNode(true); const w = document.createElement('div'); document.body.appendChild(w); w.appendChild(m);
  m.querySelectorAll('[data-user-text], .sr-only, select').forEach((e) => e.remove()); const t = m.innerText; w.remove(); return t.split(/\s+/).filter((x) => /\p{L}/u.test(x)).length; }"""
results = []
OPEN = "document.querySelectorAll('#lich-su-hanh-trinh details[data-fold]').forEach((d) => d.open = true)"
BOOK = "/phu-huynh/tien-bo"
MATH = BOOK + "?xem=thang&mang=hoc_tap&mon=lam-bai"
LIVING = BOOK + "?xem=thang&mang=ki_nang&mon=viec"


def history(page):
    page.get_by_role("button", name="Xem lịch sử").click(); page.wait_for_timeout(600); page.evaluate(OPEN); page.wait_for_timeout(200)


def fold(page, name):
    return page.locator(f"details[data-fold='{name}']").inner_text()


HEIGHT = "() => Math.max(document.documentElement.scrollHeight, ...Array.from(document.querySelectorAll('.main, main')).map(e => e.scrollHeight))"
FORBID = re.compile(r"chăm chỉ|kiên trì|lười|thông minh|giỏi|yếu|điểm tổng|xếp hạng|so với bạn|chẩn đoán|\bsai\b", re.I)


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def start_server():
    if os.environ.get("LAC_E2E_BASE"):  # máy chủ đã chạy sẵn (CSDL tạm đã seed): không seed, không mở thêm
        return None
    db = os.path.join(tempfile.mkdtemp(prefix="lac-hj-"), "e2e.sqlite")
    env = dict(os.environ, LAC_DB=db, LAC_SESSION_SECRET=secrets.token_hex(32))
    env.pop("NODE_ENV", None)
    subprocess.run("node scripts/seed-demo.ts", shell=True, cwd=WEB, env=env, check=True, stdout=subprocess.DEVNULL)
    env["NODE_ENV"] = "production"
    p = subprocess.Popen(f"npx next start -p {PORT}", shell=True, cwd=WEB, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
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


def api(ctx, method, path, body=None):
    r = ctx.request.fetch(BASE + path, method=method, data=json.dumps(body) if body is not None else None, headers={"content-type": "application/json"})
    try: data = r.json()
    except Exception: data = None
    return r.status, data


def go(page, path, wait=1500):
    page.goto(BASE + path); page.wait_for_load_state("networkidle"); page.wait_for_timeout(wait)


def login_if_needed(page):
    if page.locator("input[type=password]").count() == 0 and page.get_by_role("link", name="Nhập mã PIN").count():
        page.get_by_role("link", name="Nhập mã PIN").click(); page.wait_for_timeout(800)
    if page.locator("input[type=password]").count():
        page.locator("input").first.fill(LOGIN); page.locator("input[type=password]").first.fill(PIN)
        page.get_by_role("button", name="Đăng nhập").last.click(); page.wait_for_timeout(2500)


def mock(page, prof):
    page.unroute("**/api/learning/*/profile**")
    page.route("**/api/learning/*/profile**", lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(prof)))


def retry_profile(prof, with_keys):
    """Hồ sơ giả: một bài (A) làm hai lần ở bước CALC.ADD.D1: lần 1 chưa đúng, lần 2 đúng. Hôm nay."""
    import datetime
    day = datetime.date.today().isoformat()
    h1 = dict(observation_id="gia-1", local_day=day, indicator="x", first_try="incorrect", after_help="unobserved", support_level="none", source="valid_bank", counted=False)
    h2 = dict(observation_id="gia-2", local_day=day, indicator="x", first_try="correct", after_help="unobserved", support_level="none", source="valid_bank", counted=True)
    if with_keys: h1["item_key"] = "bai-A"; h2["item_key"] = "bai-A"
    t = dict(track_id="CALC.ADD.D1", status="insufficient_evidence", reason_code="not_validated", counts=dict(n=2, c=1, r=0, a=0), distinct_items=1, distinct_days=1,
             due_day=None, open_disputes=0, history=[h1, h2], excluded=[])
    return dict(prof, tracks=[t])


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            ctx = b.new_context(viewport={"width": 390, "height": 844})
            assert api(ctx, "POST", "/api/auth/login", {"login": LOGIN, "pin": PIN})[0] == 200
            _, prof = api(ctx, "GET", f"/api/learning/{CHILD}/profile?domain=math")
            page = ctx.new_page()
            go(page, "/phu-huynh/tien-bo", 2200); login_if_needed(page); go(page, "/phu-huynh/tien-bo", 2200)

            # ---------- TB01: màn đầu (cuốn sổ, docs/29) ----------
            h1 = page.locator("h1").first.inner_text()
            check("TB01 Tiêu đề 'Hành trình của [tên]', ≤6 từ", h1.startswith("Hành trình của ") and len(h1.split()) <= 6, h1)
            wc = page.evaluate(BOOK_WORDS)
            check("TB01 390x844: ≤90 từ UI ở Tháng (docs/29 mục 9)", wc <= 90, f"{wc} từ")
            check("docs/29: sáu ngăn mảng, mỗi ngăn một hình khác nhau; màn đầu không có biểu đồ Toán/việc", page.locator("[data-door]").count() == 6 and len(set(page.locator("[data-door]").evaluate_all("els => els.map((e) => e.querySelector('svg, img')?.outerHTML)"))) == 6 and page.locator("button[data-obs], [data-path], [data-branch]").count() == 0)
            check("TB01 Không có lối 'Xem lịch sử' trùng ở màn đầu", page.get_by_role("button", name="Xem lịch sử").count() == 0)
            body = page.inner_text("body")
            check("Không điểm tổng, nhãn tính cách, so sánh, chẩn đoán (màn đầu)", not FORBID.search(body))

            # ---------- bốn góc nhìn của docs/27, nay trong Toán và Kĩ năng ----------
            for key, url, title, section, chart, sel in [
                    ("study", MATH, "Kiến thức", "Đường dấu chân", "[data-mark]", "button[data-obs]"),
                    ("effort", MATH, "Khi gặp khó", "Sơ đồ nhánh", "[data-path], [data-branch]", "[data-path] button, [data-branch] button"),
                    ("living", LIVING, "Nếp tự lập", "Lịch việc", "[data-day]", "button[data-day]"),
                    ("balance", LIVING, "Cân bằng", "Bảng hình đếm", "[data-category]", "[data-category] button")]:
                go(page, url, 1800)
                page.get_by_role("group", name="Góc nhìn").get_by_role("button", name=title).click()
                page.locator(chart).first.wait_for()
                check(title + " đúng mục, đúng dạng hình, không tràn", page.locator(f"[aria-label='{section}']").count() == 1 and page.locator(chart).count() > 0 and page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"))
                dw, dh = count_words(page)["ui_words"] - 8, page.evaluate(HEIGHT)  # trừ 8 chữ thanh điều hướng
                check(title + ": nội dung ≤90 từ, ≤1300 px", dw <= 90 and dh <= 1300, f"{dw} từ {dh}px")
                target = page.locator(sel).first
                tb = target.bounding_box()
                check(title + ": dấu trên hình có vùng chạm ≥44 px", tb["width"] >= 44 and tb["height"] >= 44, str(tb))
                if key == "study":
                    href = page.locator("main a[href^='/phu-huynh/giao-viec']").first.get_attribute("href")
                    check("Giao việc từ Kiến thức mang câu việc điền sẵn, không tên con hay kết quả", href.startswith("/phu-huynh/giao-viec?viec=") and not re.search(r"DEMO|M%C3%ADt|%2F", href), href)
                target.click(); page.wait_for_timeout(300)
                dlg = page.locator("[role=dialog]")
                check(title + ": chạm hình mở đúng nguồn", dlg.count() == 1 and dlg.locator("li").count() >= 1)
                page.keyboard.press("Escape"); page.wait_for_timeout(200)
                back = page.get_by_role("button", name="Quay lại " + ("Học tập" if url == MATH else "Kĩ năng"))
                check(title + ": có nút quay lại trang mảng, ≥44 px", back.count() == 1 and back.bounding_box()["height"] >= 44)
            go(page, MATH, 1800)
            history(page)
            page.get_by_role("button", name="Hỏi chuyện con").click()
            check("Câu hỏi gợi chuyện, không thu âm", "không thu âm" in page.get_by_role("dialog").inner_text())
            page.keyboard.press("Escape")
            check("Nói một lần điều ứng dụng không thấy được", page.inner_text("main").count("Ứng dụng không thấy được cảm xúc") == 1)
            page.get_by_role("button", name="← Biểu đồ").click(); page.wait_for_timeout(300)
            check("TB01 Một lối vào lịch sử trong Toán: một 'Xem lịch sử'", page.get_by_role("button", name="Xem lịch sử").count() == 1)
            body = page.inner_text("body")
            check("Không điểm tổng, nhãn tính cách, so sánh, chẩn đoán", not FORBID.search(body))
            check("Hồ sơ Toán vẫn không kết luận năng lực (không 'Gần đây làm tốt', không bật luật)", "làm tốt" not in body and prof["rule"]["enabled"] is False)

            # ---------- chi tiết ----------
            go(page, MATH, 1800)
            check("Lịch sử: mọi nhóm gập lúc mở", page.locator("#open-history").count() == 1)
            page.get_by_role("button", name="Xem lịch sử").click(); page.wait_for_timeout(600)
            check("Lịch sử cũ vẫn còn (nhóm gập, chưa thấy lượt nào)", page.locator("details[class*=grp]").count() >= 1 and page.locator("#lich-su-hanh-trinh details[open]").count() == 0 and page.locator("details[class*=grp] article:visible").count() == 0)
            page.evaluate(OPEN); page.wait_for_timeout(200)
            panel = page.locator("#lich-su-hanh-trinh")
            check("TB02 Chi tiết tách 'Lượt hỏi bài hôm nay', 'Lần làm', 'Bài khác nhau'", all(x in fold(page, "counts") for x in ["Lượt hỏi bài hôm nay", "Lần làm", "Bài khác nhau"]))
            res = fold(page, "results")
            check("TB04 Kết quả: Tự làm / Có hỗ trợ / Chưa đúng, nút nguồn ≥44 px, không %", all(x in res for x in ["Tự làm", "Có hỗ trợ", "Chưa đúng"]) and "%" not in panel.inner_text()
                  and all(r.bounding_box()["height"] >= 44 for r in page.locator("details[data-fold='results'] button").all()) and page.locator("[data-track]").count() > 0)
            page.locator("[data-track] button").first.click(); page.wait_for_timeout(300)
            check("Nguồn theo dạng chỉ rõ lượt", page.locator("[role=dialog] li[data-obs]").count() > 0)
            page.keyboard.press("Escape"); page.wait_for_timeout(200)
            hp = fold(page, "help")
            check("TB03 Trước và sau hỗ trợ có khối riêng, không chữ 'đã nắm được' ngoài lời cảnh báo", "Trước và sau hỗ trợ" in hp and "đã nắm được" not in panel.inner_text().replace("chưa nói con đã nắm được", ""))
            sec = page.locator("details[data-fold='retry']"); st = sec.inner_text()
            m = re.search(r"Hiện (\d+) trong (\d+) nhóm", st)
            check("TB05 Dữ liệu demo (có mã bài, có bài lặp): danh sách mốc theo ngày, nêu đúng 'Hiện N trong M nhóm' và số dòng khớp; phạm vi '28 ngày'",
                  re.search(r"\d\d/\d\d: ", st) is not None and "Chưa đủ thông tin" not in st and "Chưa thấy lần làm lặp" not in st and "28 ngày gần nhất" in st and m is not None and int(m.group(1)) == min(5, int(m.group(2))) == sec.locator("ol > li").count(), st.replace("\n", " | ")[-200:])
            tm = panel.inner_text()
            go(page, LIVING, 1800)
            history(page)
            check("Ngày sinh hoạt có tên việc", page.locator("li[data-day] li").count() > 0)
            tl = panel.inner_text()
            check("TB06 Việc của con có mục riêng, không chữ 'không cần nhắc'", "Việc của con" in tl and "không cần nhắc" not in tl)
            check("Chi tiết: không từ cấm (Toán và sinh hoạt)", not FORBID.search(tl) and not FORBID.search(tm))
            check("Chi tiết: không tràn ngang", not page.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth + 1"))

            # ---------- TB05: có mã bài, làm lại hai lần ----------
            mock(page, retry_profile(prof, True))
            go(page, MATH, 1800)
            history(page)
            panel = page.locator("#lich-su-hanh-trinh"); t2 = panel.inner_text()
            check("TB05 Có mã bài: mốc 'dd/MM: chưa đúng' rồi 'dd/MM: đúng', không chữ 'Lần 1'", re.search(r"\d\d/\d\d: chưa đúng.*\d\d/\d\d: đúng", fold(page, "retry"), re.S) is not None and "Lần 1" not in t2 and "28 ngày gần nhất" in t2, t2.replace("\n", " | ")[:200])
            note = fold(page, "notes")
            check("TB07 Câu mẫu: 'Trong 1 bài, con đã sửa đúng chỗ từng vướng.'", "Trong 1 bài, con đã sửa đúng chỗ từng vướng." in note, note.replace("\n", " | "))
            page.locator("details[data-fold='notes']").get_by_role("button", name="Xem nguồn").first.click(); page.wait_for_timeout(400)
            check("TB08 Nguồn của lần thử lại mở đúng 2 lượt gốc", page.locator("[role=dialog] article").count() == 2, str(page.locator("[role=dialog] article").count()))
            page.keyboard.press("Escape"); page.wait_for_timeout(200)

            # ---------- TB05: không mã bài ----------
            mock(page, retry_profile(prof, False))
            go(page, MATH, 1800)
            history(page)
            t3 = page.locator("#lich-su-hanh-trinh").inner_text()
            check("TB05 Không có mã bài: 'Chưa đủ thông tin', không dòng 'Ghi nhận 1'", "Chưa đủ thông tin" in fold(page, "retry") and re.search(r"\d\d/\d\d: ", fold(page, "retry")) is None)
            check("TB05 Không mã bài: không câu 'làm lại'", "đã sửa đúng" not in page.inner_text("body"))

            # ---------- Vòng 32: dữ liệu hỗn hợp, đối chiếu ID nguồn, câu dài nhất ----------
            import datetime
            day = datetime.date.today().isoformat()
            def hist(oid, first, key, after="unobserved", support="none"):
                d = dict(observation_id=oid, local_day=day, indicator="x", first_try=first, after_help=after, support_level=support, source="valid_bank", counted=True)
                if key: d["item_key"] = key
                return d
            def trk(tid, hs): return dict(track_id=tid, status="insufficient_evidence", reason_code="not_validated", counts=dict(n=len(hs), c=0, r=0, a=0), distinct_items=1, distinct_days=1, due_day=None, open_disputes=0, history=hs, excluded=[])
            # (a) cùng một bài làm lại thành công ở cả PLAN và CALC -> "một bài", không "2 bài"; nguồn = đúng 4 ID
            mixed = dict(prof, tracks=[trk("PLAN.ADD.D1", [hist("p1", "incorrect", "A"), hist("p2", "correct", "A")]), trk("CALC.ADD.D1", [hist("c1", "incorrect", "A"), hist("c2", "correct", "A")])])
            mock(page, mixed); go(page, MATH, 1800)
            top = page.locator("[data-detail] section p").first.inner_text()
            history(page); mnote = fold(page, "notes")
            check("Vòng 32 P1: PLAN+CALC cùng một bài làm lại -> 'Trong 1 bài', không '2 bài'; màn biểu đồ không đếm thành 2 bài", "Trong 1 bài, con đã sửa đúng chỗ từng vướng." in mnote and "2 bài" not in mnote and "2 bài" not in top, (top + " | " + mnote).replace("\n", " | ")[:300])
            page.locator("details[data-fold='notes'] div", has_text="sửa đúng chỗ từng vướng").last.get_by_role("button", name="Xem nguồn").click(); page.wait_for_timeout(500)
            got = sorted(page.locator("[role=dialog] li[data-obs]").evaluate_all("els => els.map((e) => e.getAttribute('data-obs'))"))
            check("Vòng 33 P2: nguồn của câu bài làm lại có đúng bốn ID gốc p1, p2, c1, c2 (đối chiếu ID, không chỉ số lượng)", got == ["c1", "c2", "p1", "p2"], str(got))
            page.keyboard.press("Escape"); page.wait_for_timeout(200)
            # câu "làm lại" THẬT: một bài làm lại ở một bước CALC
            longest = dict(prof, tracks=[trk("CALC.ADD.D1", [hist("l1", "incorrect", "A"), hist("l2", "correct", "A")])])
            for vw, vh in [(390, 844), (360, 780)]:
                page.set_viewport_size({"width": vw, "height": vh}); mock(page, longest); go(page, MATH, 1800)
                vw_h = page.evaluate(HEIGHT); wc2 = count_words(page)
                check(f"Vòng 33 P2 @{vw}: bài làm lại: màn Toán ≤90 từ, cao ≤1300 px, đúng 1 'Xem lịch sử'",
                      wc2["ui_words"] - 8 <= 90 and vw_h <= 1300 and page.get_by_role("button", name="Xem lịch sử").count() == 1, f"{wc2['ui_words'] - 8} từ {vw_h}px")
            page.set_viewport_size({"width": 390, "height": 844})
            # (b) thiếu mã bài ở một bước -> không '2 bài', không 'Chưa có bài làm lại'
            part = dict(prof, tracks=[trk("PLAN.ADD.D1", [hist("q1", "correct", "A")]), trk("CALC.ADD.D1", [hist("q2", "correct", None)])])
            mock(page, part); go(page, MATH, 1800)
            history(page)
            tp = page.locator("#lich-su-hanh-trinh").inner_text()
            check("Vòng 32 P1: thiếu một phần mã bài -> 'Bài khác nhau' là 'Chưa đủ thông tin', không 'Chưa có bài làm lại'", "Chưa thấy lần làm lặp" not in tp and "Chưa có bài làm lại" not in tp and re.search(r"Bài khác nhau\s*\n?\s*Chưa đủ thông tin", tp) is not None, tp.replace("\n", " | ")[:260])
            # (c) lời giải và ví dụ tách riêng; không nói "lần"
            sup = dict(prof, tracks=[trk("CALC.ADD.D1", [hist("s1", "unobserved", "A", "correct", "worked_example"), hist("s2", "unobserved", "B", "correct", "explained_solution")])])
            mock(page, sup); go(page, MATH, 1800)
            tb = page.inner_text("main")
            check("Vòng 32 P1: màn biểu đồ không nói con đã xem ví dụ/lời giải", not re.search(r"xem ví dụ|xem lời giải|lần xem", tb), tb[:200])
            history(page)
            tb = page.inner_text("body")
            check("Vòng 32 P1: cả hai câu có mặt, không 'xem ví dụ 2 lần'", "Có 1 phần bài được hỗ trợ bằng ví dụ mẫu." in tb and "Có 1 phần bài được hỗ trợ bằng lời giải." in tb and "lần xem" not in tb and "đã xem" not in tb.replace("Bước đã xem", ""))
            # (d) trẻ chỉ có sự kiện sinh hoạt (không bước Toán) không bị màn trống che
            only_task = dict(prof, tracks=[])
            mock(page, only_task); go(page, LIVING, 1800)
            check("Chỉ sinh hoạt: Kĩ năng vẫn có lịch việc và cân bằng, không màn trống Toán che", page.locator("[aria-label='Lịch việc']").count() == 1 and page.get_by_role("group", name="Góc nhìn").get_by_role("button", name="Cân bằng").count() == 1 and page.locator("button[data-obs]").count() == 0 and "Chưa có bài Toán" not in page.inner_text("main"))
            if page.get_by_role("button", name="Xem lịch sử").count():
                history(page)
                pn = page.locator("#lich-su-hanh-trinh").inner_text()
                check("Vòng 33 P1.b: chỉ có sinh hoạt: mục 'Việc của con' hiện số liệu việc, không 'Chưa đủ thông tin' thay thế", "Việc của con" in pn and "Việc đã giao" in pn, pn.replace("\n", " | ")[:300])
            else:
                check("Vòng 33 P1.b: chỉ có sinh hoạt: phải có nút 'Xem lịch sử' (hoặc seed không có sự kiện việc trong 7 ngày: ghi rõ)", False, "không có nút; kiểm seed có sự kiện việc trong 7 ngày không")
            check("Vòng 33 P1.b: không tràn ngang", not page.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth + 1"))

            # Vòng 34 P1.2/P1.3: việc có sự kiện cách 8 và 20 ngày, không có Toán: mặc định 7 ngày vẫn giữ bộ chọn; chọn 28 ngày thì đếm đủ
            def ago(n): return (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(days=n)).isoformat().replace("+00:00", "Z")
            def tsk(i, n): return dict(id=f"vt{i}", child_id=CHILD, title=f"Việc {i}", kind="hoc", status="done", needs_help=False, paused=False, steps=[], due_date=day, version=1, feedback=[],
                                       events=[dict(at=ago(n), actor="parent", type="assign"), dict(at=ago(n), actor="child", type="child_report_done")])
            page.unroute("**/api/tasks**")
            page.route("**/api/tasks?from*", lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(dict(tasks=[tsk(1, 8), tsk(2, 20), tsk(3, 29)]))))
            mock(page, dict(prof, tracks=[])); go(page, MATH, 2000)
            none_math = "Chưa có bài Toán" in page.inner_text("main")
            go(page, LIVING, 2000)
            check("Vòng 34 P1.3: chỉ có việc cách 8 ngày: Kĩ năng vẫn có bộ chọn '7 ngày'/'28 ngày'; Toán ghi 'Chưa có bài Toán'", page.get_by_role("button", name="28 ngày").count() == 1 and page.get_by_role("button", name="7 ngày").count() == 1 and none_math, page.inner_text("main")[:200].replace("\n", " | "))
            page.get_by_role("button", name="28 ngày").click(); page.wait_for_timeout(500)
            history(page)
            sh = fold(page, "living")
            m1 = re.search(r"Việc đã giao\s*\n?\s*(\d+)", sh)
            check("Vòng 34 P1.2: chọn 28 ngày -> Sinh hoạt đếm đúng 2 việc (cách 8 và 20 ngày), không tính việc cách 29 ngày", m1 is not None and m1.group(1) == "2", sh.replace("\n", " | ")[:200])
            page.unroute("**/api/tasks?from*")
            # Vòng 35 P1.1: một trong hai lần tải việc lỗi -> 'Chưa tải được', không số sai, không dùng kho chung
            ahead = (datetime.date.today() + datetime.timedelta(days=12)).isoformat()
            def flaky(r):
                if f"from={ahead}" in r.request.url: r.abort()
                else: r.fulfill(status=200, content_type="application/json", body=json.dumps(dict(tasks=[tsk(1, 8)])))
            page.route("**/api/tasks?from*", flaky)
            mock(page, prof); go(page, LIVING, 2000)
            page.get_by_role("button", name="28 ngày").click(); page.wait_for_timeout(300)
            history(page)
            sh2 = fold(page, "living")
            check("Vòng 35 P1.1: tải việc lỗi -> mục Sinh hoạt ghi 'Chưa tải được', không có 'Việc đã giao <số>'", "Chưa tải được" in sh2 and "Việc đã giao" not in sh2, sh2.replace("\n", " | ")[:160])
            page.unroute("**/api/tasks?from*")
            page.route("**/api/tasks?from*", lambda r: r.fulfill(status=200, content_type="application/json", body=json.dumps(dict(tasks=[tsk(1, 8), tsk(2, 20)]))))
            mock(page, prof); go(page, LIVING, 2000)
            page.get_by_role("button", name="28 ngày").click(); page.wait_for_timeout(300)
            history(page)
            sh3 = fold(page, "living")
            check("Vòng 35 P1.1: tải được -> ghi giới hạn 'Chỉ tính việc hạn từ 50 ngày trước đến 45 ngày tới.'", "Chỉ tính việc hạn từ 50 ngày trước đến 45 ngày tới." in sh3, sh3.replace("\n", " | ")[:200])
            go(page, MATH, 1800)
            history(page)
            pn7 = page.locator("#lich-su-hanh-trinh").inner_text()
            check("Vòng 35 P2: lịch sử ghi rõ phạm vi (số liệu theo khoảng chọn; bài làm lại theo 28 ngày)", "bài làm lại và lịch sử cũ theo 28 ngày" in pn7)
            page.unroute("**/api/tasks?from*")
            # Vòng 35/36 P2: đo màn Toán với TỪNG bộ dữ liệu (số hai chữ số) ở 390 x 844
            def many(prefix, first, after="unobserved", support="none"): return [hist(f"{prefix}{i}", first, f"{prefix}{i}", after, support) for i in range(12)]
            sub_own = trk("CALC.SUB_REGROUP.D2", many("t", "correct"))
            samples = {
                "cộng tự làm": [trk("CALC.ADD.D1", many("o", "correct"))],
                "cộng cần gợi ý": [trk("CALC.ADD.D1", many("a", "incorrect", "correct", "concrete_hint"))],
                "cộng còn vướng": [trk("CALC.ADD.D1", many("w", "incorrect"))],
                "trừ tự làm, nhân cần gợi ý": [sub_own, trk("CALC.MUL.D1", many("m", "incorrect", "correct", "concrete_hint"))],
                "mới một bài": [trk("CALC.ADD.D1", [hist("one", "correct", "one")])],
            }
            for sent, hs in samples.items():
                mock(page, dict(prof, tracks=hs)); go(page, MATH, 1600)
                wcs = count_words(page); hs_ = page.evaluate(HEIGHT)
                check(f"Vòng 36 P2: dữ liệu '{sent}' ở 390: có đường dấu chân, ≤90 từ, ≤1300 px", page.locator("button[data-obs]").count() > 0 and wcs["ui_words"] - 8 <= 90 and hs_ <= 1300, f"{wcs['ui_words'] - 8} từ {hs_}px")
            # P1.2 vòng 36: tải việc lỗi + hồ sơ Toán trống -> vẫn hiện 'Chưa tải được' (không chỉ màn trống)
            page.route("**/api/tasks?from*", lambda r: r.abort() if f"from={ahead}" in r.request.url else r.fulfill(status=200, content_type="application/json", body=json.dumps(dict(tasks=[]))))
            mock(page, dict(prof, tracks=[])); go(page, MATH, 2000)
            bm = page.inner_text("main")
            go(page, LIVING, 2000)
            bt = page.inner_text("main")
            check("Vòng 36 P1.2: Toán trống + tải việc lỗi -> Kĩ năng hiện 'Chưa tải được', Toán hiện 'Chưa có bài Toán'", "Chưa tải được" in bt and "Chưa có bài Toán" in bm, (bt[:120] + " | " + bm[:80]).replace("\n", " | "))
            page.unroute("**/api/tasks?from*")
            # P1.2: nguồn không kể thêm sự kiện (unobserved + đúng + ví dụ)
            src_prof = dict(prof, tracks=[trk("CALC.ADD.D1", [hist("n1", "unobserved", "Z", "correct", "worked_example")])])
            mock(page, src_prof); go(page, MATH, 1800)
            history(page)
            page.locator("details[data-fold='notes']").evaluate("(d) => d.open = true")
            page.locator("details[data-fold='notes']").get_by_role("button", name="Xem nguồn").first.click(); page.wait_for_timeout(500)
            dl = page.locator("[role=dialog]").inner_text() if page.locator("[role=dialog]").count() else ""
            check("Vòng 35 P1.2: nguồn của bước (lần đầu chưa ghi, đúng sau hỗ trợ) KHÔNG nói 'xem gợi ý trước' hay 'làm lại'", dl != "" and "xem gợi ý trước" not in dl and "làm lại" not in dl and "cần luyện thêm" not in dl and "chưa ghi lần đầu" in dl and "Mức hỗ trợ cao nhất ghi nhận: ví dụ." in dl and "Kết quả sau hỗ trợ: đúng." in dl, dl.replace("\n", " | ")[:260])
            page.keyboard.press("Escape"); page.wait_for_timeout(200)

            # ---------- kích thước khác ----------
            mock(page, prof)
            mock(page, prof)
            for vw, vh in [(360, 780), (1280, 800)]:
                page.set_viewport_size({"width": vw, "height": vh}); over = []
                for u in (BOOK, MATH, LIVING):
                    go(page, u, 1500); over.append(page.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth + 1"))
                check(f"{vw}x{vh}: không tràn ngang (sổ, Toán, việc nhà)", not any(over), str(over))
            page.set_viewport_size({"width": 390, "height": 844})

            # ---------- Vòng 32 P1: API tóm tắt không trả số phiên khi quyền tắt, trẻ khác nhà không đọc được ----------
            api(ctx, "POST", "/api/auth/login", {"login": LOGIN, "pin": PIN})
            sd = datetime.date.today().isoformat()
            _, sm = api(ctx, "GET", f"/api/summary/{CHILD}?date={sd}")
            check("Vòng 32 P1: quyền bật -> summary có practice.sessions", isinstance(sm, dict) and isinstance((sm.get("practice") or {}).get("sessions"), int), str(sm)[:120])

            # ---------- thu hồi quyền ----------
            api(ctx, "POST", "/api/auth/login", {"login": LOGIN, "pin": PIN})
            page.unroute("**/api/learning/*/profile**")
            st = api(ctx, "PATCH", f"/api/consent/{CHILD}", {"purpose": "learning_profile", "status": "revoked", "policy_version": "p0.1"})[0]
            go(page, MATH, 1500)
            tx = page.inner_text("body")
            check("Thu hồi quyền: 'Đang tắt lưu', không biểu đồ, không nguồn, không số liệu học", st == 200 and "Đang tắt lưu" in tx and page.locator("button[data-obs], [data-path], [data-branch], #open-history").count() == 0 and "Lần làm" not in tx)
            _, sm2 = api(ctx, "GET", f"/api/summary/{CHILD}?date={sd}")
            check("Vòng 32 P1: quyền tắt -> summary KHÔNG trả practice (null), dù có phiên cũ", isinstance(sm2, dict) and sm2.get("practice") is None, str(sm2)[:120])
            api(ctx, "PATCH", f"/api/consent/{CHILD}", {"purpose": "learning_profile", "status": "granted", "policy_version": "p0.1"})
            b.close()
    finally:
        stop_server(srv)
    bad = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(bad)}/{len(results)} đạt")
    sys.exit(1 if bad else 0)


main()
