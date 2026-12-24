type SourceLink = { _key: string; title?: string; url?: string };

export function References({ links }: { links?: SourceLink[] | null }) {
  const sources = links?.filter(
    ({ url }) =>
      url &&
      URL.canParse(url) &&
      ["http:", "https:"].includes(new URL(url).protocol),
  );
  if (!sources?.length) return null;

  return (
    <section aria-labelledby="references" className="mt-10 border-t pt-5">
      <h2 id="references" className="text-xl font-bold">
        References
      </h2>
      <ol className="mt-3 list-decimal space-y-2 pl-5 text-base marker:text-neutral-500">
        {sources.map(({ _key, title, url }) => (
          <li key={_key} className="pl-1 [overflow-wrap:anywhere]">
            <a
              href={url}
              className="underline decoration-neutral-400 underline-offset-4 hover:decoration-current"
            >
              {title?.trim() || url}
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
