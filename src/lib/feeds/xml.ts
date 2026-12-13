/**
 * Minimal, XXE-safe XML extraction for RSS 2.0 feeds (ADR-0004).
 *
 * Deliberately not a DOM parser: no DTD processing, no entity expansion
 * beyond the five XML predefined entities, so XXE and billion-laughs are
 * impossible by construction. Structure is regular enough (channel/item)
 * that a scoped tokenizer beats pulling in a parser dependency.
 */

import { FeedParseError } from "./errors";

const PREDEFINED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
};

/** Decode XML entities; unknown numeric entities become their code point. */
export function decodeXmlEntities(input: string): string {
  return input.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (match, entity: string) => {
    if (entity.startsWith("#x") || entity.startsWith("#X")) {
      return codePointOrDefault(entity.slice(2), 16, match);
    }
    if (entity.startsWith("#")) {
      return codePointOrDefault(entity.slice(1), 10, match);
    }
    return PREDEFINED_ENTITIES[entity] ?? match;
  });
}

/**
 * String.fromCodePoint throws RangeError for out-of-range or lone-surrogate
 * code points (e.g. `&#x110000;`, `&#xD800;`). Fall back to the raw match
 * instead of sinking the whole feed parse (W3 code-review M10).
 */
function codePointOrDefault(digits: string, radix: number, fallback: string): string {
  const code = parseInt(digits, radix);
  if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return fallback;
  try {
    return String.fromCodePoint(code);
  } catch {
    return fallback;
  }
}

/**
 * Reject documents that declare a DOCTYPE or any ENTITY — the classic XXE
 * vector. Real RSS feeds never need them.
 */
export function assertNoDtd(xml: string): void {
  if (/<!DOCTYPE/i.test(xml) || /<!ENTITY/i.test(xml)) {
    throw new FeedParseError("XML document declares a DTD/ENTITY — rejected (XXE guard)");
  }
}

/** Extract the text content of the first `<tag>...</tag>` within a block. */
function tagText(block: string, tag: string): string | undefined {
  const match = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i").exec(block);
  if (!match) return undefined;
  // CDATA sections are common in rotary.org titles.
  const cdata = /^<!\[CDATA\[([\s\S]*?)\]\]>$/.exec(match[1].trim());
  return decodeXmlEntities(cdata ? cdata[1] : match[1].trim());
}

/** Extract an attribute value from the first `<tag ... attr="...">`. */
function tagAttr(block: string, tag: string, attr: string): string | undefined {
  const match = new RegExp(
    `<${tag}\\s[^>]*\\b${attr}\\s*=\\s*"([^"]*)"`,
    "i",
  ).exec(block);
  return match ? decodeXmlEntities(match[1]) : undefined;
}

export interface RssItem {
  title?: string;
  link?: string;
  description?: string;
  pubDate?: string;
  guid?: string;
  categories: string[];
}

/**
 * Parse RSS 2.0 `<item>` blocks. Throws FeedParseError when the document
 * has no `<rss>`/`<feed>` root or no items at all.
 */
export function parseRssItems(xml: string): RssItem[] {
  assertNoDtd(xml);
  if (!/<rss[\s>]/i.test(xml) && !/<feed[\s>]/i.test(xml)) {
    throw new FeedParseError("Not an RSS/Atom document (no <rss> or <feed> root)");
  }
  const itemBlocks = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) ?? [];
  if (itemBlocks.length === 0) {
    throw new FeedParseError("Feed contains no <item> entries");
  }
  return itemBlocks.map((block) => ({
    title: tagText(block, "title"),
    link: tagText(block, "link") ?? tagAttr(block, "link", "href"),
    description: tagText(block, "description"),
    pubDate: tagText(block, "pubDate"),
    guid: tagText(block, "guid"),
    categories: (block.match(/<category(?:\s[^>]*)?>([\s\S]*?)<\/category>/gi) ?? []).map(
      (c) => tagText(c, "category") ?? "",
    ),
  }));
}

/** Channel-level metadata (title/link) for the local /rss.xml mirror. */
export function parseRssChannel(xml: string): { title?: string; link?: string } {
  const channelMatch = /<channel(?:\s[^>]*)?>([\s\S]*?)<\/channel>/i.exec(xml);
  const block = channelMatch ? channelMatch[1] : xml;
  return { title: tagText(block, "title"), link: tagText(block, "link") };
}