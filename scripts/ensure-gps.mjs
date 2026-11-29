import { existsSync } from "node:fs";
import { execSync } from "node:child_process";
import path from "node:path";

const root = process.cwd();
const builtIndex = path.join(root, "public", "gps-app", "index.html");
const gpsDir = path.join(root, "GPS");
const gpsNodeModules = path.join(gpsDir, "node_modules");

if (existsSync(builtIndex)) {
  process.exit(0);
}

if (!existsSync(path.join(gpsDir, "package.json"))) {
  process.exit(0);
}

if (!existsSync(gpsNodeModules)) {
  console.log("[ensure-gps] Installing GPS module dependencies...");
  execSync("npm --prefix GPS install", { stdio: "inherit" });
}

console.log("[ensure-gps] Building GPS module into public/gps-app...");
execSync("npm --prefix GPS run build", { stdio: "inherit" });
