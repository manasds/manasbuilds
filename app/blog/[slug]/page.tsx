import type { Metadata } from "next";
import { preconnect } from "react-dom";
import { PortableText, type SanityDocument } from "next-sanity";
import { createImageUrlBuilder } from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url";
import { codeToHtml } from "shiki";
import { client, postFetchOptions } from "@/sanity/client";
import Link from "next/link";
import { Container } from "@/components/container";
import { JsonLd } from "@/components/json-ld";
import { siteConfig, absoluteUrl } from "@/lib/site";
import { BlogReadTracker } from "@/components/blog-read-tracker";
import readingTime from "reading-time";

const POST_QUERY = `*[_type == "post" && slug.current == $slug][0]{
  _id,
  title,
  slug,
  publishedAt,
  description,
  image {
    ...,
    "dimensions": asset->metadata.dimensions { width, height }
  },
  body[]{
    ...,
    _type == "image" => {
      ...,
      "dimensions": asset->metadata.dimensions { width, height }
    }
  }
}`;

const { projectId, dataset } = client.config();
const urlFor = (source: SanityImageSource) =>
  projectId && dataset
    ? createImageUrlBuilder({ projectId, dataset }).image(source)
    : null;

async function highlightCodeBlocks(body: unknown[]) {
  return Promise.all(
    body.map(async (block) => {
      if (
        typeof block === "object" &&
        block !== null &&
        (block as { _type?: string })._type === "code"
      ) {
        const { code, language } = block as {
          code?: string;
          language?: string;
        };
        if (!code) return block;

        const html = await codeToHtml(code, {
          lang: language === "golang" ? "go" : language || "text",
          theme: "github-dark",
          transformers: [
            {
              pre(node) {
                // Let our wrapper control the background, similar to /blog (rehype-pretty-code keepBackground: false)
                const props =
                  (node.properties as Record<string, unknown> | undefined) ??
                  {};
                delete props.style;
                node.properties = props as typeof node.properties;
              },
            },
          ],
        }).catch((error) => {
          console.warn("Rendering plain code instead", language, error);
          return null;
        });

        return {
          ...(block as Record<string, unknown>),
          highlightedCode: html,
        };
      }

      return block;
    }),
  );
}

const portableTextComponents = {
  types: {
    code: ({
      value,
    }: {
      value: { language?: string; code?: string; highlightedCode?: string };
    }) =>
      value.highlightedCode ? (
        <div
          className="my-6 overflow-x-auto rounded-xl bg-neutral-900 text-sm dark:border-white/10"
          dangerouslySetInnerHTML={{ __html: value.highlightedCode }}
        />
      ) : (
        <pre className="overflow-x-auto rounded-xl border border-neutral-200/60 bg-neutral-900 text-sm text-neutral-100 dark:border-white/10 dark:text-neutral-100">
          <code
            className={
              value.language ? `language-${value.language}` : undefined
            }
          >
            {value.code}
          </code>
        </pre>
      ),
    image: ({
      value,
    }: {
      value: SanityImageSource & {
        alt?: string;
        dimensions?: { width: number; height: number };
      };
    }) => {
      const imageUrl = urlFor(value)?.width(1200).auto("format").quality(75).url();
      if (!imageUrl) return null;
      const dims = value.dimensions;
      return (
        <div className="my-6 flex justify-center">
          <img
            src={imageUrl}
            alt={value.alt ?? ""}
            width={dims?.width}
            height={dims?.height}
            loading="lazy"
            decoding="async"
            className="h-auto max-h-120 w-full max-w-3xl rounded-xl object-contain"
          />
        </div>
      );
    },
  },
};

function portableTextToPlain(blocks: unknown[]): string {
  return blocks
    .map((block) => {
      const b = block as { _type?: string; children?: { text?: string }[]; code?: string };
      if (b._type === "code") return b.code ?? "";
      return (b.children ?? []).map((c) => c.text ?? "").join("");
    })
    .join("\n");
}

export async function generateStaticParams() {
  const slugs = await client.fetch(
    `*[_type == "post" && defined(slug.current)][].slug.current`,
    {},
    postFetchOptions,
  );
  return slugs.map((slug: string) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await client.fetch(POST_QUERY, { slug }, postFetchOptions);

  if (!post) return {};

  const url = absoluteUrl(`/blog/${slug}`);
  const imageUrl = post.image
    ? (urlFor(post.image)?.width(1200).height(630).url() ??
      absoluteUrl(siteConfig.ogImage))
    : absoluteUrl(siteConfig.ogImage);

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.publishedAt,
      url,
      images: [{ url: imageUrl }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [imageUrl],
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  preconnect("https://cdn.sanity.io");
  const post = await client.fetch<SanityDocument>(
    POST_QUERY,
    await params,
    postFetchOptions,
  );
  const bodyWithHighlight = Array.isArray(post.body)
    ? await highlightCodeBlocks(post.body)
    : post.body;
  // Rendered at 320px wide; 640 covers 2x screens. Sanity serves AVIF/WebP via auto("format").
  const postImageUrl = post.image
    ? urlFor(post.image)?.width(640).auto("format").quality(75).url()
    : null;
  const coverDims = post.image?.dimensions as
    | { width: number; height: number }
    | undefined;
  const coverWidth = coverDims ? 320 : undefined;
  const coverHeight = coverDims
    ? Math.round((320 * coverDims.height) / coverDims.width)
    : undefined;
  const url = absoluteUrl(`/blog/${post.slug?.current}`);
  const readingMinutes = Array.isArray(post.body)
    ? Math.max(1, Math.round(readingTime(portableTextToPlain(post.body)).minutes))
    : undefined;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    url,
    mainEntityOfPage: url,
    image: postImageUrl ?? absoluteUrl(siteConfig.ogImage),
    author: { "@type": "Person", name: siteConfig.author, url: siteConfig.url },
  };

  return (
    <Container className="max-w-3xl">
      <JsonLd data={jsonLd} />
      <BlogReadTracker
        slug={post.slug?.current}
        title={post.title}
        source="sanity"
        readingMinutes={readingMinutes}
      />
      <Link href="/blog" className="hover:underline">
        ← Back to posts
      </Link>
      {postImageUrl && (
        <div className="flex items-center justify-center">
          <img
            src={postImageUrl}
            alt={post.title}
            width={coverWidth}
            height={coverHeight}
            fetchPriority="high"
            decoding="async"
            className="h-auto w-80 rounded-xl"
            style={{ maxWidth: "100%" }}
          />
        </div>
      )}
      <h1 className="text-4xl font-semibold">{post.title}</h1>
      {/* manas */}
      <p className="mt-4 mb-16 font-mono text-xs">
        Published: {new Date(post.publishedAt).toLocaleDateString()}
      </p>
      {Array.isArray(post.body) && (
        <div
          data-blog-article
          className="prose max-w-none font-mono text-base text-neutral-900 dark:text-neutral-200">
          <PortableText
            value={bodyWithHighlight}
            components={portableTextComponents}
          />
        </div>
      )}
    </Container>
  );
}
