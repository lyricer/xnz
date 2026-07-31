import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const imageExts = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".svg"]);

function ensureDir(relativeDir) {
  const absoluteDir = path.join(root, relativeDir);
  fs.mkdirSync(absoluteDir, { recursive: true });
  return absoluteDir;
}

function listImages(relativeDir) {
  const absoluteDir = ensureDir(relativeDir);

  return fs
    .readdirSync(absoluteDir)
    .filter((fileName) => imageExts.has(path.extname(fileName).toLowerCase()));
}

function hasImageWithPrefix(relativeDir, prefix) {
  /**
   * 按前缀判断是否已有素材，方便后续用 gallery-01-real.jpg 这类文件名替换默认图。
   * 这样脚本只补缺失项，不会覆盖设计师或用户手动放入的真实图片。
   */
  return listImages(relativeDir).some((fileName) =>
    path.basename(fileName, path.extname(fileName)).startsWith(prefix)
  );
}

function writeIfMissing(relativePath, contents) {
  const absolutePath = path.join(root, relativePath);

  if (fs.existsSync(absolutePath)) {
    return;
  }

  fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
  fs.writeFileSync(absolutePath, contents, "utf8");
}

function escapeXml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function svg({ width, height, title, subtitle, palette = "game", shape = "card" }) {
  const palettes = {
    game: ["#120b86", "#f33f79", "#ffdd4d", "#f7f7ff"],
    neon: ["#0b1027", "#54e6ff", "#ff4e9a", "#ffffff"],
    candy: ["#fff4f7", "#f36a9d", "#1e56d8", "#2d2730"],
    sunny: ["#fff8d8", "#ffc84b", "#2678d8", "#2f2a21"],
    mint: ["#e9fff7", "#55d6a5", "#3057ff", "#26312d"]
  };
  const [bg, accent, accentTwo, text] = palettes[palette] ?? palettes.game;
  const radius = shape === "banner" ? 34 : shape === "logo" ? 0 : 18;
  const safeTitle = escapeXml(title);
  const safeSubtitle = escapeXml(subtitle);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">${safeTitle}</title>
  <desc id="desc">${safeSubtitle}</desc>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${bg}"/>
      <stop offset="0.58" stop-color="${accent}" stop-opacity="0.78"/>
      <stop offset="1" stop-color="${accentTwo}" stop-opacity="0.88"/>
    </linearGradient>
    <pattern id="grid" width="54" height="54" patternUnits="userSpaceOnUse">
      <path d="M0 53.5H54M53.5 0V54" stroke="#ffffff" stroke-opacity="0.13"/>
    </pattern>
  </defs>
  <rect width="${width}" height="${height}" rx="${radius}" fill="url(#bg)"/>
  <rect width="${width}" height="${height}" rx="${radius}" fill="url(#grid)"/>
  <circle cx="${Math.round(width * 0.82)}" cy="${Math.round(height * 0.28)}" r="${Math.round(Math.min(width, height) * 0.24)}" fill="#ffffff" opacity="0.18"/>
  <circle cx="${Math.round(width * 0.16)}" cy="${Math.round(height * 0.76)}" r="${Math.round(Math.min(width, height) * 0.18)}" fill="#ffffff" opacity="0.14"/>
  <path d="M${Math.round(width * 0.08)} ${Math.round(height * 0.28)}h${Math.round(width * 0.18)}M${Math.round(width * 0.17)} ${Math.round(height * 0.18)}v${Math.round(height * 0.2)}" stroke="#ffffff" stroke-width="${Math.max(5, Math.round(width / 140))}" stroke-linecap="round" opacity="0.72"/>
  <path d="M${Math.round(width * 0.74)} ${Math.round(height * 0.68)}c${Math.round(width * 0.06)}-${Math.round(height * 0.08)} ${Math.round(width * 0.14)}-${Math.round(height * 0.08)} ${Math.round(width * 0.2)} 0" stroke="#ffffff" stroke-width="${Math.max(5, Math.round(width / 150))}" stroke-linecap="round" fill="none" opacity="0.72"/>
  <g font-family="'PingFang TC', 'Noto Sans TC', Arial, sans-serif" text-anchor="middle">
    <text x="50%" y="${shape === "banner" ? "48%" : "47%"}" fill="${text}" font-size="${Math.max(18, Math.round(width / (shape === "banner" ? 17 : 13)))}" font-weight="900">${safeTitle}</text>
    <text x="50%" y="${shape === "banner" ? "64%" : "59%"}" fill="${text}" opacity="0.82" font-size="${Math.max(12, Math.round(width / (shape === "banner" ? 46 : 30)))}" font-weight="700">${safeSubtitle}</text>
  </g>
</svg>`;
}

if (listImages("public/images/logo").length === 0) {
  writeIfMissing(
    "public/images/logo/default-logo.svg",
    svg({
      width: 128,
      height: 128,
      title: "XNZ",
      subtitle: "Logo",
      palette: "candy",
      shape: "logo"
    })
  );
}

if (listImages("public/images/home-status-banner").length === 0) {
  writeIfMissing(
    "public/images/home-status-banner/default-hero-banner.svg",
    svg({
      width: 1280,
      height: 210,
      title: "贪玩歌姬小宁子",
      subtitle: "唱歌 / 游戏 / Vlog",
      palette: "game",
      shape: "banner"
    })
  );
}

if (listImages("public/images/home-profile").length === 0) {
  writeIfMissing(
    "public/images/home-profile/default-profile.svg",
    svg({
      width: 720,
      height: 720,
      title: "XNZ",
      subtitle: "Profile placeholder",
      palette: "neon"
    })
  );
}

const galleryDefaults = [
  ["gallery-01", "gallery-01.svg", "Gallery 01", "Replace with photo", "sunny"],
  ["gallery-02", "gallery-02.svg", "Gallery 02", "Replace with photo", "candy"],
  ["gallery-03", "gallery-03.svg", "Gallery 03", "Replace with photo", "mint"],
  ["gallery-04", "gallery-04.svg", "Gallery 04", "Replace with photo", "neon"],
  ["gallery-05", "gallery-05.svg", "Gallery 05", "Replace with photo", "mint"],
  ["gallery-06", "gallery-06.svg", "Gallery 06", "Replace with photo", "candy"],
  ["gallery-07", "gallery-07.svg", "Gallery 07", "Replace with photo", "sunny"],
  ["gallery-08", "gallery-08.svg", "Gallery 08", "Replace with photo", "neon"]
];

galleryDefaults.forEach(([prefix, fileName, title, subtitle, palette]) => {
  if (hasImageWithPrefix("public/images/home-gallery", prefix)) {
    return;
  }

  writeIfMissing(
    `public/images/home-gallery/${fileName}`,
    svg({ width: 480, height: 640, title, subtitle, palette })
  );
});
