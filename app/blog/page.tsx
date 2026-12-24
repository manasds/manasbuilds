import { getPosts } from "@/sanity/posts";
import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/container";
import { DashedSeparator } from "@/components/dashed-separator";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Blog posts by Manas on TypeScript, WebRTC, and notes on building and learning along the way.",
  alternates: { canonical: "/blog" },
};

export default async function IndexPage() {
  const posts = await getPosts();
  return (
    <div className="relative min-h-screen font-mono">
      <Container className="relative z-10 mx-auto max-w-[52rem] sm:px-5 pt-16 pb-16">
        <header className="mb-10">
          <h1 className="mb-2 text-3xl font-semibold tracking-tight">Blogs</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Notes on things I build and learn along the way.
          </p>
        </header>

        <section className="space-y-4">
          {posts.map((post) => (
            <div key={post.slug} className="relative py-4">
              <Link
                href={`/blog/${post.slug}`}
                className="block space-y-1"
                data-track="blog_post_clicked"
                data-track-slug={post.slug}
                data-track-location="blog_index"
              >
                <h2 className="text-lg font-medium underline-offset-4 hover:underline">
                  {post.title}
                </h2>
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  {post.description}
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-500">
                  {new Date(post.publishedAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </Link>
              <DashedSeparator
                dashWidth={16}
                gap={12}
                className="absolute bottom-0 text-neutral-300 dark:text-neutral-600"
              />
            </div>
          ))}

          {posts.length === 0 && (
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              No posts yet. Stay tuned.
            </p>
          )}
        </section>
      </Container>
    </div>
  );
}
