import type { Metadata, Viewport } from "next";
import { ANGKOR_COPY } from "./story";

export const viewport: Viewport = {
  themeColor: "#0b0a09",
};

export const metadata: Metadata = {
  title: ANGKOR_COPY.metadata.title,
  description: ANGKOR_COPY.metadata.description,
  alternates: { canonical: "/angkor" },
  openGraph: {
    title: ANGKOR_COPY.metadata.title,
    description: ANGKOR_COPY.metadata.description,
    url: "/angkor",
    images: ["https://cdn.yuhangang.com/angkor/DSC05770-2.webp"],
  },
};

export default function AngkorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
