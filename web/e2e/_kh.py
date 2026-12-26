"""Đồ dùng chung cho e2e: ghi kết quả, gọi API, dựng nhà giả, dừng máy chủ (chỉ máy chủ do chính bài kiểm mở)."""
import json, os, secrets, subprocess, tempfile

PORT = 3851
BASE = os.environ.get("LAC_E2E_BASE") or f"http://localhost:{PORT}"
OUT = os.environ.get("LAC_E2E_OUT") or tempfile.mkdtemp(prefix="lac-e2e-")
os.makedirs(OUT, exist_ok=True)
results = []


def check(name, ok, detail=""):
    results.append((name, bool(ok)))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail else ""), flush=True)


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


def overflow(page):
    return page.evaluate("document.documentElement.scrollWidth - window.innerWidth")


def family(b, size, purposes, **opts):
    """Nhà giả: (ngữ cảnh ba mẹ, ngữ cảnh con đã đăng nhập bằng máy riêng)."""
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
