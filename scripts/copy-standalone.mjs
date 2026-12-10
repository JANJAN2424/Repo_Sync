import { cpSync, existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const standalone = resolve(".next/standalone");
if (!existsSync(resolve(standalone, "server.js"))) {
  throw new Error("Next.js standalone server.js was not produced by the build.");
}

mkdirSync(resolve(standalone, ".next"), { recursive: true });
cpSync(resolve(".next/static"), resolve(standalone, ".next/static"), { recursive: true });
if (existsSync("public")) {
  cpSync(resolve("public"), resolve(standalone, "public"), { recursive: true });
}

console.log("Copied Next.js static and public assets into the standalone app.");
