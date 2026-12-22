import { createClient } from "next-sanity";

export const client = createClient({
  projectId: "pbq2y3lh",
  dataset: "production",
  apiVersion: "2024-01-01",
  useCdn: false,
});

export const postFetchOptions = { next: { revalidate: 60 } };
