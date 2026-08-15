import fs from "node:fs";
import path from "node:path";

export interface ImageItem {
  image: string;
  alt: string;
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface LatestUpdate {
  title: string;
  detail: string;
  sourceLabel: string;
  sourceUrl: string;
}

export interface SiteData {
  title: string;
  navLabel: string;
  logo: ImageItem;
  hero: ImageItem;
  profileImage: ImageItem;
  socialLinks: SocialLink[];
  notice: {
    title: string;
    subtitle: string;
  };
  intro: {
    heading: string;
    name: string;
    paragraphs: string[];
  };
  latestUpdates: LatestUpdate[];
  gallery: ImageItem[];
  footer: {
    copyright: string;
    contact: string;
  };
}

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".svg"]);

function isImage(fileName: string): boolean {
  return IMAGE_EXTENSIONS.has(path.extname(fileName).toLowerCase());
}

function readableName(fileName: string): string {
  return path
    .basename(fileName, path.extname(fileName))
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isGeneratedDefault(fileName: string): boolean {
  const baseName = path.basename(fileName, path.extname(fileName));

  /**
   * 默认图只承担“先把页面撑起来”的职责。
   * 当用户后续放入真实图片时，这里把默认图排到后面，避免真实素材被默认图挡住。
   */
  return baseName.startsWith("default-") || /^gallery-\d{2}$/.test(baseName);
}

function sortImages(a: string, b: string): number {
  const priorityA = isGeneratedDefault(a) ? 1 : 0;
  const priorityB = isGeneratedDefault(b) ? 1 : 0;

  if (priorityA !== priorityB) {
    return priorityA - priorityB;
  }

  return a.localeCompare(b, "zh-Hant");
}

function publicUrl(relativeDir: string, fileName: string): string {
  /**
   * Astro 会把 public 目录作为网站根目录发布。
   * 这里统一把本地目录转换成浏览器可访问的 URL，避免组件里散落路径拼接逻辑。
   */
  const publicRelativeDir = relativeDir
    .replace(/^public[\\/]/, "")
    .split(path.sep)
    .join("/");

  return `/${publicRelativeDir}/${encodeURIComponent(fileName)}`;
}

function readImages(relativeDir: string): ImageItem[] {
  const absoluteDir = path.join(process.cwd(), relativeDir);

  try {
    return fs
      .readdirSync(absoluteDir)
      .filter(isImage)
      .sort(sortImages)
      .map((fileName, index) => ({
        image: publicUrl(relativeDir, fileName),
        alt: readableName(fileName) || `XNZ image ${index + 1}`
      }));
  } catch {
    /**
     * 读取失败时返回空数组，让调用方走默认图。
     * 这样缺目录或缺图片都不会让页面构建失败，适合早期搭站阶段逐步补素材。
     */
    return [];
  }
}

function firstImage(relativeDir: string, fallback: ImageItem): ImageItem {
  return readImages(relativeDir)[0] ?? fallback;
}

const galleryItems = readImages("public/images/home-gallery");

export const siteData: SiteData = {
  title: "贪玩歌姬小宁子",
  navLabel: "關於網站",
  logo: firstImage("public/images/logo", {
    image: "/images/logo/default-logo.svg",
    alt: "贪玩歌姬小宁子站点标识"
  }),
  hero: firstImage("public/images/home-status-banner", {
    image: "/images/home-status-banner/default-hero-banner.svg",
    alt: "贪玩歌姬小宁子唱歌游戏 Vlog 首页横幅"
  }),
  profileImage: firstImage("public/images/home-profile", {
    image: "/images/home-profile/default-profile.svg",
    alt: "贪玩歌姬小宁子简介图片"
  }),
  socialLinks: [
    { label: "Youtube", href: "https://www.youtube.com/@xnzxnz" },
    { label: "Bilibili", href: "https://space.bilibili.com/27899754" },
    { label: "Weibo", href: "https://weibo.com/u/2216529910" },
    { label: "抖音", href: "https://www.douyin.com/user/MS4wLjABAAAAR6iHjUDDEP6gvIv4OMnD0ZyulltvQtsA1axnAu2p5-E" }
  ],
  notice: {
    title: "Unofficial Website | 非公式サイト\n(還在建設中)",
    subtitle: "一位不知名粉絲為UP主播建的個人網站"
  },
  intro: {
    heading: "简介",
    name: "贪玩歌姬小宁子",
    paragraphs: [
      "小宁子，Bilibili 公开资料显示为“bilibili 知名游戏UP主”，YouTube 官方频道简介写有唱歌、玩游戏与日常 Vlog，并保留 YouTube、Bilibili、微博与抖音等外部入口。",
      "截至 2026 年 8 月 7 日复核，官方 YouTube RSS 的最新公开视频仍是 7 月 17 日的《Trump Phone 开箱》；微博公开同步列表可稳定核验到 8 月 5 日的 DualSense 信仰蓝相关动态。截至 2026 年 8 月 10 日复核，微博公开同步列表又出现 8 月 8 日阿维塔 07L 与华为乾崑智驾 ADS 5 相关动态。站点只整理这些可公开核验的信息，不补未经证实的个人经历。",
      "本页面是非官方粉丝整理页，后续如补充作品年表、视频清单或平台动态，应继续优先引用官方/本人公开主页。"
    ]
  },
  /**
   * 小宁子公开资料相对分散，因此这里宁可写少一点：
   * 只整理可访问公开主页能核验的身份、平台入口和近期内容方向；
   * 如果微博等动态页只开放部分时间线，就明确写出核验范围，不补未经证实的个人经历。
  */
  latestUpdates: [
    {
      title: "2026-08-08，微博公开同步列表显示小宁子分享阿维塔 07L 与华为乾崑智驾 ADS 5 体验",
      /**
       * 2026-08-10：新浪公开微博详情页直接标注作者、发布时间与原帖文字。
       * 这里仅记录小宁子对阿维塔 07L 与华为乾崑智驾 ADS 5 的公开体验表达，
       * 不把原帖中的品牌宣传表述扩写成独立的性能结论，也不推断商业合作关系。
       * 本轮未下载详情页中的图片或其他媒体资源。
       */
      detail: "2026-08-10 复核新浪公开微博详情页：小宁子于 2026-08-08 20:26 发布阿维塔 07L 与华为乾崑智驾 ADS 5 相关内容，原帖提到复杂路况、突发险情模拟训练与提前规避风险等体验判断。本站只转述公开帖直接表达的产品体验，不延伸推测品牌合作或未公开信息。",
      sourceLabel: "小宁子微博公开详情页（新浪同步）",
      sourceUrl: "https://www.sina.cn/news/detail/5329737970885857.html"
    },
    {
      title: "2026-08-05，微博公开同步列表显示小宁子分享 DualSense 信仰蓝手柄动态",
      /**
       * 2026-08-07：通过可稳定访问的新浪微博公开同步列表核验到 2026-08-05 的最新可见动态。
       * 帖文明确写到她解锁了 PlayStation DualSense 信仰蓝配色，并描述了蓝色调、触控板符号
       * 与核心功能没有变化等内容；这里仅转述帖子直接表达的产品体验，不延伸推测合作关系或未公开信息。
       * 本轮未下载帖子中的图片、视频缩略图或其他媒体资源。
       */
      detail: "2026-08-07 复核新浪微博公开同步列表：最新可见帖发布于 2026-08-05，内容为分享 PlayStation DualSense 信仰蓝配色的外观与细节，并明确表示核心功能没有变化。由于该入口是公开列表同步页，本站只记录其可直接核验的发布时间与文字内容。",
      sourceLabel: "小宁子微博公开列表（新浪同步页）",
      sourceUrl: "https://www.sina.cn/media/2216529910"
    },
    {
      title: "截至 2026-07-31，YouTube 官方频道最新公开视频仍为 7 月 17 日《Trump Phone 开箱》",
      /**
       * 2026-07-31：重新读取官方 RSS，published 字段确认首次公开时间为 2026-07-17T09:26:58+00:00，
       * updated 字段已经更新为 2026-07-25T23:51:01+00:00；两者不能混写成同一个发布日期。
       * 此轮同时撤回一条误写成 2026 年的 Bilibili“工作室放暑假”动态：可追溯原帖实际发布于 2025-06-27。
       * 不记录会持续变化的观看数，也不从影片标题延伸推测产品或人物立场。
       */
      detail: "2026-07-31 复核官方 YouTube RSS：频道 7 月共发布两支长视频，分别为 7 月 4 日的 Steam Machine 全面评测与 7 月 17 日的《特朗普出手机了！美国总统卖的手机有多离谱？Trump Phone 开箱》；后者仍是最新公开视频，RSS 条目于 7 月 25 日更新。本站只记录官方频道可直接核验的标题、发布日期与内容方向。",
      sourceLabel: "小宁子 YouTube 官方 RSS",
      sourceUrl: "https://www.youtube.com/feeds/videos.xml?channel_id=UCvUJ6BwgUGWBHuUd0cv546g"
    },
    {
      title: "Bilibili 公开资料显示为知名游戏 UP 主",
      detail: "截至 2026-07-13 复核可访问公开入口，小宁子 Bilibili 主页仍作为游戏 UP 主的公开平台入口保留；公开资料与投稿列表可能受风控影响而无法稳定读取，本站不写入无法稳定核验的 Bilibili 最新投稿标题。",
      sourceLabel: "小宁子 Bilibili 主页",
      sourceUrl: "https://space.bilibili.com/27899754"
    },
    {
      title: "YouTube 官方频道最新公开视频仍为 2026-07-04",
      /**
       * 2026-07-13 复核说明：RSS 的 published 代表首次公开时间，updated 只代表条目更新；
       * 两者分开记录，避免把 7 月 8 日的条目维护时间误写成新视频发布日期。
       */
      detail: "截至 2026-07-13 复核官方 YouTube RSS，频道最新条目仍为 2026-07-04 发布的《全面评测：你想知道的 Steam Machine 的一切！体验+性能+拆机！》；RSS 同时显示该条目于 2026-07-08 更新。本站据此只记录可由官方 RSS 验证的最新上传。",
      sourceLabel: "小宁子 YouTube RSS",
      sourceUrl: "https://www.youtube.com/feeds/videos.xml?channel_id=UCvUJ6BwgUGWBHuUd0cv546g"
    },
    {
      title: "公开视频描述保留多平台入口",
      detail: "截至 2026-07-13，2026-07-04 最新 YouTube 视频的官方描述继续列出 Bilibili、抖音、小红书、微博与淘宝店铺入口；这些链接只作为公开平台入口整理，不延伸到无法核验的个人信息或短期商业细节。",
      sourceLabel: "2026-07-04 YouTube 视频",
      sourceUrl: "https://www.youtube.com/watch?v=rJxTwujL9dA"
    }
  ],
  gallery: galleryItems.length > 0
    ? galleryItems.slice(0, 8)
    : Array.from({ length: 8 }, (_, index) => ({
        image: `/images/home-gallery/gallery-${String(index + 1).padStart(2, "0")}.svg`,
        alt: `贪玩歌姬小宁子相册占位图 ${index + 1}`
      })),
  footer: {
    copyright: "Copyright © 2026 Miss You 陪伴，無論你需不需要我一直都在...",
    contact: "聯係我(# to @)：support#xnzxnz.com"
  }
};
