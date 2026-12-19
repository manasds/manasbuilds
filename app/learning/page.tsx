import type { Metadata } from "next";
import Board from "@/components/learning/board";
import Folder from "@/components/learning/folder";

export const metadata: Metadata = {
  title: "Learning",
  description: "An interactive folder built with Tailwind CSS and Motion.",
  alternates: { canonical: "/learning" },
};

export default function Page() {
  return (
    <Board>
      <Folder />
    </Board>
  );
}
