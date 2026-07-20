import * as cheerio from "cheerio";

export interface PageMeta {
  title?: string;
  image?: string;
  siteName?: string;
}

function metaContent($: cheerio.CheerioAPI, property: string): string | undefined {
  return (
    $(`meta[property="${property}"]`).attr("content")?.trim() ||
    $(`meta[name="${property}"]`).attr("content")?.trim() ||
    undefined
  );
}

/** Extracts basic page metadata (title/image/site name) from fetched HTML. */
export function getPageMeta(html: string, sourceUrl: string): PageMeta {
  const url = new URL(sourceUrl);
  const $ = cheerio.load(html);

  return {
    title: metaContent($, "og:title") ?? ($("title").first().text().trim() || undefined),
    image: metaContent($, "og:image"),
    siteName: metaContent($, "og:site_name") ?? url.hostname,
  };
}
