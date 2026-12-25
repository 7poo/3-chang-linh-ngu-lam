// Một lệnh cài giọng nói: node voice/setup.mjs. Tải đúng tệp đã ghim từ GitHub release của sherpa-onnx, kiểm sha256 rồi mới giải nén.
import { createHash } from "node:crypto";
import { execFileSync, execSync } from "node:child_process";
import { createReadStream, createWriteStream, existsSync, mkdirSync, mkdtempSync, renameSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const here = dirname(fileURLToPath(import.meta.url));
const models = join(here, "models");
const BASE = "https://github.com/k2-fsa/sherpa-onnx/releases/download";
const FILES = [
  { dir: "vits-piper-vi_VN-vais1000-medium", url: `${BASE}/tts-models/vits-piper-vi_VN-vais1000-medium.tar.bz2`, sha256: "fa1367710767d36ed5cf13b4a449e20c35ffd12791c2e47c2e64142bfa55551a" },
  { dir: "sherpa-onnx-zipformer-vi-int8-2025-04-20", url: `${BASE}/asr-models/sherpa-onnx-zipformer-vi-int8-2025-04-20.tar.bz2`, sha256: "48d0fdc9b3515eb9b00c4dfec2883207ee5ebe5c95b1959e7afce87fc3391938" },
];

if (!existsSync(join(here, "node_modules", "sherpa-onnx-node"))) {
  console.log("Cài sherpa-onnx-node (theo package-lock)...");
  execSync("npm ci --no-audit --no-fund", { cwd: here, stdio: "inherit" }); // chuỗi cố định: npm trên Windows cần shell
}
mkdirSync(models, { recursive: true });
// tar của Windows đọc được đường dẫn "C:\..."; tar trong Git Bash thì không.
const tar = process.platform === "win32" ? join(process.env.SystemRoot ?? "C:\\Windows", "System32", "tar.exe") : "tar";

for (const f of FILES) {
  if (existsSync(join(models, f.dir))) { console.log(`Đã có ${f.dir}`); continue; }
  const tmp = mkdtempSync(join(models, ".tai-"));
  try {
    console.log(`Tải ${f.url}`);
    const res = await fetch(f.url);
    if (!res.ok || !res.body) throw new Error(`Tải hỏng: HTTP ${res.status}`);
    const archive = join(tmp, "a.tar.bz2");
    await pipeline(Readable.fromWeb(res.body), createWriteStream(archive));
    const hash = createHash("sha256");
    await pipeline(createReadStream(archive), hash);
    const got = hash.digest("hex");
    if (got !== f.sha256) throw new Error(`sha256 không khớp (${got}). Không dùng tệp này.`);
    const out = join(tmp, "out");
    mkdirSync(out);
    execFileSync(tar, ["-xf", archive, "-C", out], { stdio: "inherit" });
    renameSync(join(out, f.dir), join(models, f.dir));
    console.log(`Xong ${f.dir}`);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
console.log("\nChạy giọng nói:  node voice/server.mjs\nBật cả bộ nghe:  đặt LAC_VOICE_STT=1 trước khi chạy");
