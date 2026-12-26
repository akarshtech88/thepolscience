import type { Metadata } from "next";
import Image from "next/image";
import { Source_Serif_4, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal"],
  variable: "--font-heading",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "THE POLSCIENCE — From the Desk of Shashank Tyagi",
  description:
    "Structured Political Science & International Relations courses, curated PDF notes, and a citation-first syllabus research desk from the desk of Shashank Tyagi.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${sourceSerif.variable} ${inter.variable} ${ibmPlexMono.variable}`}
    >
      <body className="font-sans relative min-h-screen bg-[#F8FAFC] text-[#0F172A] antialiased">
        {/* Fixed Whole-Website Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <Image
            src="/images/banner/geo_bgbanner.webp"
            alt=""
            fill
            sizes="100vw"
            priority
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-[#F8FAFC]/75" />
        </div>

        {children}
      </body>
    </html>
  );
}
