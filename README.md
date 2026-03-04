Gator CLI – RSS Feed Aggregator

Gator is a simple command-line RSS feed aggregator built with TypeScript, Node.js, PostgreSQL, and Drizzle ORM.

The program lets users:
-----------------------------------
-Add RSS feeds
-Follow or unfollow feeds
-Continuously fetch posts from feeds
-Store posts in a database
-Browse the latest posts directly from the terminal
-It was built as part of the Boot.dev backend learning path.

Requirements
------------------------------------
Before running the program you need:
-Node.js (v18+ recommended)
-PostgreSQL
-npm


Installation
------------------------------------
-Clone the repository:
  1- git clone https://github.com/YOUR_USERNAME/gator.git
  2- cd gator

-Install dependencies:
  npm install


Database Setup
------------------------------------
-Create a PostgreSQL database (example):
  createdb gator

-Then run the database migrations:
  npx drizzle-kit migrate

Running the CLI
------------------------------------
Run commands using:
  npm run start <command>

Example Commands
-----------------------------------
Register a user:
  npm run start register raya

Login as a user:
  npm run start login raya

Add a new feed:
  npm run start addfeed "TechCrunch" https://techcrunch.com/feed/

Follow a feed:
  npm run start follow https://techcrunch.com/feed/

Unfollow a feed:
  npm run start unfollow https://techcrunch.com/feed/

Start the aggregator (runs continuously):
  npm run start agg 10s

Browse the latest posts:
  npm run start browse

