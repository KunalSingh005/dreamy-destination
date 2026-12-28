import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf-8');

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

describe('SEO & structured data configuration', () => {
  it('uses an optimal brand-first title and meta description length', () => {
    const titleMatch = html.match(/<title>([^<]+)<\/title>/);
    assert.ok(titleMatch, 'missing <title> tag');
    const title = decodeHtmlEntities(titleMatch[1].trim());
    assert.ok(title.startsWith('Dreamy Destination'), `title should start with brand: ${title}`);
    assert.ok(
      title.length >= 30 && title.length <= 60,
      `title length ${title.length} outside 30-60: "${title}"`
    );

    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"\s*\/>/);
    assert.ok(descMatch, 'missing meta description');
    const desc = decodeHtmlEntities(descMatch[1].trim());
    assert.ok(
      desc.length >= 120 && desc.length <= 160,
      `description length ${desc.length} outside 120-160: "${desc}"`
    );
    assert.ok(desc.includes('+91 93150 93163'), 'meta description should include official phone');
    assert.ok(!html.includes('98735'), 'old phone number must not appear in index.html');
  });

  it('includes canonical, robots, OpenGraph, Twitter Card, and favicon tags', () => {
    const requiredSnippets = [
      'rel="canonical"',
      'name="robots"',
      'rel="icon"',
      'property="og:type"',
      'property="og:site_name"',
      'property="og:url"',
      'property="og:title"',
      'property="og:description"',
      'property="og:image"',
      'name="twitter:card"',
      'name="twitter:title"',
      'name="twitter:description"',
      'name="twitter:image"',
      'https://dreamy-destination-eight.vercel.app/og-image.jpg',
    ];
    for (const snippet of requiredSnippets) {
      assert.ok(html.includes(snippet), `missing SEO tag: ${snippet}`);
    }
  });

  it('embeds valid Schema.org JSON-LD with TravelAgency, WebSite, and FAQPage', () => {
    const jsonLdMatch = html.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/
    );
    assert.ok(jsonLdMatch, 'missing JSON-LD script block');
    const parsed = JSON.parse(jsonLdMatch[1]) as {
      '@context': string;
      '@graph': Array<Record<string, unknown>>;
    };
    assert.equal(parsed['@context'], 'https://schema.org');
    const types = parsed['@graph'].map((node) => node['@type']);
    assert.ok(types.includes('TravelAgency'), 'missing TravelAgency schema');
    assert.ok(types.includes('WebSite'), 'missing WebSite schema');
    assert.ok(types.includes('FAQPage'), 'missing FAQPage schema');

    const agency = parsed['@graph'].find((n) => n['@type'] === 'TravelAgency');
    assert.equal(agency?.name, 'Dreamy Destination');
    assert.equal(agency?.telephone, '+91-93150-93163');
    assert.equal(agency?.email, 'destinationdreamyy@gmail.com');
  });

  it('provides robots.txt, sitemap.xml, favicon.svg, and og-image.jpg in public/', () => {
    for (const relPath of [
      'public/robots.txt',
      'public/sitemap.xml',
      'public/favicon.svg',
      'public/og-image.jpg',
    ]) {
      assert.ok(fs.existsSync(path.join(root, relPath)), `missing asset: ${relPath}`);
    }
    const robots = fs.readFileSync(path.join(root, 'public/robots.txt'), 'utf-8');
    assert.ok(robots.includes('Sitemap: https://dreamy-destination-eight.vercel.app/sitemap.xml'));
    assert.ok(robots.includes('Disallow: /client_handover_invoice.html'));
    assert.ok(robots.includes('Disallow: /dubai_quotation.html'));

    const sitemap = fs.readFileSync(path.join(root, 'public/sitemap.xml'), 'utf-8');
    assert.ok(sitemap.includes('<loc>https://dreamy-destination-eight.vercel.app/</loc>'));
  });
});
