import { getPosts } from "@/sanity/posts";
import Link from "next/link";
import { DashedSeparator } from "@/components/dashed-separator";
import { SectionHeader } from "@/components/home/section-header";

export async function BlogPreview() {
  const posts = (await getPosts()).slice(0, 4);

  return (
    <section>
      <SectionHeader
        title="Blog"
        description="Notes on things I build and learn along the way."
        href="/blog"
      />
      <div className="space-y-4">
        {posts.map((post, i) => (
          <div key={post.slug} className="relative py-4">
            <Link
              href={`/blog/${post.slug}`}
              data-track="blog_post_clicked"
              data-track-slug={post.slug}
              data-track-position={String(i + 1)}
              data-track-location="home"
              className="block space-y-1"
            >
              <h3 className="text-lg font-medium underline-offset-4 hover:underline">
                {post.title}
              </h3>
              {post.description && (
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  {post.description}
                </p>
              )}
              <p className="text-xs text-neutral-500">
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
      </div>
    </section>
  );
}
