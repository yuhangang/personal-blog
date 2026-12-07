import type { Metadata } from "next";
import { ANGKOR_COPY } from "./story";

export const metadata: Metadata = {
  title: ANGKOR_COPY.metadata.title,
  description: ANGKOR_COPY.metadata.description,
};

export default function AngkorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
