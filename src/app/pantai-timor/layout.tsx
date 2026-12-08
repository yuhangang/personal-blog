import type { Metadata, Viewport } from "next";
import { PANTAI_TIMOR_COPY } from "./config";

export const viewport: Viewport = {
  themeColor: "#10110F",
};

// page.tsx is a client component, so the route's metadata lives here.
export const metadata: Metadata = {
  title: PANTAI_TIMOR_COPY.metadata.title,
  description: PANTAI_TIMOR_COPY.metadata.description,
  alternates: { canonical: "/pantai-timor" },
  openGraph: {
    title: PANTAI_TIMOR_COPY.metadata.title,
    description: PANTAI_TIMOR_COPY.metadata.description,
    url: "/pantai-timor",
    images: ["https://cdn.yuhangang.com/pantai-timor/DSC00552.JPG"],
  },
};

export default function PantaiTimorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
