import type { ReactNode } from "react";
import { CopyButton } from "./copy-button";

type Block = {
  _key?: string;
  _type: string;
  style?: string;
  listItem?: string;
  children?: { _type?: string; text?: string }[];
  code?: string;
};

export function blockText(block: Block) {
  return block._type === "code"
    ? (block.code ?? "")
    : (block.children ?? []).map((span) => span.text ?? "").join("");
}

// Keep the author's words and block keys. Blank text blocks should never
// create extra space, and the article title already occupies level one.
export function prepareBlocks<T extends Block>(blocks: T[]): T[] {
  const visible = blocks.filter(
    (block) =>
      block._type !== "block" ||
      blockText(block).trim() ||
      block.children?.some((child) => child._type !== "span"),
  );
  const levels: number[] = [];
  return visible.map((block) => {
    if (block._type !== "block" || block.listItem) return block;
    // A standalone chain of identifiers is a mapping, not a prose paragraph.
    if (
      block.style === "normal" &&
      /^\w+(?:[ \t]*(?:→|->|—>)[ \t]*\w+)+$/.test(blockText(block).trim())
    ) {
      return { ...block, style: "mapping" };
    }
    if (/^h[1-6]$/.test(block.style ?? "")) {
      const level = Number(block.style?.slice(1));
      while (levels.length && levels[levels.length - 1] >= level) levels.pop();
      levels.push(level);
      return { ...block, style: "h" + Math.min(6, levels.length + 1) };
    }
    return block;
  });
}

function anchor(block: Pick<Block, "_key">) {
  return "section-" + block._key;
}

function Heading({
  value,
  children,
}: {
  value: Pick<Block, "_key" | "style">;
  children?: ReactNode;
}) {
  const Tag = (value.style === "h1" ? "h2" : value.style) as
    "h2" | "h3" | "h4" | "h5" | "h6";
  const id = anchor(value);
  return (
    <Tag id={id} className="group scroll-mt-10">
      {children} <CopyButton anchor={id} />
    </Tag>
  );
}

export const headings = {
  h1: Heading,
  h2: Heading,
  h3: Heading,
  h4: Heading,
  h5: Heading,
  h6: Heading,
};
