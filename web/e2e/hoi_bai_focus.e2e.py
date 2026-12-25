"""
Hỏi bài · focus tiêu đề H1 khi đổi bước (docs/reports/danh-gia-codex-ux-vong22.md mục 3.5):
  - Chạm (cảm ứng, touchscreen.tap) từ Nhà rồi qua các bước: H1 nhận focus nhưng KHÔNG vẽ khung focus (outline none).
  - Bàn phím (Tab + Enter): H1 nhận focus và có khung focus (outline-style solid, rộng >= 2px).
Chụp ảnh bằng chứng vào docs/reports/ux-vong23/ (hoặc LAC_E2E_OUT). Dữ liệu giả: demo-be / 1357.
  PYTHONIOENCODING=utf-8 LAC_E2E_CHROME="C:/Program Files/Google/Chrome/Application/chrome.exe" python e2e/hoi_bai_focus.e2e.py
Tự mở `next start` cổng 3493 (theo LAC_DIST_DIR nếu có).
"""
import os, secrets, subprocess, sys, tempfile, time, urllib.request
from playwright.sync_api import sync_playwright

PORT = 3493
BASE = f"http://localhost:{PORT}"
HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.normpath(os.path.join(HERE, ".."))
OUT = os.environ.get("LAC_E2E_OUT") or os.path.normpath(os.path.join(HERE, "..", "..", "docs", "reports", "ux-vong23"))
os.makedirs(OUT, exist_ok=True)
QUESTION = "An có 13 quả cam, được tặng thêm 4 quả cam. An có tất cả bao nhiêu quả cam?"
results = []
FOCUS_JS = """() => { const h = document.querySelector('main h1, .head h1'); const a = document.activeElement; const c = getComputedStyle(h);
  return { isActive: a === h, tag: a && a.tagName, text: (h.innerText || '').slice(0, 30), pointer: h.dataset.pointer || null,
           outlineStyle: c.outlineStyle, outlineWidth: parseFloat(c.outlineWidth), focusVisible: h.matches(':focus-visible') } }"""


FIRST_JS = """() => { const a = document.activeElement; const c = a ? getComputedStyle(a) : null;
  const ring = [...document.querySelectorAll('main *, .page *, main, .page')].filter((e) => { const k = getComputedStyle(e); return k.outlineStyle !== 'none' && parseFloat(k.outlineWidth) > 0; }).map((e) => e.tagName + '.' + String(e.className).slice(0, 20));
  return { tag: a ? a.tagName : null, cls: a ? String(a.className).slice(0, 24) : '', outlineStyle: c ? c.outlineStyle : null, focusVisible: a && a.matches ? a.matches(':focus-visible') : false, ring } }"""


def check(name, ok, detail=""):
    results.append((name, bool(ok), detail))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


