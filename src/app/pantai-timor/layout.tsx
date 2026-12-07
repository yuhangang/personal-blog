import type { Metadata } from "next";
import { PANTAI_TIMOR_COPY } from "./config";

// page.tsx is a client component, so the route's metadata lives here.
export const metadata: Metadata = {
  title: PANTAI_TIMOR_COPY.metadata.title,
  description: PANTAI_TIMOR_COPY.metadata.description,
};

export default function PantaiTimorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
