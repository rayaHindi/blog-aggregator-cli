import { db } from ".."; // your drizzle instance
import { feeds,users } from "../schema";
import type { Feed } from "../schema";
import type { User } from "../schema";
import { and, eq, sql} from "drizzle-orm";
import { feedFollows } from "../schema";

export async function createFeed( name: string, url: string, userId: string) {
  const result = await db.insert(feeds).values({
      name,
      url,
      userId,
    })
    .returning();

  return result[0];
}
export function printFeed(feed: Feed, user: User) {
  console.log("Feed added:");
  console.log("ID:", feed.id);
  console.log("Name:", feed.name);
  console.log("URL:", feed.url);
  console.log("User:", user.name);
  console.log("Created At:", feed.createdAt);
}


export async function getFeedsWithUsers() {
  return await db.select({
      feedId: feeds.id,
      feedName: feeds.name,
      feedUrl: feeds.url,
      userName: users.name,
    })
    .from(feeds)
    .innerJoin(users, eq(feeds.userId, users.id));
}
export async function createFeedFollow(userId: string, feedId: string) {

  const [newFollow] = await db.insert(feedFollows).values({
      userId,
      feedId,
    })
    .returning();

  // we join to get names
  const result = await db
    .select({
      id: feedFollows.id,
      createdAt: feedFollows.createdAt,
      updatedAt: feedFollows.updatedAt,
      feedName: feeds.name,
      userName: users.name,
    })
    .from(feedFollows)
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .innerJoin(users, eq(feedFollows.userId, users.id))
    .where(eq(feedFollows.id, newFollow.id));

  return result[0];
}
export async function getFeedByUrl(url: string) {
  const result = await db
    .select()
    .from(feeds)
    .where(eq(feeds.url, url));

  return result[0];
}

export async function getFeedFollowsForUser(userId: string) {
  return await db
    .select({
      feedName: feeds.name,
      userName: users.name,
    })
    .from(feedFollows)
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .innerJoin(users, eq(feedFollows.userId, users.id))
    .where(eq(feedFollows.userId, userId));
}

export async function deleteFeedFollowByUserAndUrl( userId: string,  url: string) {
  //get the follow record
  const feed = await db.select().from(feeds).where(eq(feeds.url, url));

  if (feed.length === 0) {
    throw new Error("Feed not found");
  }

  // delete the follow record
  await db.delete(feedFollows).where( and(
        eq(feedFollows.userId, userId),
        eq(feedFollows.feedId, feed[0].id)
      )
    );
}
export async function markFeedFetched(feedId: string) {
  await db.update(feeds).set({
      lastFetchedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(feeds.id, feedId));
}

export async function getNextFeedToFetch() {
  const result = await db
    .select()
    .from(feeds)
    .orderBy(sql`last_fetched_at ASC NULLS FIRST`)
    .limit(1);

  return result[0];
}
