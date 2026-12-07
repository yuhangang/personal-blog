import type { Metadata } from "next";
import { MANASLU_COPY } from "./story";

export const metadata: Metadata = {
  title: MANASLU_COPY.metadata.title,
  description: MANASLU_COPY.metadata.description,
};

export default function ManasluLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
