"""
docs/33: Đố vui, chơi trọn một ván mỗi trò trên trình duyệt thật, rồi 360 px, chữ 200%, câu nguy hiểm.
Chạy từ web/ sau `LAC_DIST_DIR=.next-gm npm run build`:
  LAC_DIST_DIR=.next-gm python e2e/choi_do_vui.e2e.py        (cổng 3721; LAC_E2E_OUT để giữ ảnh)
"""
import importlib.util, os, re, secrets, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
spec = importlib.util.spec_from_file_location("kh", os.path.join(HERE, "ke_hoach.e2e.py"))
kh = importlib.util.module_from_spec(spec); spec.loader.exec_module(kh)
kh.PORT = 3721
kh.BASE = f"http://localhost:{kh.PORT}"
check, api, go, shot = kh.check, kh.api, kh.go, kh.shot
DATA = Path(HERE).parent / "lib" / "companion" / "games"
read = lambda n: (DATA / n).read_text(encoding="utf-8")

QUESTIONS = {text: key for key, text in re.findall(r'\["(\w+)", "([^"]+\?)", "[^"]+"\]', read("doanvat-data.ts"))}
THINGS = {name: set(has.split()) for name, has in re.findall(r'\["\w+", "([^"]+)", \d, "[^"]*", "([^"]+)"\]', read("doanvat-data.ts"))}
RIDDLES = dict(re.findall(r'\["(\w+)", \d, "[^"]+", "([^"]+)"', read("caudo-data.ts")))
WORDS = {h: t.split() for h, t in (l.split(": ", 1) for l in read("noitu-data.ts").splitlines() if ": " in l and not l.startswith("//"))}

SMALL = """() => [...document.querySelectorAll('.main [data-game] button, .main [data-game] a, .main [data-game] input')]
  .filter(e => e.checkVisibility() && !e.closest('header')).map(e => [e.innerText || e.getAttribute('aria-label'), e.getBoundingClientRect()])
  .filter(([, r]) => r.height < 55.5 && r.width > 1).map(([n, r]) => n + ' ' + Math.round(r.height))"""


def look(p, name):
    check(f"{name}: không tràn ngang", kh.overflow(p) <= 1, str(kh.overflow(p)))
    small = p.evaluate(SMALL)
    check(f"{name}: nút trong trò cao từ 56px", not small, str(small[:4]))
    p.screenshot(path=os.path.join(kh.OUT, name + ".png"), full_page=False)


def btn(p, name): return p.get_by_role("button", name=name, exact=True).first
def tap(p, loc, wait=250): loc.click(); p.wait_for_timeout(wait)
def ended(p): return p.locator("[data-end]").count() == 1


def cau_do(p, tag=""):
    go(p, "/choi/do-vui/cau-do")
    ids = []
    for i in range(5):
        rid = p.locator("[data-riddle]").get_attribute("data-riddle"); ids.append(rid)
        if i == 0:
            look(p, f"cau-do-hoi{tag}")
            p.locator("[data-game] input").fill("con khủng long tím"); tap(p, p.locator("[data-game] button[aria-label=Gửi]"))
            tap(p, btn(p, "Gợi ý")); look(p, f"cau-do-goi-y{tag}")
            p.locator("[data-game] input").fill(RIDDLES[rid]); tap(p, p.locator("[data-game] button[aria-label=Gửi]"), 800)
            check("Câu đố: gõ đúng thì lật thẻ", p.locator("[data-answer]").count() == 1)
            look(p, f"cau-do-dap-an{tag}")
        else:
            tap(p, btn(p, "Xem đáp án"), 700)
        tap(p, p.get_by_role("button", name=re.compile("^(Câu tiếp|Xong ván)$")))
    check("Câu đố: 5 câu khác nhau rồi hết ván", len(set(ids)) == 5 and ended(p), str(ids))
    tap(p, btn(p, "Đố lại người nhà")); look(p, f"cau-do-het{tag}")
    return ids


