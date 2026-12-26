// npm run dev:noi: máy giọng (đọc và nghe, ở 127.0.0.1) cùng next dev, tắt cùng nhau. Chỉ để xem thử bằng nhà giả.
// Tham số thêm được chuyển cho next dev, ví dụ: npm run dev:noi -- -p 3431
import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const web = fileURLToPath(new URL("..", import.meta.url));
const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
const env = { ...process.env, LAC_VOICE_STT: "1", LAC_LISTEN: "1" };
const children = [
  ["máy giọng", [fileURLToPath(new URL("../../voice/server.mjs", import.meta.url))]],
  ["web", [next, "dev", ...process.argv.slice(2)]],
].map(([name, args]) => {
  const child = spawn(process.execPath, args, { cwd: web, env, stdio: "inherit" });
  child.on("exit", (code) => { if (!stopping) console.log(`[dev:noi] ${name} đã dừng (${code ?? "bị tắt"}), tắt phần còn lại.`); stop(code ?? 1); });
  return child;
});

let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (child.exitCode !== null || child.signalCode !== null) continue;
    // Windows không tắt tiến trình con theo cha: dùng taskkill cho đúng cây của tiến trình do mình mở.
    if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    else child.kill("SIGTERM");
  }
  process.exitCode = code;
}
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => stop(0));
