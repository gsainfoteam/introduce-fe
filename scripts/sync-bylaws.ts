import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { env } from "node:process";

import { readBylaws } from "./bylaws.ts";

const file = new URL("../src/pages/bylaws/document.json", import.meta.url);
const current = JSON.parse(await readFile(file, "utf8"));
if (!env.NOTION_BYLAWS_TOKEN && env.GITHUB_EVENT_NAME === "schedule") {
  console.warn("::warning::NOTION_BYLAWS_TOKEN이 없어 게시본을 유지합니다.");
} else {
  const published = await readBylaws(env.NOTION_BYLAWS_TOKEN ?? "");
  if (published) {
    assert(
      published.adopted === current.adopted &&
        published.amended >= current.amended,
      "제정일 변경 또는 개정일 역행을 확인하세요.",
    );
    if (published.amended > current.amended) {
      assert(
        published.source !== current.source,
        "개정일에 맞는 새 보관본을 연결하세요.",
      );
    }
    const output = JSON.stringify(published, null, 2) + "\n";
    if (output !== JSON.stringify(current, null, 2) + "\n") {
      await writeFile(file, output);
      console.log("현행본을 반영했습니다.", published.amended);
    } else console.log("게시본과 일치합니다.");
  } else console.log("편집 중이므로 기존 게시본을 유지합니다.");
}