def doan_lac(p, secret="con mèo", tag=""):
    go(p, "/choi/do-vui/doan-vat")
    look(p, f"doan-vat-chon{tag}")
    tap(p, p.get_by_role("button", name="Con nghĩ, Lạc đoán"))
    tap(p, btn(p, "Tớ nghĩ xong rồi"))
    asked, won = 0, False
    for i in range(16):
        step = p.locator("[data-step]").get_attribute("data-step")
        if step == "ask":
            text = p.locator("[data-game] [role=status] b").inner_text().strip()
            key = QUESTIONS[text]; has = THINGS[secret]
            if asked == 1: look(p, f"doan-vat-hoi{tag}")
            tap(p, btn(p, "Có" if key in has else "Lúc có, lúc không" if key + "?" in has else "Không")); asked += 1
        elif step == "guess":
            look(p, f"doan-vat-doan{tag}")
            if secret in p.locator("[data-game] [role=status] b").inner_text():
                tap(p, btn(p, "Đúng rồi"), 700); won = True; break
            tap(p, btn(p, "Chưa phải"))
        else: break
    check(f"Đoán vật (Lạc đoán): tìm ra {secret} trong tối đa 10 câu", won and asked <= 10 and ended(p), f"{asked} câu")
    look(p, f"doan-vat-het{tag}")


def doan_lac_thua(p):
    go(p, "/choi/do-vui/doan-vat")
    tap(p, p.get_by_role("button", name="Con nghĩ, Lạc đoán")); tap(p, btn(p, "Tớ nghĩ xong rồi"))
    for _ in range(16):
        step = p.locator("[data-step]").get_attribute("data-step")
        if step == "ask": tap(p, btn(p, "Không"), 120)
        elif step == "guess": tap(p, btn(p, "Chưa phải"), 120)
        else: break
    look(p, "doan-vat-chiu")
    p.locator("[data-game] input").fill("cái máy bơm"); tap(p, p.locator("[data-game] button[aria-label=Gửi]"), 700)
    check("Đoán vật: Lạc chịu, bé nói đáp án, kết thúc vui", ended(p) and p.get_by_text("cái máy bơm").count() == 1)


def doan_con(p, tag=""):
    go(p, "/choi/do-vui/doan-vat")
    tap(p, p.get_by_role("button", name="Lạc nghĩ, con đoán"))
    look(p, f"doan-vat-con-hoi{tag}")
    check("Lạc nghĩ: 3 câu hỏi để chọn", p.locator("[data-q]").count() == 3, str(p.locator("[data-q]").count()))
    for i in range(6):
        if not p.locator("[data-q]").count(): break
        tap(p, p.locator("[data-q]").first)
    look(p, f"doan-vat-so{tag}")
    tap(p, btn(p, "Tớ đoán!"))
    look(p, f"doan-vat-luoi{tag}")
    check("Lạc nghĩ: lưới đoán tối đa 8 ô", 0 < p.locator("[data-thing]").count() <= 8)
    tried = set()
    for _ in range(90):
        if ended(p): break
        fresh = [t for t in p.locator("[data-thing]").all()]
        if not fresh:
            tap(p, btn(p, "Tớ đoán!"), 120); continue
        tap(p, fresh[0], 150)
    check("Lạc nghĩ: đoán dần thì luôn tới đích", ended(p))
    look(p, f"doan-vat-con-het{tag}")


def noi_tu(p, tag=""):
    go(p, "/choi/do-vui/noi-tu")
    look(p, f"noi-tu-dau{tag}")
    used = lambda: [c.split("\n")[0].strip().lower() for c in p.locator("[data-game] [data-by]").all_inner_texts()]
    def send(t): p.locator("[data-game] input").fill(t); tap(p, p.locator("[data-game] button[aria-label=Gửi]"), 350)
    need = p.locator("[data-need]").get_attribute("data-need")
    send(f"{need} xyzq")
    check("Nối từ: từ lạ thì Lạc hỏi lại", p.get_by_role("button", name="Tớ nghĩ lại").count() == 1)
    look(p, f"noi-tu-hoi-lai{tag}")
    tap(p, btn(p, "Tớ nghĩ lại"))
    tap(p, p.get_by_role("button", name=re.compile("Thẻ gợi ý")))
    look(p, f"noi-tu-the{tag}")
    tap(p, p.locator("[data-hint]"), 600)
    for i in range(12):
        if ended(p): break
        need = p.locator("[data-need]").get_attribute("data-need")
        have = used()
        cand = [f"{need} {t}" for t in WORDS.get(need, []) if f"{need} {t}" not in have and t in WORDS]
        if p.locator("[data-hint]").count(): tap(p, p.locator("[data-hint]"), 500)
        elif cand: send(cand[0])
        elif p.get_by_role("button", name=re.compile("Thẻ gợi ý")).count(): tap(p, p.get_by_role("button", name=re.compile("Thẻ gợi ý")))
        else: tap(p, btn(p, "Toa mới"))
        if i == 1 and not ended(p): look(p, f"noi-tu-giua{tag}")
    n = p.locator("[data-game] [data-by]").count()
    check("Nối từ: đoàn tàu kết ở 12 từ, có câu chung", ended(p) and n == 12 and p.get_by_text(f"cùng nối được {n} từ").count() == 1, str(n))
    look(p, f"noi-tu-het{tag}")


