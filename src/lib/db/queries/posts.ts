import { db } from "../index";
import { posts } from "../schema";
import { feedFollows, feeds } from "../schema";
import { desc, eq } from "drizzle-orm";

export async function createPost(post: typeof posts.$inferInsert) {
  const result = await db
    .insert(posts)
    .values(post)
    .onConflictDoNothing();

  return result;
}


export async function getPostsForUser(userId: string, limit: number) {
  const result = await db
    .select({
      title: posts.title,
      url: posts.url,
      publishedAt: posts.publishedAt,
    })
    .from(posts)
    .innerJoin(feeds, eq(posts.feedId, feeds.id))
    .innerJoin(feedFollows, eq(feeds.id, feedFollows.feedId))
    .where(eq(feedFollows.userId, userId))
    .orderBy(desc(posts.publishedAt))
    .limit(limit);

  return result;
}
