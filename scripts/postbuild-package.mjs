import { existsSync, renameSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const PROJECT_ROOT = process.cwd();
const DIST_DIR_NAME = "dist";
const RELEASE_DIR_NAME = "xnzxnz.com";
const RELEASE_ZIP_NAME = `${RELEASE_DIR_NAME}.zip`;
const LEGACY_ZIP_NAME = "dist.zip";

const distDirPath = resolve(PROJECT_ROOT, DIST_DIR_NAME);
const releaseDirPath = resolve(PROJECT_ROOT, RELEASE_DIR_NAME);
const releaseZipPath = resolve(PROJECT_ROOT, RELEASE_ZIP_NAME);
const legacyZipPath = resolve(PROJECT_ROOT, LEGACY_ZIP_NAME);

function removeIfExists(targetPath) {
  if (!existsSync(targetPath)) {
    return;
  }

  /**
   * postbuild 只清理本项目构建产物：
   * - dist
   * - xnzxnz.com
   * - xnzxnz.com.zip
   * 这样不会误删同仓库内其它站点的文件。
   */
  rmSync(targetPath, { force: true, recursive: true });
}

function ensureZipCommandAvailable() {
  const result = spawnSync("zip", ["-v"], {
    stdio: "ignore"
  });

  if (result.error || result.status !== 0) {
    throw new Error("zip command is not available. Install zip and run pnpm run build again.");
  }
}

function zipReleaseDirectory() {
  const zipArgs = [
    "-rq",
    RELEASE_ZIP_NAME,
    RELEASE_DIR_NAME,
    "-x",
    "*.DS_Store",
    "*/.DS_Store",
    "__MACOSX/*",
    "*/__MACOSX/*",
    "._*",
    "*/._*"
  ];

  const result = spawnSync("zip", zipArgs, {
    cwd: PROJECT_ROOT,
    stdio: "inherit"
  });

  if (result.error || result.status !== 0) {
    throw new Error("zip packaging failed. Check terminal output for details.");
  }
}

function main() {
  if (!existsSync(distDirPath)) {
    throw new Error(`Build directory not found: ${distDirPath}. Make sure astro build succeeds first.`);
  }

  removeIfExists(releaseDirPath);
  removeIfExists(releaseZipPath);
  removeIfExists(legacyZipPath);

  renameSync(distDirPath, releaseDirPath);

  ensureZipCommandAvailable();
  zipReleaseDirectory();

  console.log("\nPostbuild packaging completed:");
  console.log(`- Directory: ${releaseDirPath}`);
  console.log(`- Zip: ${releaseZipPath}`);
}

main();
