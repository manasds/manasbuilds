import type { Metadata } from "next";
import { Assistant } from "next/font/google";
import { preconnect } from "react-dom";
import { PortableText, type SanityDocument } from "next-sanity";
import { createImageUrlBuilder } from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url";
import { cache } from "react";
import { notFound } from "next/navigation";
import { getIntro, getPosts } from "@/sanity/posts";
import { technicalTypes } from "@/components/blog/technical";
import { searchExample } from "@/components/blog/legacy-search";
import { References } from "@/components/blog/references";
import { CodeBlock } from "@/components/blog/code-block";
import {
  headings,
  blockText,
  prepareBlocks,
} from "@/components/blog/sections";
import { CustomMDX } from "@/components/mdx";
import { client, postFetchOptions } from "@/sanity/client";
import Link from "next/link";
import { Container } from "@/components/container";
import { JsonLd } from "@/components/json-ld";
import { siteConfig, absoluteUrl } from "@/lib/site";
import { BlogReadTracker } from "@/components/blog-read-tracker";
import { ReadingScrollbar } from "@/components/blog/reading-scrollbar";
import readingTime from "reading-time";

const articleFont = Assistant({
  subsets: ["latin"],
  weight: ["500", "700"],
});

const POST_QUERY = `*[_type == "post" && slug.current == $slug][0]{
  _id,
  title,
  slug,
  "publishedAt": coalesce(publishedAt, _createdAt),
  description,
  image {
    ...,
    "dimensions": asset->metadata.dimensions { width, height }
  },
  referencesTitle,
  referencesIntro,
  sourceLinks[]{_key, title, description, url},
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

const portableTextComponents = {
  block: {
    ...headings,
    mapping: ({ children }: { children?: React.ReactNode }) => (
      <p className="mapping font-mono text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {children}
      </p>
    ),
  },
  types: {
    ...technicalTypes,
    code: CodeBlock,
    image: ({
      value,
    }: {
      value: SanityImageSource & {
        alt?: string;
        dimensions?: { width: number; height: number };
      };
    }) => {
      const imageUrl = urlFor(value)
        ?.width(1200)
        .auto("format")
        .quality(75)
        .url();
      if (!imageUrl) return null;
      const dims = value.dimensions;
      return (
        <div className="flex justify-center">
          <img
            src={imageUrl}
            alt={value.alt ?? ""}
            width={dims?.width}
            height={dims?.height}
            loading="lazy"
            decoding="async"
            className="h-auto max-h-120 w-full rounded-xl object-contain"
          />
        </div>
      );
    },
  },
};

const getPost = cache(async (slug: string) => {
  const post = await client.fetch<SanityDocument | null>(
    POST_QUERY,
    { slug },
    postFetchOptions,
  );
  if (post) return { post, intro: null };
  const intro = slug === "starting-blog" ? getIntro() : null;
  if (!intro) notFound();
  return {
    intro,
    post: {
      title: intro.metadata.title,
      description: intro.metadata.summary,
      publishedAt: intro.metadata.publishedAt,
      image: null,
      body: [],
      referencesTitle: null,
      referencesIntro: null,
      sourceLinks: [],
    },
  };
});

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { post } = await getPost(slug);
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
  const { slug } = await params;
  const { post, intro } = await getPost(slug);
  const blocks = Array.isArray(post.body) ? post.body : [];
  const body = prepareBlocks(slug === "search-in-go" ? blocks.map(searchExample) : blocks);
  // Rendered at 320px wide; 640 covers 2x screens. Sanity serves AVIF/WebP via auto("format").
  const postImageUrl = post.image
    ? urlFor(post.image)?.width(640).auto("format").quality(75).url()
    : null;
  const coverDims = post.image?.dimensions as
    { width: number; height: number } | undefined;
  const coverWidth = coverDims ? 320 : undefined;
  const coverHeight = coverDims
    ? Math.round((320 * coverDims.height) / coverDims.width)
    : undefined;
  const url = absoluteUrl(`/blog/${slug}`);
  const text = intro?.content ?? body.map(blockText).join("\n");
  const readingMinutes = Math.max(1, Math.round(readingTime(text).minutes));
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
    <Container
      className={`${articleFont.className} max-w-[52rem] px-5 pt-6 pb-16 sm:pt-9`}
    >
      <JsonLd data={jsonLd} />
      <ReadingScrollbar />
      <BlogReadTracker
        slug={slug}
        title={post.title}
        source={intro ? "mdx" : "sanity"}
        readingMinutes={readingMinutes}
      />
      <Link
        href="/blog"
        className="text-base text-blue-700 underline-offset-4 hover:underline dark:text-blue-300"
      >
        ← Back to posts
      </Link>
      <article className="mt-4">
        <header className="mb-5 border-b pb-5">
          <h1 className="text-3xl leading-[1.14] font-bold tracking-tight text-balance sm:text-[2.5rem]">
            {post.title}
          </h1>
          <p className="mt-3 text-[0.95rem] text-neutral-600 dark:text-neutral-400">
            <time dateTime={post.publishedAt}>
              {new Date(post.publishedAt).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
                timeZone: "UTC",
              })}
            </time>
            {" · "}
            {readingMinutes} min read
          </p>
        </header>
        {postImageUrl && (
          <div className="mb-6 flex items-center justify-center">
            <img
              src={postImageUrl}
              alt={post.image?.alt ?? ""}
              width={coverWidth}
              height={coverHeight}
              fetchPriority="high"
              decoding="async"
              className="h-auto max-h-48 w-80 rounded-xl object-contain"
              style={{ maxWidth: "100%" }}
            />
          </div>
        )}
        <div data-blog-article className="article-body">
          {intro ? (
            <CustomMDX source={intro.content} />
          ) : (
            <div className="prose">
              <PortableText value={body} components={portableTextComponents} />
            </div>
          )}
        </div>
        <References
          title={post.referencesTitle}
          intro={post.referencesIntro}
          links={post.sourceLinks}
        />
      </article>
    </Container>
  );
}
