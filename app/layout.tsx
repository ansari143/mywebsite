import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ConsentManager from "@/components/ConsentManager";
import { Analytics } from "@vercel/analytics/next";
import { Sora, Source_Sans_3 } from "next/font/google";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
});

const sourceSans3 = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata = {
  metadataBase: new URL("https://www.nishaglobaleducation.com"),
  title: {
    default: "Nishaglobal Education | Career Tests, Exam Practice & Study Abroad",
    template: "%s",
  },
  description:
    "Nishaglobal Education offers free career tests for students after 10th and 12th, daily exam practice, study abroad guidance, career resources and future-ready AI skills.",
  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
  openGraph: {
    title: "Nishaglobal Education | Career Tests, Exam Practice & Study Abroad",
    description:
      "Nishaglobal Education offers free career tests for students after 10th and 12th, daily exam practice, study abroad guidance, career resources and future-ready AI skills.",
    url: "https://www.nishaglobaleducation.com",
    siteName: "Nishaglobal Education",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Nishaglobal Education",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nishaglobal Education | Career Tests, Exam Practice & Study Abroad",
    description:
      "Nishaglobal Education offers free career tests for students after 10th and 12th, daily exam practice, study abroad guidance, career resources and future-ready AI skills.",
    images: ["/logo.png"],
  },
  // Search Console token (not the AdSense ID) — set GOOGLE_SITE_VERIFICATION in Vercel.
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
  // AdSense site ownership; needed because the AdSense script only loads after consent.
  other: {
    "google-adsense-account": "ca-pub-8565540588287869",
  },
};

export const generateViewport = () => ({
  width: "device-width",
  initialScale: 1,
});

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Nishaglobal Education",
  url: "https://www.nishaglobaleducation.com",
  logo: "https://www.nishaglobaleducation.com/logo.png",
  image: "https://www.nishaglobaleducation.com/logo.png",
  email: "nishaglobaleducation@gmail.com",
  description:
    "Nishaglobal Education covers career tests, exam practice, education resources, study abroad planning, and future-ready skills learning.",
  areaServed: "Worldwide",
  availableLanguage: ["English"],
  sameAs: ["https://www.youtube.com/@NishaglobalEducation"],
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "nishaglobaleducation@gmail.com",
      availableLanguage: ["English"],
    },
  ],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Nishaglobal Education",
  url: "https://www.nishaglobaleducation.com",
  description:
    "Nishaglobal Education offers free career tests for students after 10th and 12th, daily exam practice, study abroad guidance, career resources and future-ready AI skills.",
  publisher: {
    "@type": "Organization",
    name: "Nishaglobal Education",
    url: "https://www.nishaglobaleducation.com",
    logo: {
      "@type": "ImageObject",
      url: "https://www.nishaglobaleducation.com/logo.png",
    },
  },
  potentialAction: {
    "@type": "SearchAction",
    target:
      "https://www.nishaglobaleducation.com/resources?query={search_term_string}",
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
      </head>
      <body className={`${sora.variable} ${sourceSans3.variable} site-shell min-h-screen`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />

        <Navbar />

        <main className="site-container py-6">
          {children}
        </main>

        <Footer />
        <ConsentManager />
        {/* Cookieless page-view analytics; does not depend on the ad consent choice. */}
        <Analytics />
      </body>
    </html>
  );
}
