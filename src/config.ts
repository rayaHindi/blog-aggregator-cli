import fs from "fs";
import os from "os";
import path from "path";

export type Config = {
  dbUrl: string;
  currentUserName?: string;
};

export function setUser(userName: string): void {
const cfg= readConfig();
cfg.currentUserName = userName;
writeConfig(cfg);
}

export function readConfig(): Config{
const filePath = getConfigFilePath();
const rawFile = fs.readFileSync(filePath, "utf-8");
const parsed= JSON.parse(rawFile);
return validateConfig(parsed);
}

////////////
function getConfigFilePath(): string{
	return path.join(os.homedir(), ".gatorconfig.json");
}

function writeConfig(cfg: Config): void{
  const toSave = {
	db_url: cfg.dbUrl,
	current_user_name: cfg.currentUserName,
		};

  const filePath = getConfigFilePath();
  fs.writeFileSync(filePath, JSON.stringify(toSave, null, 2), "utf-8");
}

 function validateConfig(rawConfig: any): Config{
  if (rawConfig === null || typeof rawConfig !== "object") {
    throw new Error("Config is not a valid JSON object");
  }

  if (typeof rawConfig.db_url !== "string" || rawConfig.db_url.length === 0) {
    throw new Error("Config missing 'db_url' ");
  }

  if (
    rawConfig.current_user_name !== undefined &&
    typeof rawConfig.current_user_name !== "string"
  ) {
    throw new Error("'current_user_name' must be a string");
  }

  // converting snake_case to camelCase
  return {
    dbUrl: rawConfig.db_url,
    currentUserName: rawConfig.current_user_name,
  };
}
