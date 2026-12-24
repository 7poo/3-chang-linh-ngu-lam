// Chạy toàn bộ web/tests/**/*.test.ts theo thứ tự tên tệp tất định, giống nhau trên PowerShell và bash.
// Không dùng glob của shell để hai đường chạy (npm test, harness, CI) cho cùng một danh sách tệp.
import { readdirSync, statSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const webDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const testsDir = join(webDir, "tests");

function collect(dir) {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...collect(full));
    else if (name.endsWith(".test.ts")) out.push(full);
  }
  return out;
}

const files = collect(testsDir).map((f) => relative(webDir, f).split(sep).join("/"));
if (files.length === 0) {
  console.error("Không tìm thấy tệp *.test.ts nào trong web/tests");
  process.exit(1);
}
const res = spawnSync(process.execPath, ["--test", ...files], { cwd: webDir, stdio: "inherit" });
process.exit(res.status ?? 1);
