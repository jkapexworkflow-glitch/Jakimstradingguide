"""
generate_sitemap.py — regenerate sitemap.xml from js/data.js's source data.

IMPORTANT CAVEAT: this site uses hash-based routing (#/book/...), and most
search-engine crawlers do not treat different hash fragments as distinct
pages to index — so this sitemap has limited real SEO value beyond the root
URL. It's included because it costs nothing and documents every route that
exists. See docs/MAINTENANCE.md → "SEO ceiling" for the real fix
(prerendering or a path-based router) if organic search matters for this
project.

Usage: run from the tools/ folder after editing BASE_URL below.
    python3 generate_sitemap.py
"""
import json, re

BASE_URL = "https://apex-trading-library.pages.dev"  # <-- update to your real domain before deploying

TOPIC_SLUGS = ["price-action","candlestick-analysis","market-structure","smart-money-concepts",
               "ict-concepts","liquidity","supply-demand","wyckoff","order-flow","risk-management",
               "trading-psychology","performance-coaching","trading-journal"]

def main():
    books = json.load(open('books_parsed.json'))
    urls = ["/", "/#/roadmap", "/#/topics", "/#/books", "/#/videos", "/#/journal", "/#/resources", "/#/about"]
    urls += [f"/#/topic/{s}" for s in TOPIC_SLUGS]
    def book_id(b):
        slug = re.sub(r'[^a-z0-9]+', '-', b['title'].lower()).strip('-')
        return f"b{b['num']:02d}-{slug}"
    urls += [f"/#/book/{book_id(b)}" for b in books]

    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u in urls:
        xml.append(f"  <url><loc>{BASE_URL}{u}</loc></url>")
    xml.append("</urlset>")
    open("../sitemap.xml", "w").write("\n".join(xml))
    print(f"Wrote {len(urls)} URLs to ../sitemap.xml")

if __name__ == "__main__":
    main()
