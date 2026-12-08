import type { Metadata, Viewport } from "next";
import { Inter, Caudex, Jost } from "next/font/google";
import SmoothScroll from "@/components/common/SmoothScroll/SmoothScroll";
import Footer from "@/components/common/Footer/Footer";
import "./globals.scss";
import "./globals.css";
import { GoogleAnalytics } from "@next/third-parties/google";
import { TransitionProvider } from "@/context/TransitionContext";
import Navigation from "@/components/common/Navigation/Navigation";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const caudex = Caudex({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif-caudex",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-jost",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://yuhangang.com"),
  title: "Yu Hang Ang | Software Engineer",
  description:
    "Personal portfolio of Yu Hang Ang, a software engineer based in Kuala Lumpur, Malaysia.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "Yu Hang Ang",
    title: "Yu Hang Ang | Software Engineer",
    description:
      "Personal portfolio of Yu Hang Ang, a software engineer based in Kuala Lumpur, Malaysia.",
    url: "https://yuhangang.com",
    images: [
      {
        url: "https://cdn.yuhangang.com/images/yuhang_at_penang.webp",
        alt: "Yu Hang Ang at Butterworth Pier, Penang",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yu Hang Ang | Software Engineer",
    description:
      "Personal portfolio of Yu Hang Ang, a software engineer based in Kuala Lumpur, Malaysia.",
    images: ["https://cdn.yuhangang.com/images/yuhang_at_penang.webp"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${caudex.variable} ${jost.variable}`}
      suppressHydrationWarning={true}
    >
      <body>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <TransitionProvider>
          <SmoothScroll>
            <Navigation />
            <div id="main-content" tabIndex={-1} className="app-shell">
              {children}
            </div>
            <div id="contact" style={{ scrollMarginTop: "100px" }}>
              <Footer />
            </div>
          </SmoothScroll>
        </TransitionProvider>
      </body>
      {process.env.NEXT_PUBLIC_NODE_ENV === "production" && (
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID || ""} />
      )}
    </html>
  );
}
