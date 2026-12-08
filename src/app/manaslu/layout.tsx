import type { Metadata, Viewport } from "next";
import { MANASLU_COPY } from "./story";

export const viewport: Viewport = {
  themeColor: "#0b0a09",
};

export const metadata: Metadata = {
  title: MANASLU_COPY.metadata.title,
  description: MANASLU_COPY.metadata.description,
  alternates: { canonical: "/manaslu" },
  openGraph: {
    title: MANASLU_COPY.metadata.title,
    description: MANASLU_COPY.metadata.description,
    url: "/manaslu",
    images: ["https://cdn.yuhangang.com/manaslu/DSC04800.webp"],
  },
};

export default function ManasluLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
