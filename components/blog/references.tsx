type SourceLink = {
  _key: string;
  title?: string;
  description?: string;
  url?: string;
};

export function References({
  title,
  intro,
  links,
}: {
  title?: string | null;
  intro?: string | null;
  links?: SourceLink[] | null;
}) {
  const sources = links?.filter(
    ({ url }) =>
      url &&
      URL.canParse(url) &&
      ["http:", "https:"].includes(new URL(url).protocol),
  );
  if (!sources?.length) return null;

  return (
    <section
      aria-labelledby="references"
      className="mt-10 border-t pt-5 [overflow-wrap:anywhere]"
    >
      <h2 id="references" className="text-xl font-bold">
        {title?.trim() || "References"}
      </h2>
      {intro?.trim() && (
        <p className="mt-2 text-base whitespace-pre-line">{intro.trim()}</p>
      )}
      <ol className="mt-3 list-decimal space-y-4 pl-5 text-base marker:text-neutral-500">
        {sources.map(({ _key, title, description, url }) => (
          <li key={_key} className="pl-1 [overflow-wrap:anywhere]">
            {description?.trim() && (
              <p className="mb-1 whitespace-pre-line">{description.trim()}</p>
            )}
            <a
              href={url}
              className="font-semibold underline decoration-neutral-400 underline-offset-4 hover:decoration-current"
            >
              {title?.trim() || url}
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
