import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { findCatalogProduct, renderProductPage, renderRobots, renderSitemap } from "../src/catalog-pages";

const origin = "https://boardgameb2b.com";
const catalog = JSON.parse(readFileSync(new URL("../public/products.json", import.meta.url), "utf8"));

describe("SEO catalog pages", () => {
  it("uses WhatsApp icons without displaying the phone number", () => {
    const homepage = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
    const product = findCatalogProduct("last-call-english-drinking-card-game-for-friends-and-family-parties-125925")!;
    for (const html of [homepage, renderProductPage(product, origin)]) {
      const visibleMarkup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
      expect(visibleMarkup).not.toContain("+86 199 2877 7176");
      expect(visibleMarkup).toContain('/icons/whatsapp.svg');
      expect(visibleMarkup).toContain('aria-label="Chat on WhatsApp"');
      expect(visibleMarkup).toContain("https://wa.me/8619928777176");
    }
  });

  it("renders a unique, indexable product page with visible B2B content", () => {
    const product = findCatalogProduct("last-call-english-drinking-card-game-for-friends-and-family-parties-125925");
    expect(product).toBeTruthy();
    const html = renderProductPage(product!, origin);
    expect(html).toContain(`<link rel="canonical" href="${origin}/products/${product!.slug}">`);
    expect(html).toContain(`<h1>${product!.title}</h1>`);
    expect(html).toContain("B2B inquiry listing");
    expect(html).toContain('"@type":"Product"');
    expect(html).toContain('"@type":"Offer"');
    expect(html).not.toContain('"@type":"AggregateOffer"');
    expect(html).toContain('"name":"Minimum order quantity","value":"1 piece"');
    expect(html).toContain('"telephone":"+86 199 2877 7176"');
    expect(html).toContain("https://wa.me/8619928777176");
    expect(html).toContain("boardgame_01@outlook.com");
    expect(html).toContain(product!.skus[0].name);
  });

  it("publishes the homepage and every current product URL in the sitemap", () => {
    const sitemap = renderSitemap(origin);
    expect(sitemap.match(/<url>/g)).toHaveLength(catalog.products.length+21);
    expect(sitemap.match(/<image:image>/g)).toHaveLength(catalog.products.length);
    expect(sitemap).toContain('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"');
    expect(sitemap).toContain("<lastmod>2026-11-24</lastmod>");
    expect(sitemap).toContain("/products/last-call-english-drinking-card-game");
    expect(sitemap).toContain("/guides/</loc>");
    expect(sitemap).toContain("/custom-board-game-manufacturer</loc>");
    expect(sitemap).toContain("/wholesale-card-games</loc>");
    expect(sitemap).toContain("/private-label-card-game-printing</loc>");
    expect(sitemap).toContain("/low-moq-board-game-supplier</loc>");
    expect(sitemap).toContain("/custom-board-game-packaging</loc>");
    expect(sitemap).toContain("/guides/board-game-sku-image-price-matching-guide</loc>");
    expect(sitemap).toContain("/guides/wholesale-party-card-games-buyer-checklist</loc>");
    expect(sitemap).toContain("/guides/custom-card-game-printing-packaging-inquiry-checklist</loc>");
    expect(sitemap).toContain("/guides/moq-1-board-game-sample-order-plan</loc>");
    expect(sitemap).toContain("/guides/board-game-lead-time-shipping-inquiry-checklist</loc>");
    expect(sitemap).toContain("/guides/wholesale-two-player-board-games-card-games-guide</loc>");
    expect(sitemap).toContain("/guides/board-game-supplier-faq-before-ordering</loc>");
    expect(sitemap).toContain("/guides/wholesale-family-board-games-card-games-assortment-guide</loc>");
    expect(sitemap).toContain("/guides/base-game-expansion-bundle-b2b-sku-guide</loc>");
    expect(sitemap).toContain("/guides/board-game-language-edition-b2b-buying-guide</loc>");
    expect(sitemap).toContain("/guides/wholesale-cooperative-board-games-card-games-guide</loc>");
    expect(sitemap).toContain("/guides/travel-mini-board-games-b2b-buying-guide</loc>");
    expect(sitemap).toContain("/guides/wholesale-conversation-cards-b2b-assortment-guide</loc>");
    expect(sitemap).toContain("/guides/wholesale-deduction-games-b2b-assortment-guide</loc>");
    expect(sitemap).toContain("<image:title>");
    expect(renderRobots(origin)).toContain(`Sitemap: ${origin}/sitemap.xml`);
  });

  it("includes canonical, social and structured metadata on the catalog page", () => {
    const homepage = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
    expect(homepage).toContain("Board Game Manufacturer &amp; Wholesale Supplier | BoardGame B2B");
    expect(homepage).toContain('<link rel="canonical"');
    expect(homepage).toContain('<link rel="sitemap"');
    expect(homepage).toContain('name="twitter:title"');
    expect(homepage).toContain('type="application/ld+json"');
    expect(homepage).toContain("Factory Games. MOQ One.");
    expect(homepage).toContain("Public catalog products start at one unit");
    expect(homepage).toContain('id="contact"');
    expect(homepage).toContain("https://wa.me/8619928777176");
    expect(homepage).toContain("boardgame_01@outlook.com");
    const schemaMarkup = homepage.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    expect(schemaMarkup).toBeTruthy();
    const schema = JSON.parse(schemaMarkup!);
    const organization = schema["@graph"].find((item: { "@type": string }) => item["@type"] === "Organization");
    expect(organization.email).toBe("boardgame_01@outlook.com");
    expect(organization.telephone).toBe("+86 199 2877 7176");
    expect(homepage).toContain('id="searchInput"');
    expect(homepage).toContain('id="pagination"');
    const app = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
    expect(app).toContain("const PAGE_SIZE = 100");
    const wrangler = readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");
    expect(wrangler).toContain('"run_worker_first": true');
  });

  it("links card product pages to the private label printing checklist", () => {
    const cardProduct = findCatalogProduct("last-call-english-drinking-card-game-for-friends-and-family-parties-125925")!;
    const boardProduct = findCatalogProduct("casting-shadows-english-strategy-board-game-and-expansion-744615")!;
    expect(renderProductPage(cardProduct, origin)).toContain('<a href="/private-label-card-game-printing">Private label card game printing guide</a>');
    expect(renderProductPage(boardProduct, origin)).not.toContain("Private label card game printing guide");
  });
});
