import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Angkor | Yu Hang Ang",
  description:
    "Forty-two photographs across Angkor Wat, Angkor Thom, and the Jayatataka Baray in Siem Reap, Cambodia.",
};

export default function AngkorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
