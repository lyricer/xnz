import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

/**
 * XNZ 静态站配置：
 * 1. 沿用参考项目的 Astro 静态输出方式，部署时只需要上传生成后的静态文件。
 * 2. trailingSlash 维持为 never，避免同一个首页出现多个 URL 形态。
 * 3. sitemap 只在本项目内生效，不会影响同仓库里的其它 wiki 站点。
 */
export default defineConfig({
  site: "https://xnzxnz.com",
  output: "static",
  trailingSlash: "never",
  integrations: [sitemap()]
});
