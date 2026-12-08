import { socialLinks } from "@/lib/social";

// Single source of truth for site identity. Every canonical URL, the sitemap,
// robots.txt, llms.txt and JSON-LD read from here. Keep `url` equal to the
// domain Vercel serves as primary (the one the other domain redirects to).
export const siteConfig = {
  name: "Manas Builds",
  author: "Manas Dubey",
  url: "https://www.manasbuilds.me",
  title: "Manas - Full Stack Developer React TypeScript  ",
  description: "I love building stuff and curious to dive into it ,I like to build solutions for the problems I face on regular basis. In the age of AI,I like to create the products which try to solve the exact pain points.I also love learning Learning about tech, history and stuff My latest projects were Flint which is a web ITCP2P file transfer app and Tasky, which is my task manager and bookmark and link manager." ,
  twitter: "@manastwts",
  ogImage: "/og.jpg",
  sameAs: socialLinks.map((link) => link.href),
};

export const absoluteUrl = (path = "/") =>
  new URL(path, siteConfig.url).toString();
