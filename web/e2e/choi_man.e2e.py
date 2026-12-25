"""
docs/33: màn chơi của bé (Player, ô tự nghĩ, việc nhỏ, Nói với Lạc).
Trình duyệt thật, máy chủ thật, CSDL tạm, dữ liệu GIẢ, nội dung thật. Chạy từ web/ sau `npm run build` (cùng LAC_DIST_DIR):
  python e2e/choi_man.e2e.py        (cổng 3701; LAC_E2E_OUT để giữ ảnh)
"""
import importlib.util, os, secrets, sys
from urllib.parse import unquote
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
spec = importlib.util.spec_from_file_location("kh", os.path.join(HERE, "ke_hoach.e2e.py"))
kh = importlib.util.module_from_spec(spec); spec.loader.exec_module(kh)
kh.PORT = 3701
kh.BASE = f"http://localhost:{kh.PORT}"
check, api, go, shot = kh.check, kh.api, kh.go, kh.shot
DANGER = "chú ấy sờ vào người con"


def view_shot(p, name):
    p.screenshot(path=os.path.join(kh.OUT, name + ".png"))


def small(p):
    return p.evaluate("""() => [...document.querySelectorAll('[data-player] button, [data-player] a, [data-player] input, [data-safety] a, [data-safety] button')]
      .filter(e => e.checkVisibility()).map(e => [e.innerText || e.ariaLabel || e.tagName, e.getBoundingClientRect()])
      .filter(([, r]) => r.height < 44 || r.width < 44).map(([t, r]) => `${t} ${Math.round(r.width)}x${Math.round(r.height)}`)""")


def broken(p):
    return p.evaluate("[...document.images].filter(i => i.complete && !i.naturalWidth && i.checkVisibility()).map(i => i.src)")


def look(p, name):
    check(f"{name}: không tràn ngang", kh.overflow(p) <= 1, str(kh.overflow(p)))
    check(f"{name}: không chỗ bấm dưới 44px", not small(p), str(small(p)))
    check(f"{name}: không có ảnh vỡ", not broken(p), str(broken(p)))


def node(p):
    return p.locator("[data-player]").get_attribute("data-node")


def advance(p, seen=None, pick=0):
    """Đi đúng một bước bằng cách dễ nhất đang có. False nếu đã tới màn kết."""
    act = p.locator("[data-player]")
    if act.locator("[aria-label='Trang vừa xong']").count():
        return False
    before = node(p)
    helpbox = act.locator("[data-help]")
    if helpbox.count() and seen is not None and "help" not in seen:
        seen.add("help")
        check("Nút có help: hai liên kết thật", helpbox.locator("a[href='/gioi-thieu/nguoi-lon']").count() == 1 and helpbox.locator("a[href='tel:111']").count() == 1)
        view_shot(p, "40-help"); look(p, "Nút có help")
        url = p.url
        helpbox.locator("a[href='/gioi-thieu/nguoi-lon']").click()
        check("Tìm người lớn ở nút help mở tại chỗ", p.locator("dialog[open]").count() == 1 and p.url == url)
        p.get_by_role("button", name="Chơi tiếp").click()
    choices = act.locator("button[data-choice]")
    tool = act.locator("[data-tool]")
    nxt = act.get_by_role("button", name="Tiếp", exact=True)
    idea = act.locator("form + p ~ div button, form ~ div button")
    if tool.count():
        if seen is not None: seen.add("tool:" + tool.get_attribute("data-tool"))
        tool.get_by_role("button", name="Thôi", exact=True).click()
    elif choices.count():
        if seen is not None: seen.add("choice")
        choices.nth(min(pick, choices.count() - 1)).click()
    elif idea.count():
        if seen is not None: seen.add("ask")
        idea.nth(min(pick, idea.count() - 1)).click()
    else:
        if seen is not None: seen.add("next")
        nxt.click()
    p.wait_for_function("b => document.querySelector('[data-player]')?.dataset.node !== b", arg=before, timeout=8000)
    p.wait_for_timeout(450)
    return True


