import "server-only";
import { cache } from "react";
import { getPostBySlug } from "@/lib/blog";
import { client, postFetchOptions } from "./client";

type PostSummary = {
  slug: string;
  title: string;
  publishedAt: string;
  description?: string;
  _updatedAt?: string;
};

// The introductory post is the only published article that never moved to Sanity.
export const getIntro = cache(() => getPostBySlug("starting-blog"));

export async function getPosts() {
  const posts = await client.fetch<PostSummary[]>(
    `*[_type == "post" && defined(slug.current)]{
      "slug": slug.current, title, description, _updatedAt,
      "publishedAt": coalesce(publishedAt, _createdAt)
    }`,
    {},
    postFetchOptions,
  );
  const intro = getIntro();
  if (intro && !posts.some((post) => post.slug === intro.slug)) {
    posts.push({
      slug: intro.slug,
      title: intro.metadata.title,
      description: intro.metadata.summary,
      publishedAt: intro.metadata.publishedAt,
    });
  }
  return posts.sort(
    (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt),
  );
}
