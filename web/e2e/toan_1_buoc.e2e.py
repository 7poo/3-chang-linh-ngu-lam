"""
Vòng 2 (docs/26 FIX-FE-01): bé tự gõ đề Toán lớp 3 MỘT BƯỚC (+ − × :) ngoài kho và được Lạc hướng dẫn trọn vẹn;
đề 2 bước / chia có dư thì máy chủ báo chưa chấm được, màn thoát có đúng một CTA chính "Xem đề mẫu". Dữ liệu giả: demo-be / 1357.
  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/toan_1_buoc.e2e.py
Tự mở `next start` cổng 3499 (theo LAC_DIST_DIR nếu có). Đề tự gõ chỉ là bằng chứng hỗ trợ; trình duyệt không tự so khớp đề.
"""
import os, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright
from _wordcount import count_words  # bộ đếm chữ chuẩn dùng chung (docs/23)

PORT = int(os.environ.get("LAC_E2E_PORT") or 3499)
BASE = f"http://localhost:{PORT}"
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, ".."))
results = []


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def stop_server(p):
    if p is None: return
    if os.name == "nt": subprocess.run(f"taskkill /PID {p.pid} /T /F", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else: p.terminate()


def start_server():
    try:
        urllib.request.urlopen(BASE + "/api/health", timeout=2)
    except Exception:
        pass
    else:
        raise SystemExit(f"Cổng {PORT} đang có máy chủ khác; đặt LAC_E2E_PORT")
    db = os.path.join(tempfile.mkdtemp(prefix="lac-toan1-"), "e2e.sqlite")
    env = dict(os.environ, LAC_DB=db, LAC_SESSION_SECRET=secrets.token_hex(32), NODE_ENV="production")
    seed_env = {k: v for k, v in env.items() if k != "NODE_ENV"}
    r = subprocess.run("node scripts/seed-demo.ts", shell=True, cwd=WEB, env=seed_env, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        print(r.stdout[-400:], r.stderr[-400:]); raise SystemExit("Seed demo lỗi")
    p = subprocess.Popen(f"npx next start -p {PORT}", shell=True, cwd=WEB, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(60):
        try:
            urllib.request.urlopen(BASE + "/api/health", timeout=2); return p
        except Exception:
            time.sleep(1)
    stop_server(p); raise SystemExit("Máy chủ không lên")


def login(C):
    C.goto(BASE + "/vao"); C.wait_for_load_state("networkidle"); C.wait_for_timeout(700)
    C.locator("input").first.fill("demo-be"); C.locator("input[type=password]").first.fill("1357")
    C.get_by_role("button", name="Vào Lạc").click(); C.wait_for_timeout(2500)


def type_problem(C, text):
    C.goto(BASE + "/hoi-bai/luyen?go=1"); C.wait_for_load_state("networkidle"); C.wait_for_timeout(700)
    C.locator("textarea").fill(text)
    C.get_by_role("button", name="Xong", exact=True).click(); C.wait_for_timeout(1800)  # docs/32: đề tự gõ vào bài luôn
    if C.get_by_role("button", name="Bỏ qua", exact=True).count():  # docs/31: đề có lời văn thì qua bước đọc hiểu trước
        C.get_by_role("button", name="Bỏ qua", exact=True).click(); C.wait_for_timeout(500)


def solve(C, op_name, answer, label):
    """Chọn phép tính sai trước (không lộ gì), rồi đúng, rồi nhập kết quả."""
    wrong = "Nhân" if op_name != "Nhân" else "Cộng"
    C.get_by_role("button", name=wrong).click(); C.wait_for_timeout(900)
    check(f"{label}: chọn sai phép tính thì chỉ nói chưa đúng", "Chưa đúng" in C.inner_text("main"))
    C.get_by_role("button", name=op_name).click(); C.wait_for_timeout(900)
    check(f"{label}: chọn đúng phép tính '{op_name}' thì sang bước tính", "Đúng phép tính" in C.inner_text("main"), C.inner_text("main")[:80].replace("\n", " | "))
    C.locator("[data-testid=num-input]").fill(str(answer))
    C.get_by_role("button", name="Thử kết quả").click(); C.wait_for_timeout(900)
    check(f"{label}: tính đúng thì được khen và hiện phép tính", "Con tính đúng rồi" in C.inner_text("main") or C.locator("[data-testid=eq]").count() == 1, C.inner_text("main")[:80].replace("\n", " | "))


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            C = b.new_context(viewport={"width": 1280, "height": 800}, locale="vi-VN").new_page()
            posts = []
            C.on("request", lambda r: posts.append(r.url) if r.method == "POST" and "/api/" in r.url else None)
            login(C)

            # 1) trừ, đề tự gõ ngoài kho
            type_problem(C, "Hà có 15 kẹo, Hà cho bạn 6 kẹo. Hà còn mấy kẹo?")
            check("Toán 1 bước: đề tự gõ (trừ) mở thẳng màn giải, không báo 'chưa chắc đề'", "Mình chưa chắc" not in C.inner_text("main") and C.get_by_role("button", name="Trừ").count() == 1)
            check("Toán 1 bước: có đủ bốn phép Cộng, Trừ, Nhân, Chia", all(C.get_by_role("button", name=n).count() == 1 for n in ("Cộng", "Trừ", "Nhân", "Chia")))
            C.get_by_role("button", name="Gợi ý", exact=True).click(); C.wait_for_timeout(900)
            hint = " ".join(C.locator("[data-testid=hint] > span:not(.sr-only)").all_inner_texts())  # docs/34: gợi ý nằm trong câu của Lạc
            check("Toán 1 bước: gợi ý mức 1 có và không quá 8 từ", hint and len(hint.split()) <= 8, hint)
            solve(C, "Trừ", 9, "Trừ 15 − 6")
            C.get_by_role("button", name="Xong rồi").click(); C.wait_for_timeout(800)
            check("Toán 1 bước: kết thúc ở màn Xong bài", "Xong bài rồi" in C.inner_text("main"))

            # 2) chia hết, biểu thức trực tiếp
            C.get_by_role("button", name="Hỏi bài khác").click(); C.wait_for_timeout(500)
            type_problem(C, "36 : 6")
            solve(C, "Chia", 6, "Chia 36 : 6")
            check("Toán 1 bước: chia không vẽ chấm tròn (facts = null hợp lệ, không thành lỗi)", C.locator("[data-testid=facts]").count() == 0 and not [t for t in C.locator("[role=alert]").all_inner_texts() if t.strip()])

            # 3) lời văn nhân
            C.get_by_role("button", name="Xong rồi").click(); C.wait_for_timeout(600)
            C.get_by_role("button", name="Hỏi bài khác").click(); C.wait_for_timeout(500)
            type_problem(C, "Có 7 hộp, mỗi hộp có 8 cái bánh. Có tất cả bao nhiêu cái bánh?")
            solve(C, "Nhân", 56, "Nhân 7 × 8")
            C.get_by_role("button", name="Xong rồi").click(); C.wait_for_timeout(600)
            C.get_by_role("button", name="Hỏi bài khác").click(); C.wait_for_timeout(500)

            # 4) đề 2 bước: máy chủ báo chưa chấm được; một CTA chính "Xem đề mẫu"
            for vw, vh in ((390, 844), (360, 780)):
                C.set_viewport_size({"width": vw, "height": vh})
                type_problem(C, "17 : 5")  # docs/34 6.6: đề lời văn hai bước đã được tách; màn thoát này còn cho chia có dư
                txt = C.inner_text("main")
                check(f"Đề 2 bước @{vw}x{vh}: hiện lời của máy chủ, không phải câu cứng 'Mình chưa chắc đề này'", "Bài hai bước" in txt and "Mình chưa chắc đề này" not in txt, txt[:90].replace("\n", " | "))
                ctas = C.evaluate("() => [...document.querySelectorAll('main [data-cta], [data-cta]')].filter(e => e.checkVisibility()).map(e => e.innerText.trim())")
                check(f"Đề 2 bước @{vw}x{vh}: đúng MỘT CTA chính là 'Xem đề mẫu'", ctas == ["Xem đề mẫu"], str(ctas))
                check(f"Đề 2 bước @{vw}x{vh}: có lối 'Tìm người lớn' và nút 'Sửa đề'", C.get_by_role("button", name="Tìm người lớn").count() >= 1 and C.get_by_role("button", name="Sửa đề").count() == 1)
                words = count_words(C, user_selectors=['.question', '[aria-label="Bàn phím số"]'])["ui_words"]
                h = C.evaluate("document.documentElement.scrollHeight")
                check(f"Đề 2 bước @{vw}x{vh}: ngân sách chữ ({words} từ <= 24) và cao {h}px <= 1,5 màn", words <= 24 and h <= vh * 1.5)
                check(f"Đề 2 bước @{vw}x{vh}: không tràn ngang", C.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 1)
                C.get_by_role("button", name="Sửa đề").click(); C.wait_for_timeout(300)
                C.get_by_role("button", name="Đúng", exact=True).click(); C.wait_for_timeout(1500)
                check(f"Đề 2 bước @{vw}x{vh}: sửa đề mà vẫn chưa chấm được thì quay lại đúng màn thoát, CTA vẫn 'Xem đề mẫu'", C.get_by_role("button", name="Xem đề mẫu").count() == 1)
                C.get_by_role("button", name="Xem đề mẫu").click(); C.wait_for_timeout(500)
                check(f"Đề 2 bước @{vw}x{vh}: 'Xem đề mẫu' mở danh sách đề mẫu", "Chọn một đề" in C.inner_text("main"))
                C.goto(BASE + "/hoi-bai/luyen"); C.wait_for_timeout(500)

            # 5) chia có dư: cũng chưa chấm, không đoán
            C.set_viewport_size({"width": 390, "height": 844})
            type_problem(C, "17 : 5")
            check("Chia có dư: máy chủ báo bài hai bước/có dư, không mở màn giải", "Bài hai bước" in C.inner_text("main") and C.get_by_role("button", name="Chia").count() == 0)

            # 6) đề mẫu chia (E) chấm được
            C.goto(BASE + "/hoi-bai/luyen"); C.wait_for_timeout(600)
            C.get_by_role("button", name="Đề mẫu").click(); C.wait_for_timeout(500)
            C.get_by_role("button", name="Có 24 quả cam, chia đều vào 4 hộp. Mỗi hộp có bao nhiêu quả cam?").click(); C.wait_for_timeout(1800)
            check("Đề mẫu: chạm là vào bài luôn, không hỏi 'Đúng đề chưa'", C.get_by_role("button", name="Đúng", exact=True).count() == 0 and C.get_by_role("button", name="Bỏ qua", exact=True).count() == 1)
            C.get_by_role("button", name="Bỏ qua", exact=True).click(); C.wait_for_timeout(500)
            check("Đề mẫu chia: mở màn giải", C.get_by_role("button", name="Chia").count() == 1)
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt.")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
