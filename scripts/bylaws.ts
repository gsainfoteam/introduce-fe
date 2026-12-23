import assert from "node:assert/strict";

export const pageId = "43f365ea-27df-8156-b84a-e3362fffb26c";
const notion = "https://api.notion.com/v1";
const archive = "https://infoteam-rulrudino.notion.site/";

type RichText = {
  type: string;
  plain_text: string;
  mention?: { page?: { id: string } };
};

export type Block = {
  type: string;
  has_children?: boolean;
  to_do?: { checked: boolean; rich_text: RichText[] };
  paragraph?: { rich_text: RichText[] };
  heading_2?: { rich_text: RichText[] };
  heading_3?: { rich_text: RichText[] };
};

type Article = { title: string; paragraphs: string[] };
type Chapter = { id: string; title: string; articles: Article[] };

function text(parts: RichText[] = []) {
  assert(
    parts.every(
      (part) => part.type === "text" && typeof part.plain_text === "string",
    ),
    "본문에는 일반 텍스트만 사용할 수 있습니다.",
  );
  return parts
    .map((part) => part.plain_text)
    .join("")
    .trim();
}

function date(block: Block, label: string) {
  const value = text(block?.paragraph?.rich_text);
  assert(value.startsWith(label + " "), label + " 날짜를 확인하세요.");
  const iso = value.slice(label.length + 1).replaceAll(".", "-");
  assert(
    /^\d{4}-\d{2}-\d{2}$/.test(iso) &&
      new Date(iso).toISOString().slice(0, 10) === iso,
    "유효하지 않은 날짜입니다.",
  );
  return iso;
}

export function parseBylaws(blocks: Block[]) {
  const [status, first, latest, link, ...body] = blocks;
  assert(
    status?.type === "to_do" &&
      text(status.to_do?.rich_text) === "홈페이지 반영",
    "발행 체크박스가 없습니다.",
  );
  if (status.to_do?.checked === false) return null;
  assert(status.to_do?.checked === true);
  assert(
    !blocks.some((block) => block.has_children),
    "중첩 블록은 지원하지 않습니다.",
  );
  const adopted = date(first, "제정");
  const amended = date(latest, "개정");
  assert(amended >= adopted, "개정일이 제정일보다 이릅니다.");
  const parts = link?.paragraph?.rich_text;
  const id = parts?.[0]?.mention?.page?.id.replaceAll("-", "");
  assert(
    parts?.length === 1 &&
      id &&
      /^[0-9a-f]{32}$/.test(id) &&
      id !== pageId.replaceAll("-", ""),
    "개정판 페이지를 멘션하세요.",
  );

  const chapters: Chapter[] = [];
  let article: Article | undefined;
  let next = 1;
  let supplement = false;
  for (const block of body) {
    if (block.type === "table_of_contents" && !chapters.length) continue;
    if (block.type === "heading_2") {
      const title = text(block.heading_2?.rich_text);
      assert(!supplement, "부칙 뒤에 다른 장을 추가할 수 없습니다.");
      const number = chapters.length + 1;
      supplement = title === "부칙";
      if (supplement) next = 1;
      else
        assert(
          title.startsWith("제" + number + "장 ") && title.length > 4,
          "장 번호나 제목을 확인하세요.",
        );
      chapters.push({
        id: supplement ? "supplement" : "chapter-" + number,
        title,
        articles: [],
      });
      article = undefined;
    } else if (block.type === "heading_3") {
      const chapter = chapters.at(-1);
      const title = text(block.heading_3?.rich_text);
      const match = /^제(\d+)조\s*\(.+\)$/.exec(title);
      assert(
        chapter && match && Number(match[1]) === next,
        "조문 제목 또는 연속된 조 번호를 확인하세요.",
      );
      next++;
      article = { title, paragraphs: [] };
      chapter.articles.push(article);
    } else {
      assert(
        block.type === "paragraph",
        "목차, 제목 2·3, 일반 텍스트만 지원합니다.",
      );
      const lines = text(block.paragraph?.rich_text)
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (!lines.length) continue;
      assert(
        article && !lines.some((line) => /^제\d+조\s*\(/.test(line)),
        "조문 제목에는 제목 3을 사용하세요.",
      );
      article.paragraphs.push(...lines);
    }
  }
  assert(
    supplement &&
      chapters.length >= 2 &&
      chapters.every(
        (c) =>
          c.articles.length && c.articles.every((a) => a.paragraphs.length),
      ),
    "장, 조문 본문 또는 부칙이 누락되었습니다.",
  );
  return { adopted, amended, source: archive + id, chapters };
}

export async function readBylaws(token: string, request = fetch) {
  assert(token, "NOTION_BYLAWS_TOKEN이 설정되지 않았습니다.");
  async function get(path: string) {
    const response = await request(notion + path, {
      headers: {
        Authorization: "Bearer " + token,
        "Notion-Version": "2026-03-11",
      },
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error("Notion 응답 오류 " + response.status);
    return response.json();
  }
  async function revision() {
    const page = await get("/pages/" + pageId);
    assert(
      page.id === pageId &&
        !page.archived &&
        !page.in_trash &&
        page.last_edited_time,
      "현행본을 확인할 수 없습니다.",
    );
    return page.last_edited_time;
  }
  const start = await revision();
  const blocks: Block[] = [];
  const params = new URLSearchParams({ page_size: "100" });
  while (true) {
    const part = await get("/blocks/" + pageId + "/children?" + params);
    assert(Array.isArray(part.results) && typeof part.has_more === "boolean");
    blocks.push(...part.results);
    if (!part.has_more) break;
    assert(
      part.next_cursor && part.results.length && blocks.length < 2000,
      "페이지 구성이 올바르지 않습니다.",
    );
    params.set("start_cursor", part.next_cursor);
  }
  assert(
    start === (await revision()),
    "동기화 중 현행본이 수정됐습니다. 다음 실행에서 다시 시도합니다.",
  );
  return parseBylaws(blocks);
}
