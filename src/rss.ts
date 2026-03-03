import { XMLParser } from "fast-xml-parser";

export type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};

export type RSSFeed = {
  channel: {
    title: string;
    link: string;
    description: string;
    item: RSSItem[];
  };
};

export async function fetchFeed(url: string): Promise<RSSFeed> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`failed to fetch feed: ${response.status}`);
  }

  const xml = await response.text();

  const parser = new XMLParser({
    ignoreAttributes: false,
  });

  const parsed = parser.parse(xml);

  if (!parsed.rss || !parsed.rss.channel) {
    throw new Error("invalid RSS structure");
  }

  const channel = parsed.rss.channel;

  if (!channel.title || !channel.link || !channel.description) {
    throw new Error("missing required channel metadata");
  }

  // Normalize items (object or array)
  let rawItems: any[] = [];

  if (channel.item) {
    if (Array.isArray(channel.item)) {
      rawItems = channel.item;
    } else {
      rawItems = [channel.item];
    }
  }

  const items: RSSItem[] = [];

  for (const item of rawItems) {
    const { title, link, description, pubDate } = item;

    if (!title || !link || !description || !pubDate) {
      continue;
    }

    items.push({
      title,
      link,
      description,
      pubDate,
    });
  }

  return {
    channel: {
      title: channel.title,
      link: channel.link,
      description: channel.description,
      item: items,
    },
  };
}
