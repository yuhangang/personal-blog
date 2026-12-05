import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manaslu | Yu Hang Ang",
  description:
    "Ten days on foot around the Manaslu Circuit in Nepal, from the Budhi Gandaki gorge to Larkya La.",
};

export default function ManasluLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