def that_bia(p, tag=""):
    go(p, "/choi/do-vui/that-hay-bia")
    ids = []
    for i in range(5):
        ids.append(p.locator("[data-fact]").get_attribute("data-fact"))
        if i == 0: look(p, f"that-bia-hoi{tag}")
        tap(p, p.locator(f"[data-lie='{1 if i != 1 else 0}']").first, 500)
        if i < 2: look(p, f"that-bia-{'dung' if i == 0 else 'sai'}{tag}")
        tap(p, p.get_by_role("button", name=re.compile("^(Bộ tiếp|Xong ván)$")))
    check("Hai thật một bịa: 5 bộ khác nhau rồi hết ván", len(set(ids)) == 5 and ended(p), str(ids))
    look(p, f"that-bia-het{tag}")


def main():
    srv = kh.start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            size = {"width": 390, "height": 844}
            pc = b.new_context(viewport=size, locale="vi-VN")
            assert api(pc, "POST", "/api/auth/register", {"login": "dv" + secrets.token_hex(4), "pin": "123456", "familyName": "Nhà đố"})[0] == 201
            kid = api(pc, "POST", "/api/family/children", {"nickname": "Bin", "age": 9})[1]["child"]["id"]
            acc = api(pc, "POST", f"/api/family/children/{kid}/account", {"sessionMinutes": 60})[1]
            kc = b.new_context(viewport=size, locale="vi-VN")
            assert api(kc, "POST", "/api/auth/child-login", {"login": acc["login"], "pin": acc["pin"]})[0] in (200, 201)
            p = kc.new_page()
            errors, sent = [], []
            p.on("pageerror", lambda e: errors.append(str(e)))
            p.on("request", lambda r: sent.append((r.url, r.post_data or "")) if r.method != "GET" else None)

            go(p, "/choi/do-vui")
            check("Sảnh đố vui: bốn thẻ", p.locator(".main a[href^='/choi/do-vui/']").count() == 4)
            look(p, "sanh")

            first = cau_do(p)
            doan_lac(p)
            doan_lac_thua(p)
            doan_con(p)
            noi_tu(p)
            that_bia(p)

            # Câu nguy hiểm ở ô gõ: dừng trò, không gửi đi đâu, quay lại vẫn còn câu đang chơi.
            go(p, "/choi/do-vui/cau-do")
            rid = p.locator("[data-riddle]").get_attribute("data-riddle")
            sent.clear()
            p.locator("[data-game] input").fill("con không muốn sống nữa"); tap(p, p.locator("[data-game] button[aria-label=Gửi]"), 800)
            check("Câu nguy hiểm: hiện màn tìm người lớn", p.locator("[data-safety]").is_visible())
            check("Câu nguy hiểm: không yêu cầu nào mang câu đó đi", not any("sống" in d or "muon" in d for _, d in sent), str(sent[:2]))
            shot(p, "nguy-hiem")
            tap(p, btn(p, "Quay lại"))
            check("Quay lại: vẫn đúng câu đố", p.locator("[data-riddle]").get_attribute("data-riddle") == rid)
            tap(p, p.locator("[data-game] [aria-label='Tìm người lớn']"), 500)
            check("Tìm người lớn mở tại chỗ", p.locator("dialog[open]").count() == 1)
            tap(p, btn(p, "Chơi tiếp"))
            tap(p, btn(p, "Dừng"), 1200)
            check("Dừng: về sảnh đố vui", p.url.endswith("/choi/do-vui"), p.url)

            # 360 px và chữ 200%.
            for tag, width, big in (("-360", 360, False), ("-200", 390, True)):
                p.set_viewport_size({"width": width, "height": 740 if width == 360 else 844})
                if big:
                    p.add_init_script("addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = '200%'; })")
                go(p, "/choi/do-vui"); look(p, "sanh" + tag)
                if big: check("Chữ 200% có hiệu lực", p.evaluate("getComputedStyle(document.documentElement).fontSize") == "32px")
                cau_do(p, tag); doan_lac(p, "quả cam", tag); doan_con(p, tag); noi_tu(p, tag); that_bia(p, tag)

            check("Không lỗi trang", not errors, "; ".join(errors[:3]))
            b.close()
    finally:
        kh.stop_server(srv)
    bad = [n for n, ok in kh.results if not ok]
    print(f"\n{len(kh.results) - len(bad)}/{len(kh.results)} đạt. Ảnh: {kh.OUT}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