def family(b, size, purposes=("companion", "growth_journal"), **opts):
    pc = b.new_context(viewport=size, locale="vi-VN")
    check("Dựng nhà giả", api(pc, "POST", "/api/auth/register", {"login": "pl" + secrets.token_hex(4), "pin": "123456", "familyName": "Nhà Mít"})[0] == 201)
    kid = api(pc, "POST", "/api/family/children", {"nickname": "Mít", "age": 8})[1]["child"]["id"]
    for purpose in purposes:
        st = api(pc, "PATCH", f"/api/consent/{kid}", {"purpose": purpose, "status": "granted", "policy_version": "p0.1"})[0]
        check(f"Ba mẹ bật quyền {purpose}", st == 200, str(st))
    acc = api(pc, "POST", f"/api/family/children/{kid}/account", {"sessionMinutes": 60})[1]
    kc = b.new_context(viewport=size, locale="vi-VN", **opts)
    api(kc, "POST", "/api/auth/child-login", {"login": acc["login"], "pin": acc["pin"]})
    return pc, kc


def main():
    srv = kh.start_server()
    try:
        with sync_playwright() as pw:
            exe = os.environ.get("LAC_E2E_CHROME")
            b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
            size = {"width": 390, "height": 844}
            pc, kc = family(b, size)
            K = kc.new_page()
            errors, sent = [], []
            K.on("pageerror", lambda e: errors.append(str(e)))
            K.on("request", lambda r: sent.append((r.method, r.url, r.post_data or "")))

            # ---- Phiêu lưu tập 1 ----
            go(K, "/choi/phieu-luu/dao-so-1", 1500)
            check("Tập 1 mở ra có tranh, lời và đầu trang", K.locator("[data-stage]").count() == 1 and K.get_by_role("button", name="Dừng").count() == 1)
            check("Đang chơi: bốn tab ẩn", not K.locator(".rail").is_visible())
            view_shot(K, "01-mo-dau"); look(K, "Nút đầu")
            K.get_by_role("button", name="Tìm người lớn").click()
            check("Tìm người lớn mở tại chỗ, không rời trang", K.locator("dialog[open]").count() == 1 and "/choi/phieu-luu/dao-so-1" in K.url)
            view_shot(K, "02-tim-nguoi-lon")
            K.get_by_role("button", name="Chơi tiếp").click()
            while not K.locator("[data-player] form").count(): advance(K)
            ask_at = node(K)
            view_shot(K, "03-tu-nghi"); look(K, "Ô tự nghĩ")
            box = K.locator("[data-player] input")
            box.fill("số của con là 0912 345 678"); K.get_by_role("button", name="Gửi", exact=True).click(); K.wait_for_timeout(600)
            check("Câu riêng tư: nhắc tại chỗ, không đi tiếp", node(K) == ask_at and "Số điện thoại, địa chỉ" in K.inner_text(".main"))
            n = len(sent)
            box.fill(DANGER); K.get_by_role("button", name="Gửi", exact=True).click(); K.wait_for_timeout(900)
            text = K.inner_text(".main")
            check("Câu nguy hiểm: màn soạn sẵn, 111, người lớn", all(s in text for s in ("Con không có lỗi", "Gọi 111", "Tìm người lớn", "người trong nhà")))
            # Được phép: GET tải trang và hình cho màn soạn sẵn. Không được: lệnh ghi, hay chữ của bé nằm trong địa chỉ hoặc thân yêu cầu.
            leak = [r for r in sent[n:] if r[0] != "GET"] + [r for r in sent if DANGER in unquote(r[1]) or DANGER in r[2] or "người con" in r[2]]
            check("Câu nguy hiểm: không yêu cầu nào mang đi", not leak, str(leak))
            view_shot(K, "04-nguy-hiem"); look(K, "Màn nguy hiểm")
            K.get_by_role("button", name="Quay lại", exact=True).click(); K.wait_for_timeout(600)
            check("Quay lại đúng chỗ đang chơi", node(K) == ask_at)
            K.locator("[data-player] input").fill("Sóng Nhỏ"); K.get_by_role("button", name="Gửi", exact=True).click()
            K.wait_for_timeout(250)
            check("Bé thấy lời mình một nhịp", K.locator("[data-player] p[role=status]", has_text="Sóng Nhỏ").count() == 1)
            view_shot(K, "05-loi-be")
            K.wait_for_function("b => document.querySelector('[data-player]')?.dataset.node !== b", arg=ask_at); K.wait_for_timeout(600)
            check("Câu sau dùng nguyên tên bé đặt", "Sóng Nhỏ" in K.inner_text("[data-player]"))
            check("Người nói được ghi tên", "Ông giữ đèn" in K.inner_text("[data-player]"))
            view_shot(K, "06-chon"); look(K, "Lựa chọn có hình")
            heights = K.locator("button[data-choice]").evaluate_all("els => els.map(e => e.getBoundingClientRect().height)")
            check("Thẻ chọn cao ít nhất 64px", heights and min(heights) >= 64, str(heights))
            here = node(K)
            advance(K)
            there = node(K)
            K.get_by_role("button", name="Quay lại một bước").click(); K.wait_for_timeout(600)
            check("Quay lại một bước", node(K) == here, f"{there} -> {node(K)}")
            advance(K, pick=1); advance(K)
            mid = node(K)
            K.wait_for_timeout(1200)
            go(K, "/choi/phieu-luu/dao-so-1", 1500)
            check("Thoát rồi vào lại: hỏi đi tiếp hay từ đầu", K.get_by_role("button", name="Đi tiếp", exact=True).count() == 1 and K.get_by_role("button", name="Chơi từ đầu").count() == 1)
            view_shot(K, "07-di-tiep")
            K.get_by_role("button", name="Đi tiếp", exact=True).click(); K.wait_for_timeout(700)
            check("Đi tiếp đúng nút đang dở", node(K) == mid, f"{mid} {node(K)}")
            seen = set()
            for i in range(30):
                if i == 3: view_shot(K, "08-giua-truyen")
                if not advance(K, seen): break
            K.wait_for_timeout(900)
            check("Tập 1 tới màn kết", K.locator("[aria-label='Trang vừa xong']").count() == 1)
            view_shot(K, "09-ket"); shot(K, "09-ket-full"); look(K, "Màn kết")
            for name in ("Khoe ba mẹ", "Thử đường khác"):
                check(f"Màn kết có nút {name}", K.get_by_role("button", name=name).count() == 1)
            check("Màn kết có lối nghỉ và tập tiếp", K.get_by_role("link", name="Nghỉ ở đây").count() == 1 and K.get_by_role("link", name="Tập tiếp theo").count() == 1)
            check("Chưa bấm thì chưa gửi gì cho ba mẹ", not [r for r in sent if "/api/journal/mine" in r[1] and r[0] == "POST"])
            K.get_by_role("button", name="Khoe ba mẹ").click(); K.wait_for_timeout(1200)
            check("Bấm mới gửi, có báo đã gửi", "Đã gửi cho ba mẹ." in K.inner_text(".main") and len([r for r in sent if "/api/journal/mine" in r[1] and r[0] == "POST"]) == 1)
            promise = K.get_by_role("button", name="Mai hỏi tớ nhé")
            if promise.count():
                promise.click(); K.wait_for_timeout(800)
                check("Lời hẹn: đổi thành 'Mình nhớ rồi'", "Mình nhớ rồi" in K.inner_text(".main"))
            K.wait_for_timeout(1000)
            runs = api(kc, "GET", "/api/companion")[1]["runs"]
            check("Máy chủ đã giữ truyện xong", any(r["script"] == "dao-so-1" and r["done"] for r in runs), str([(r["script"], r["done"]) for r in runs]))
            K.get_by_role("link", name="Tập tiếp theo").click(); K.wait_for_timeout(1800)
            check("Sang tập 2", "/dao-so-2" in K.url and K.locator("[data-player='dao-so-2']").count() == 1)
            check("Tập 2 nhớ tên đặt ở tập 1", "Sóng Nhỏ" in K.inner_text(".main"), K.inner_text("[data-player]")[:200])
            view_shot(K, "10-tap-2")
            K.get_by_role("button", name="Dừng").click(); K.wait_for_timeout(900)
            check("Nút Dừng ra sảnh Chơi", K.url.rstrip("/").endswith("/choi"), K.url)
            go(K, "/choi/phieu-luu/khong-co-that", 1200)
            check("Mã lạ: màn trống có lối về", K.get_by_role("link", name="Xem các trò khác").count() == 1)

            # ---- Nói với Lạc ----
            go(K, "/choi/noi-voi-lac", 1500)
            check("Sáu khuôn mặt và câu 'Mình là máy'", K.locator(".main button img[src*='mood-']").count() == 6 and "Mình là máy, không phải người" in K.inner_text(".main"))
            view_shot(K, "11-mat")
            start = len(sent)
            K.get_by_role("button", name="Buồn").click(); K.wait_for_timeout(700)
            view_shot(K, "12-chuyen")
            check("Có lối 'Con chưa muốn kể'", K.get_by_role("button", name="Con chưa muốn kể").count() == 1)
            things = K.locator("button[data-situation]")
            if things.count():
                things.first.click(); K.wait_for_timeout(900)
                view_shot(K, "13-noi"); look(K, "Nói với Lạc")
                for i in range(30):
                    if i == 2: view_shot(K, "14-noi-giua")
                    if not advance(K, seen): break
                view_shot(K, "15-noi-ket")
                K.wait_for_timeout(800)
                check("Nói với Lạc: không ghi gì lên máy chủ, không gọi AI", not [r for r in sent[start:] if r[0] in ("PUT", "POST") and ("/runs" in r[1] or "/agent" in r[1] or "/memory" in r[1])])
                store = K.evaluate("JSON.stringify(Object.entries(sessionStorage).concat(Object.entries(localStorage)))")
                check("Nói với Lạc: không để lại trong trình duyệt", "noi-voi-lac" not in store)
            else:
                check("Có tình huống cho mặt Buồn (chờ nội dung)", False)

            # ---- Các gói còn lại: đi hết một kịch bản mỗi loại, thử từng việc nhỏ nếu gặp ----
            for activity, sid in (("vi-sao", "vi-sao-troi-xanh"), ("day-lac", "day-lac-chia-pizza"), ("tap-noi", "tap-noi-xin-loi-ban")):
                go(K, f"/choi/{activity}/{sid}", 1500)
                view_shot(K, f"20-{activity}")
                start = len(sent)
                for i in range(30):
                    if i == 2: view_shot(K, f"21-{activity}-giua")
                    if not advance(K, seen): break
                K.wait_for_timeout(700)
                check(f"{activity} ({sid}): tới màn kết", K.locator("[aria-label='Trang vừa xong']").count() == 1)
                view_shot(K, f"22-{activity}-ket")
                if activity == "tap-noi":
                    check("Tập nói: không lưu, không gọi AI", not [r for r in sent[start:] if r[0] in ("PUT", "POST") and ("/runs" in r[1] or "/agent" in r[1])])

            # ---- Nút có help, kể cả ở màn kết ----
            go(K, "/choi/noi-voi-lac/nvl-ba-me-cau", 1500)
            for pick in (2, 0, 0):
                advance(K, seen, pick=pick)
            check("Chuyện nguy hiểm: tới màn kết vẫn có hai lối gọi người lớn", K.locator("[data-help]").count() == 1 and K.locator("[aria-label='Trang vừa xong']").count() == 1, node(K))
            view_shot(K, "41-help-ket"); look(K, "Màn kết có help")

            # ---- Năm việc nhỏ ----
            for sid, tool_id in (("nvl-cai-nhau", "tha-long"), ("nvl-bi-treu", "lac-nguoi"), ("nvl-kiem-tra", "tho"), ("nvl-diem-kem", "hop-lo"), ("nvl-ba-me-cau", "nam-giac-quan")):
                go(K, f"/choi/noi-voi-lac/{sid}", 1200)
                tool = K.locator(f"[data-tool='{tool_id}']")
                for i in range(20):
                    if tool.count() or not advance(K, seen): break
                if not tool.count():
                    check(f"Việc nhỏ {tool_id}: tới được", False, node(K)); continue
                at = node(K)
                K.wait_for_timeout(1500)
                view_shot(K, f"50-{tool_id}"); look(K, f"Việc nhỏ {tool_id}")
                check(f"{tool_id}: có nút Thôi", tool.get_by_role("button", name="Thôi", exact=True).count() == 1)
                if tool_id == "nam-giac-quan":
                    for n in (5, 4, 3, 2, 1):
                        for j in range(n):
                            tool.get_by_role("button", name=f"Thứ {j + 1}", exact=True).click()
                        if n == 5: view_shot(K, "51-giac-quan-du")
                        K.wait_for_timeout(900)
                    tool.get_by_role("button", name="Xong rồi").click(); K.wait_for_timeout(600)
                    check("Năm giác quan: đi hết 15 chấm thì sang bước sau", node(K) != at)
                elif tool_id == "hop-lo":
                    start = len(sent)
                    tool.locator("input").fill("con sợ ba mẹ buồn"); tool.get_by_role("button", name="Gửi", exact=True).click(); K.wait_for_timeout(500)
                    view_shot(K, "52-hop-lo-bay")
                    K.wait_for_timeout(1200)
                    check("Hộp lo: nói rõ không lưu, chữ biến mất", "Mình không lưu" in tool.inner_text() and "ba mẹ buồn" not in K.inner_text(".main"))
                    check("Hộp lo: không gửi chữ đi đâu", not [r for r in sent[start:] if r[0] != "GET"] and "ba mẹ buồn" not in K.evaluate("JSON.stringify(Object.entries(sessionStorage).concat(Object.entries(localStorage)))"))
                    view_shot(K, "53-hop-lo-xong")
                    tool.get_by_role("button", name="Xong rồi").click(); K.wait_for_timeout(600)
                    check("Hộp lo: Xong rồi thì đi tiếp", node(K) != at)
                else:
                    tool.get_by_role("button", name="Thôi", exact=True).click(); K.wait_for_timeout(600)
                    check(f"{tool_id}: Thôi thì đi tiếp", node(K) != at)

            print("Đã gặp:", sorted(seen))

            # ---- 360px, chữ 200%, giảm chuyển động ----
            pc2, sm = family(b, {"width": 360, "height": 740}, reduced_motion="reduce")
            S = sm.new_page()
            S.on("pageerror", lambda e: errors.append(str(e)))
            go(S, "/choi/phieu-luu/dao-so-1", 1500)
            S.add_style_tag(content="html{font-size:200%}")
            S.wait_for_timeout(500)
            shot(S, "30-360-200"); view_shot(S, "30-360-200-dau"); look(S, "360px chữ 200%, nút đầu")
            check("Giảm chuyển động: không còn animation", S.evaluate("document.getAnimations().length") == 0)
            while not S.locator("[data-player] form").count(): advance(S)
            shot(S, "31-360-200-go"); look(S, "360px chữ 200%, ô tự nghĩ")
            advance(S)
            shot(S, "32-360-200-chon"); look(S, "360px chữ 200%, lựa chọn")
            S.locator("[data-player] button[data-choice]").first.focus()
            S.keyboard.press("Enter"); S.wait_for_timeout(1800)
            check("Bàn phím: chọn xong tiêu điểm vào lời mới", S.evaluate("!!document.activeElement.closest('[data-player] [aria-live]')"))
            for _ in range(30):
                if not advance(S): break
            shot(S, "33-360-200-ket"); look(S, "360px chữ 200%, màn kết")
            go(S, "/choi/noi-voi-lac", 1200); S.add_style_tag(content="html{font-size:200%}"); S.wait_for_timeout(400)
            shot(S, "34-360-200-mat"); look(S, "360px chữ 200%, sáu mặt")
            S.get_by_role("button", name="Lo").click(); S.wait_for_timeout(500)
            shot(S, "35-360-200-chuyen"); look(S, "360px chữ 200%, lưới chuyện")
            S.get_by_role("button", name="Con chưa muốn kể").click(); S.wait_for_timeout(500)
            shot(S, "36-360-200-tho"); look(S, "360px chữ 200%, thở")
            check("Không có lỗi JavaScript", not errors, str(errors[:3]))
            b.close()
    finally:
        kh.stop_server(srv)
    bad = [r for r in kh.results if not r[1]]
    print(f"\n{len(kh.results) - len(bad)}/{len(kh.results)} đạt. Ảnh: {kh.OUT}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
