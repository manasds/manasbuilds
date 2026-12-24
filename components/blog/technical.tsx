import katex from "katex";
import "katex/dist/katex.min.css";
import { CodeBlock } from "./code-block";

type Formula = { value: { latex?: string } };
function MathText({ value, display = false }: Formula & { display?: boolean }) {
  const source = value.latex?.trim();
  if (!source) return null;
  try {
    const html = katex.renderToString(source, {
      displayMode: display,
      trust: false,
      maxSize: 20,
      maxExpand: 500,
    });
    return <span dangerouslySetInnerHTML={{ __html: html }} />;
  } catch {
    return <code>{source}</code>;
  }
}

function Table({
  value,
}: {
  value: { caption?: string; rows?: { _key: string; cells?: string[] }[] };
}) {
  const [header, ...rows] = value.rows ?? [];
  if (!header) return null;
  return (
    <div className="article-table" tabIndex={0}>
      <table>
        <caption>{value.caption}</caption>
        <thead>
          <tr>
            {header.cells?.map((cell, i) => (
              <th scope="col" key={i}>
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._key}>
              {row.cells?.map((cell, i) => (
                <td key={i}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const technicalTypes = {
  equation: (props: Formula) => (
    <div className="article-equation" tabIndex={0}>
      <MathText {...props} display />
    </div>
  ),
  inlineMath: ({ value }: Formula) => <MathText value={value} />,
  callout: ({ value }: { value: { tone?: string; text?: string } }) => (
    <aside className="article-callout" data-tone={value.tone}>
      <strong className="block capitalize">{value.tone || "note"}</strong>
      {value.text}
    </aside>
  ),
  output: ({ value }: { value: { text?: string } }) => (
    <CodeBlock value={{ code: value.text, filename: "Output" }} />
  ),
  toggle: ({ value }: { value: { title?: string; text?: string } }) => (
    <details className="article-toggle">
      <summary>{value.title}</summary>
      <p className="whitespace-pre-wrap">{value.text}</p>
    </details>
  ),
  divider: () => <hr />,
  dataTable: Table,
};
