import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ServiceWorkerRegistration } from "@/components/AppInstall";
import BackToTop from "@/components/BackToTop";
import ConsentManager from "@/components/ConsentManager";
import AskNisha from "@/components/assistant/AskNisha";
import { ASSISTANT_ENABLED } from "@/lib/assistantEnabled";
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
    default: "Nishaglobal Education | IELTS, TOEFL & AI Skills Practice",
    template: "%s",
  },
  description:
    "Nishaglobal Education offers free IELTS and TOEFL practice tests, AI skills quizzes, AI interview questions, a free AI agents course and study abroad guidance.",
  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/icons/apple-touch-icon.png",
  },
  // Installed app on iPhone: full screen with its own name.
  appleWebApp: {
    capable: true,
    title: "Nishaglobal",
    statusBarStyle: "default",
  },
  openGraph: {
    title: "Nishaglobal Education | IELTS, TOEFL & AI Skills Practice",
    description:
      "Nishaglobal Education offers free IELTS and TOEFL practice tests, AI skills quizzes, AI interview questions, a free AI agents course and study abroad guidance.",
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
    title: "Nishaglobal Education | IELTS, TOEFL & AI Skills Practice",
    description:
      "Nishaglobal Education offers free IELTS and TOEFL practice tests, AI skills quizzes, AI interview questions, a free AI agents course and study abroad guidance.",
    images: ["/logo.png"],
  },
  // Search Console ownership token (not the AdSense ID). It is public by design;
  // GOOGLE_SITE_VERIFICATION in Vercel overrides it if the token ever changes.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || "mw9b9jIq8uYYqqdV8nZ_gdA9ek1QEe-qgy5li8DdHIE",
  },
  // AdSense site ownership; needed because the AdSense script only loads after consent.
  other: {
    "google-adsense-account": "ca-pub-8565540588287869",
  },
};

export const generateViewport = () => ({
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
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
    "Nishaglobal Education covers IELTS and TOEFL practice, AI skills, AI interview preparation, study abroad planning, and global careers.",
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
    "Nishaglobal Education offers free IELTS and TOEFL practice tests, AI skills quizzes, AI interview questions, a free AI agents course and study abroad guidance.",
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
        <BackToTop />
        {/* The learning assistant runs on this site; NEXT_PUBLIC_ASSISTANT_ENABLED=false hides it. */}
        {ASSISTANT_ENABLED ? <AskNisha /> : null}
        <ServiceWorkerRegistration />
        <ConsentManager />
        {/* Cookieless page-view analytics; does not depend on the ad consent choice. */}
        <Analytics />
      </body>
    </html>
  );
}
