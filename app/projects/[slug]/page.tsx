import { Container } from "@/components/container";
import { JsonLd } from "@/components/json-ld";
import { projects } from "@/data/projects/projects";
import { absoluteUrl, siteConfig } from "@/lib/site";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Github } from "lucide-react";

export async function generateStaticParams() {
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};

  const title = project.seoTitle ?? project.title;
  const url = absoluteUrl(`/projects/${project.slug}`);
  const image = project.src?.[0] ? absoluteUrl(project.src[0]) : undefined;

  return {
    title,
    description: project.description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: project.description,
      url,
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: project.description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) {
    notFound();
  }

  const pageUrl = absoluteUrl(`/projects/${project.slug}`);
  const screenshots = project.src?.map((img) => absoluteUrl(img));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.title,
    description: project.content || project.description,
    applicationCategory: project.applicationCategory ?? "WebApplication",
    operatingSystem: "Any",
    url: project.url,
    mainEntityOfPage: pageUrl,
    ...(project.date ? { datePublished: project.date } : {}),
    ...(screenshots?.[0] ? { image: screenshots[0], screenshot: screenshots } : {}),
    ...(project.github ? { sameAs: project.github } : {}),
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    author: {
      "@type": "Person",
      "@id": `${siteConfig.url}/#person`,
      name: siteConfig.author,
      url: siteConfig.url,
    },
  };

  return (
    <div className="h-screen relative">
      <JsonLd data={jsonLd} />
      <Container>
        <h1 className="text-4xl font-medium text-neutral-800 tracking-wider dark:text-neutral-200 my-8">
          {project.title}
        </h1>
        <div className="flex gap-4">
          {project.src?.map((img, i) => (
            <Image
              key={img}
              src={img}
              alt={`${project.title} screenshot ${i + 1}`}
              width={0}
              height={0}
              sizes="(max-width: 768px) 100vw, 480px"
              preload={i === 0}
              className="block h-64 w-auto object-contain"
            />
          ))}
        </div>
        <div className="mt-8 text-neutral-700 font-mono dark:text-neutral-100">{project.content}</div>
      </Container>
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 rounded-full border border-neutral-200/80 bg-white/85 p-1.5 backdrop-blur-md shadow-[0_8px_30px_rgb(0,0,0,0.08)] dark:border-white/10 dark:bg-neutral-900/85 dark:shadow-[0_8px_30px_rgb(0,0,0,0.45)]">
        {project.github && (
          <a
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white"
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            data-track="project_repo_clicked"
            data-track-slug={slug}
          >
            <Github className="size-4" />
            <span>View Repo</span>
          </a>
        )}
        <a
          className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-neutral-800 active:scale-[0.98] dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          data-track="project_live_clicked"
          data-track-slug={slug}
          data-track-location="detail"
        >
          <span>View Live</span>
          <ArrowUpRight className="size-4" />
        </a>
      </div>
    </div>
  );
}
