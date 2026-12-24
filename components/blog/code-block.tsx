import { codeToHtml } from "shiki";
import { CopyButton } from "./copy-button";

type Snippet = {
  code?: string;
  language?: string;
  filename?: string;
  highlightedLines?: number[];
};

export async function CodeBlock({ value }: { value: Snippet }) {
  const { code, filename, highlightedLines } = value;
  if (!code) return null;
  const language = value.language?.trim().toLowerCase();
  const lang = language === "golang" ? "go" : language || "text";
  const html = await codeToHtml(code, {
    lang,
    theme: "github-dark",
    transformers: [
      {
        line(node, line) {
          if (highlightedLines?.includes(line))
            this.addClassToHast(node, "highlighted");
        },
      },
    ],
  }).catch((error) => {
    console.warn("Rendering plain code instead", lang, error);
    return null;
  });

  const lines = code.trimEnd().split("\n").length;
  const content = html ? (
    <div dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <pre tabIndex={0}>
      <code>{code}</code>
    </pre>
  );
  return (
    <figure className="overflow-hidden rounded-lg border border-white/10 bg-[#24292e] text-neutral-100">
      <figcaption className="flex items-center gap-3 border-b border-white/10 bg-black/15 px-3 py-1 font-mono text-xs tracking-normal">
        {filename && <span className="truncate">{filename}</span>}
        <span className="mr-auto text-neutral-300">
          {lang === "go"
            ? "Go"
            : lang === "typescript"
              ? "TypeScript"
              : lang === "javascript"
                ? "JavaScript"
                : lang}
        </span>
        <CopyButton code={code} />
      </figcaption>
      {lines > 40 ? (
        <details>
          <summary className="cursor-pointer px-4 py-3 text-sm font-medium hover:bg-white/5">
            Full code · {lines} lines
          </summary>
          {content}
        </details>
      ) : (
        content
      )}
    </figure>
  );
}
