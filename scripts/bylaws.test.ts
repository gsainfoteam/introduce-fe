import assert from "node:assert/strict";
import test from "node:test";

import { type Block, pageId, parseBylaws, readBylaws } from "./bylaws.ts";

const content = (...lines: string[]) => ({
  rich_text: lines.map((plain_text) => ({ type: "text", plain_text })),
});
const paragraph = (value: string): Block => ({
  type: "paragraph",
  paragraph: content(value),
});
const page: Block[] = [
  { type: "to_do", to_do: { checked: true, ...content("홈페이지 반영") } },
  paragraph("제정 2025.09.24"),
  paragraph("개정 2026.11.25"),
  {
    type: "paragraph",
    paragraph: {
      rich_text: [
        {
          type: "mention",
          plain_text: "개정판",
          mention: { page: { id: "12345678-1234-1234-1234-123456789abc" } },
        },
      ],
    },
  },
  { type: "table_of_contents" },
  { type: "heading_2", heading_2: content("제1장 총칙") },
  { type: "heading_3", heading_3: content("제1조", "(명칭)") },
  paragraph("① 본문\n1. 세부 항목"),
  { type: "heading_2", heading_2: content("부칙") },
  { type: "heading_3", heading_3: content("제1조(시행일)") },
  paragraph("공포한 날부터 시행한다."),
];

test("개정일과 보관본을 추출하고 부칙에서 조 번호를 다시 시작한다", () => {
  const doc = parseBylaws(page);
  assert(doc);
  assert.equal(doc.amended, "2026-11-25");
  assert.equal(doc.adopted, "2025-09-24");
  assert.equal(
    doc.source,
    "https://infoteam-rulrudino.notion.site/12345678123412341234123456789abc",
  );
  assert.deepEqual(
    doc.chapters.map((c) => c.id),
    ["chapter-1", "supplement"],
  );
  assert.deepEqual(doc.chapters[0].articles[0], {
    title: "제1조(명칭)",
    paragraphs: ["① 본문", "1. 세부 항목"],
  });
});

test("편집 중에는 일부만 작성된 본문도 무시한다", () => {
  assert.equal(
    parseBylaws([
      { type: "to_do", to_do: { checked: false, ...content("홈페이지 반영") } },
    ]),
    null,
  );
});

test("누락, 잘못된 날짜, 중첩 본문, 신구문대조표를 게시하지 않는다", () => {
  for (const invalid of [
    page.slice(0, -1),
    page.slice(0, 8),
    page.toSpliced(2, 1, paragraph("개정 2026.02.30")),
    page.toSpliced(3, 1, paragraph("not a page")),
    page.toSpliced(7, 1, { ...page[7], has_children: true }),
    page.toSpliced(6, 1, {
      type: "heading_3",
      heading_3: content("제3조(누락)"),
    }),
    [...page, { type: "table" }],
  ])
    assert.throws(() => parseBylaws(invalid));
});

test("Notion의 다음 페이지까지 읽고 편집 도중의 응답은 거부한다", async () => {
  const mock = (changed: boolean) => {
    let count = 0;
    return async (input: Parameters<typeof fetch>[0]) => {
      const url = new URL(String(input));
      if (url.pathname.endsWith("/pages/" + pageId))
        return Response.json({
          id: pageId,
          last_edited_time: changed ? String(count++) : "same",
        });
      assert(url.pathname.endsWith("/blocks/" + pageId + "/children"));
      if (url.searchParams.has("start_cursor")) {
        assert.equal(url.searchParams.get("start_cursor"), "a+b");
        return Response.json({ results: page.slice(7), has_more: false });
      }
      return Response.json({
        results: page.slice(0, 7),
        has_more: true,
        next_cursor: "a+b",
      });
    };
  };
  assert.deepEqual(await readBylaws("test", mock(false)), parseBylaws(page));
  await assert.rejects(readBylaws("test", mock(true)), /수정/);
  await assert.rejects(
    readBylaws("test", async () => new Response(null, { status: 403 })),
    /403/,
  );
});
