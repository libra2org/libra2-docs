import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const chapters = JSON.parse(readFileSync("src/chapters.json", "utf8"));
const reviewed = Object.fromEntries(
  chapters.map((r) => [
    r.slug,
    r.text.map((v) => createHash("sha256").update(v.join("|")).digest("hex")),
  ]),
);
writeFileSync("metadata/translations.json", JSON.stringify(reviewed, null, 2) + "\n");
