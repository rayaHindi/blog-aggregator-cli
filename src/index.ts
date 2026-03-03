import { setUser, readConfig } from "./config";
import {
  CommandsRegistry,
  registerCommand,
  runCommand,
  handlerLogin,
  handlerRegister, 
  handlerReset,
  handlerUsers,
  handlerAgg,
  handlerAddFeed,
  handlerGetFeeds,
  handlerFollow,
  handlerFollowing,
middlewareLoggedIn,
handlerUnfollow,
} from "./commands";

async function main() {
  const registry:CommandsRegistry={};
  registerCommand(registry,"login",handlerLogin);
  registerCommand(registry,"register",handlerRegister);
  registerCommand(registry,"reset",handlerReset);
  registerCommand(registry,"users",handlerUsers);
  registerCommand(registry, "agg", handlerAgg);
  registerCommand(registry, "addfeed", middlewareLoggedIn(handlerAddFeed) );
  registerCommand(registry, "feeds", handlerGetFeeds);
  registerCommand(registry,"follow", middlewareLoggedIn(handlerFollow) );
  registerCommand(registry,"following", middlewareLoggedIn(handlerFollowing) );  
  registerCommand(registry,"unfollow", middlewareLoggedIn(handlerUnfollow) );

  //actual arguments from argv[2]..
  const argv = process.argv.slice(2);
  if (argv.length <1){
	throw new Error("not enough arguments");
	process.exit(1)};
  const cmdName = argv[0];
  const args = argv.slice(1);
  try {
    await runCommand(registry, cmdName, ...args);
  process.exit(0);
  }catch(err){
	console.error(`Error: ${err.message}`);
    process.exit(1);
		}
}

main();

