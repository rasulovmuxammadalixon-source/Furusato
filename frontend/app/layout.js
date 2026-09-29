import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-display",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-body",
  display: "swap",
});

// Public URL of the deployed site (used for Open Graph links). Set NEXT_PUBLIC_SITE_URL in production.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: "FURUSATO — Japanese Restaurant",
  description:
    "FURUSATO is a Japanese restaurant built on quiet craft — sushi, sashimi and seasonal dishes served with intention.",
  openGraph: {
    title: "FURUSATO — Japanese Restaurant",
    description:
      "An expression of Japanese cuisine, crafted with intention. Reservations recommended.",
    url: siteUrl,
    siteName: "FURUSATO",
    locale: "en_US",
    type: "website",
  },
  icons: {
    icon: "/logo/furusato-favicon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="font-body bg-ink text-bone antialiased">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