def stop_server(p):
    if p is None: return
    if os.name == "nt": subprocess.run(f"taskkill /PID {p.pid} /T /F", shell=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    else: p.terminate()


def start_server():
    db = os.path.join(tempfile.mkdtemp(prefix="lac-focus-"), "e2e.sqlite")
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


def tap(C, loc):
    loc.scroll_into_view_if_needed(); bb = loc.bounding_box()
    C.touchscreen.tap(bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2); C.wait_for_timeout(700)


def main():
    srv = start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            # --- Cảm ứng: mở từ Nhà bằng chạm.
            T = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN", has_touch=True, is_mobile=True).new_page()
            login(T); T.goto(BASE + "/"); T.wait_for_load_state("networkidle"); T.wait_for_timeout(900)
            tap(T, T.get_by_role("link", name="Hỏi bài").first)
            check("Cảm ứng: mở Hỏi bài từ Nhà bằng chạm", "/hoi-bai" in T.url, T.url)
            T.wait_for_load_state("networkidle"); T.wait_for_timeout(900)
            f0 = T.evaluate(FIRST_JS)
            check("Cảm ứng, lần đầu vào Hỏi bài: không tự bật bàn phím", f0["tag"] != "TEXTAREA", str(f0))
            check("Cảm ứng, lần đầu vào Hỏi bài (màn chọn, docs/34): không phần tử nào vẽ khung focus", not f0["ring"] and f0["outlineStyle"] in ("none", None), str(f0))
            T.screenshot(path=os.path.join(OUT, "hoi-bai-focus-lan-dau-cam-ung.png"))
            T.goto(BASE + "/hoi-bai/luyen?go=1"); T.wait_for_load_state("networkidle"); T.wait_for_timeout(900)
            f0 = T.evaluate(FIRST_JS)
            check("Cảm ứng, vào thẳng màn gõ đề: ô gõ không tự bật bàn phím, không khung focus", T.locator("textarea").count() == 1 and f0["tag"] != "TEXTAREA" and not f0["ring"], str(f0))
            T.locator("textarea").fill(QUESTION); T.wait_for_timeout(200)
            tap(T, T.get_by_role("button", name="Xong", exact=True)); T.wait_for_timeout(1200)
            f = T.evaluate(FOCUS_JS)
            check("Cảm ứng: H1 giữ focus sau khi đổi bước (cho trình đọc màn hình)", f["isActive"], str(f))
            check("Cảm ứng: H1 KHÔNG vẽ khung focus (outline none)", f["outlineStyle"] == "none" or f["outlineWidth"] == 0, f"{f['outlineStyle']} {f['outlineWidth']}px pointer={f['pointer']}")
            T.screenshot(path=os.path.join(OUT, "hoi-bai-focus-cam-ung.png"))
            tap(T, T.get_by_role("button", name="Bỏ qua", exact=True))
            f = T.evaluate(FOCUS_JS)
            check("Cảm ứng: bước kế tiếp cũng không vẽ khung focus", f["isActive"] and (f["outlineStyle"] == "none" or f["outlineWidth"] == 0), str(f))
            # --- Bàn phím: Tab + Enter.
            K2 = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN").new_page()
            login(K2); K2.goto(BASE + "/"); K2.wait_for_load_state("networkidle"); K2.wait_for_timeout(900)
            K2.get_by_role("link", name="Hỏi bài").first.click(); K2.wait_for_load_state("networkidle"); K2.wait_for_timeout(900)
            f1 = K2.evaluate(FIRST_JS)
            check("Chuột, lần đầu vào Hỏi bài từ Nhà: không khung focus bao cả màn đầu", not f1["ring"], str(f1))
            check("Chuột, lần đầu vào Hỏi bài: không tự bật bàn phím", K2.evaluate("document.activeElement.tagName") != "TEXTAREA")
            # Một tài khoản bé chỉ giữ một phiên: đăng nhập máy bàn phím SAU máy chuột, vì "Xong" đã gọi máy chủ.
            K = b.new_context(viewport={"width": 390, "height": 844}, locale="vi-VN").new_page()
            login(K); K.goto(BASE + "/hoi-bai/luyen"); K.wait_for_load_state("networkidle"); K.wait_for_timeout(900)
            check("Vào thẳng /hoi-bai lần đầu (chưa tương tác): không khung focus", not K.evaluate(FIRST_JS)["ring"], str(K.evaluate(FIRST_JS)))
            K.goto(BASE + "/hoi-bai/luyen?go=1"); K.wait_for_load_state("networkidle"); K.wait_for_timeout(900)
            K.locator("textarea").fill(QUESTION)
            K.get_by_role("button", name="Xong", exact=True).focus(); K.keyboard.press("Enter"); K.wait_for_timeout(1900)
            f = K.evaluate(FOCUS_JS)
            check("Bàn phím: H1 nhận focus sau khi đổi bước", f["isActive"], str(f))
            check("Bàn phím: H1 CÓ khung focus (solid >= 2px)", f["outlineStyle"] == "solid" and f["outlineWidth"] >= 2 and f["pointer"] is None, f"{f['outlineStyle']} {f['outlineWidth']}px focus-visible={f['focusVisible']}")
            K.screenshot(path=os.path.join(OUT, "hoi-bai-focus-ban-phim.png"))
            b.close()
    finally:
        stop_server(srv)
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} đạt.")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
