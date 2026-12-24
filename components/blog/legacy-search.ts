// Exact matches keep later edits authoritative. Retire these conversions once
// the author replaces the original ASCII blocks in Sanity.
const formulas = new Map([
  ["f * (k1 + 1)\n───────────────\nf + k1", String.raw`\frac{f(k_1+1)}{f+k_1}`],
  [
    "f * (k1 + 1)\n───────────────\nf + k1 * (1 - b + b * (|D| / avgdl))",
    String.raw`\frac{f(k_1+1)}{f+k_1\left(1-b+b\frac{|D|}{\mathrm{avgdl}}\right)}`,
  ],
  [
    "IDF(q) = ln( (N - n(q) + 0.5) / (n(q) + 0.5) )",
    String.raw`\operatorname{IDF}(q)=\ln\left(1+\frac{N-n(q)+0.5}{n(q)+0.5}\right)`,
  ],
]);
export function searchExample(block: {
  _type: string;
  _key?: string;
  style?: string;
  code?: string;
  children?: { text?: string }[];
}) {
  const source =
    block._type === "code"
      ? block.code
      : block.style === "blockquote"
        ? block.children?.map((c) => c.text).join("")
        : undefined;
  const latex = source && formulas.get(source);
  if (latex) return { _key: block._key, _type: "equation", latex };
  if (
    block.code ===
    "df := float64(len(docs))\ndf := math.Log((N-df+0.5)/(df+0.5) + 1)"
  )
    return {
      ...block,
      code: block.code.replace("df := math.Log", "idf := math.Log"),
    };
  return block;
}
