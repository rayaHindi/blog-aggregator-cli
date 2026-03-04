import { fetchFeed } from "./rss.js";import { setUser } from "./config";
import { createUser, getUserByName } from "./lib/db/queries/users";
import { deleteAllUsers } from "./lib/db/queries/users";
import { getAllUsers } from "./lib/db/queries/users";
import { readConfig } from "./config";
import { fetchFeed } from "./rss.js";
import { createFeed } from "./lib/db/queries/feeds";
import { getUserByName } from "./lib/db/queries/users";
import { printFeed } from "./lib/db/queries/feeds";
import { getFeedsWithUsers, createFeedFollow,getFeedByUrl, getFeedFollowsForUser } from "./lib/db/queries/feeds";
import { deleteFeedFollowByUserAndUrl,markFeedFetched,getNextFeedToFetch } from "./lib/db/queries/feeds";
import { createPost } from "./lib/db/queries/posts";

export type CommandHandler = (cmdName: string, ...args: string[]) => Promise<void>;

export type UserCommandHandler = (
  cmdName: string,
  user: User,
  ...args: string[]
) => Promise<void>;


export function middlewareLoggedIn(handler: UserCommandHandler) {
  return async function (cmdName: string, ...args: string[]) {
    const { currentUserName } = readConfig();

    const user = await getUserByName(currentUserName);
    if (!user) {
      throw new Error(`User ${currentUserName} not found`);
    }

    return handler(cmdName, user, ...args);
  };
}

export type CommandsRegistry = {
  [cmdName: string]: CommandHandler;
};

export async function registerCommand( registry: CommandsRegistry, cmdName: string, handler: CommandHandler)
: Promise<void>{
    registry[cmdName]=handler;
}

export async function runCommand( registry: CommandsRegistry, cmdName: string, ...args: string[]
): Promise<void>{
  const handler = registry[cmdName];
  if (!handler) {
    throw new Error(`Unknown command: ${cmdName}`);
  }
  await handler(cmdName,...args);
}

export async function handlerLogin(cmdName: string, ...args: string[]): Promise<void>{
   if (args.length <1)
	throw new Error ("missing username for login");
   const username= args[0];
   setUser(username);
   console.log(`${username} logged in`);
}
export async function handlerRegister(cmdName: string,...args: string[] ): Promise<void> {
  if(args.length<1)
	 throw new Error("username required");
  const username=args[0];
  
  const user = await createUser(username);
  setUser(username);

  console.log("User created:");
  console.log(user);
}
export async function handlerReset(cmdName: string,...args: string[] ): Promise<void> {
  await deleteAllUsers();
  console.log("Database reset successful.");
}
export async function handlerUsers( cmdName: string, ...args: string[]): Promise<void> {
  
  const usersList = await getAllUsers();
  const config = readConfig();
  const current = config.currentUserName;

  for (const user of usersList) {
    if (user.name === current) {
      console.log(`* ${user.name} (current)`);
    } else {
      console.log(`* ${user.name}`);
    }
  }
}
export async function handlerAgg( cmdName: string , ...args: string[]): Promise<void> {
  if (args.length !== 1) {
    throw new Error("time duration argument missing");
  }

  const timeBetweenRequests = parseDuration(args[0]);

  console.log(`Collecting feeds every ${args[0]}`);

  await scrapeFeeds();

  const interval = setInterval(() => {
    scrapeFeeds().catch(console.error);
  }, timeBetweenRequests);

  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("Shutting down feed aggregator...");
      clearInterval(interval);
      resolve();
    });
  });
}


export async function handlerAddFeed( cmdName: string, user: User, ...args: string[]): Promise<void> {

  if (args.length < 2) {
    throw new Error("addfeed requires name and url");
  }

  const [name, url] = args;

  const feed = await createFeed(name, url, user.id);
const follow = await createFeedFollow(user.id, feed.id);
  printFeed(feed, user);
console.log("User:", follow.userName);
console.log("Feed:", follow.feedName);
}

export async function handlerGetFeeds( cmdName: string, ...args: string[] ): Promise<void> {

  if (args.length > 0) {
    throw new Error("feeds command takes 0 arguments");
  }

  const results = await getFeedsWithUsers();

  for (const row of results) {
    console.log("Name:", row.feedName);
    console.log("URL:", row.feedUrl);
    console.log("User:", row.userName);
    console.log("-----");
  }
}

export async function handlerFollow( cmdName: string,user: User,  ...args: string[]): Promise<void> {

  if (args.length !== 1) {
    throw new Error("follow requires a url");
  }

  const url = args[0];

 
  const feed = await getFeedByUrl(url);

  if (!feed) {
    throw new Error("feed not found");
  }

  const follow = await createFeedFollow(user.id, feed.id);

  console.log("User:", follow.userName);
  console.log("Feed:", follow.feedName);
}

export async function handlerFollowing( cmdName: string,user: User, ...args: string[] ): Promise<void> {
 
  const follows = await getFeedFollowsForUser(user.id);

  for (const follow of follows) {
    console.log(follow.feedName);
  }
}

export async function handlerUnfollow( cmdName: string,user: User,  ...args: string[]): Promise<void> {

  if (args.length !== 1) {
    throw new Error("follow requires a url");
  }

  const url = args[0];
  await deleteFeedFollowByUserAndUrl(user.id, url);

  console.log("Unfollowed:", url);
}

export async function scrapeFeeds() { 
  const feed = await getNextFeedToFetch();
  if (!feed) return;

  console.log(`Fetching ${feed.name}...`);

  await markFeedFetched(feed.id);

  const rss = await fetchFeed(feed.url);

  for (const item of rss.channel.item) {
  await createPost({
    title: item.title ?? "No title",
    url: item.link,
    description: item.description ?? null,
    publishedAt: item.pubDate ? new Date(item.pubDate) : null,
    feedId: feed.id,
  });
}
}
function parseDuration(durationStr: string): number {
  const regex = /^(\d+)(ms|s|m|h)$/;
  const match = durationStr.match(regex);

  if (!match) {
    throw new Error("Invalid duration format");
  }

  const value = parseInt(match[1]);
  const unit = match[2];

  switch (unit) {
    case "ms":
      return value;
    case "s":
      return value * 1000;
    case "m":
      return value * 60 * 1000;
    case "h":
      return value * 60 * 60 * 1000;
    default:
      throw new Error("Invalid time unit");
  }
}
