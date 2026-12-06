export type projecttype = {
  id: number;
  title: string;
  slug: string;
  date?: string;
  status: "building" | "live";
  content: string;
  description : string ;
  url: string;
  github?: string;
  src?: string[];
  bg: string;
  images?: string[];
};
export const projects: projecttype[] = [
  {
    id: 4,
    title: "Tasky",
    slug: "tasky",
    date: "2026-12-06",
    status: "live",
    description:
      "Daily planner with a task board, calendar, focus timer, and time tracker — works offline.",
    content:
      "Plan your day on a board and a calendar, run a focus timer, and see the hours you put into building and learning. Includes a drag-and-drop task board, week calendar for time-blocking, focus timer with analytics, and a canvas for saved links — free and works offline.",
    url: "https://tasky.manasbuilds.me",
    bg: "/images/bg8.webp",
    src: ["/tasky.png"],
  },
  {
    id: 1,
    title: "Flint",
    slug: "flint",
    date: "2026-07-09",
    status: "live",
    description :"Share file peer to peer without any login , signup or uploads" ,
    content: "Share file peer to peer without any login , signup or uploads , just drag and drop and share the link via Qr and you are done!!",
    url: "https://flint.manasbuilds.me",
    github: "https://github.com/manasds/flint",
    bg: "/images/bg2.jpg",
    src : ["/flint.webp" , "/flint-2.webp"]
  },
  {
    id: 2,
    title: "image-resizer",
    slug: "image-resizer",
    date: "2026-07-12",
    status: "live",
    content: "resize yoour images easily now",
    description : "resize yoour images easily now" ,
    url: "https://image-resize-md.vercel.app",
    github: "https://github.com/manasds/backend-stuff/src/job",
    bg: "/images/bg3.avif",
    src : ["/image-resize.webp"]
  },
];
