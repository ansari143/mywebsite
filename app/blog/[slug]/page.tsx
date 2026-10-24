import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import CTABox from "@/components/CTABox";
import FAQSection from "@/components/FAQSection";
import ReadingProgress from "@/components/ReadingProgress";
import RelatedBlogs from "@/components/RelatedBlogs";
import { blogPosts, getBlogBySlug, isIndexableBlog } from "@/data/blogs";

type BlogPageParams = {
  params: Promise<{ slug: string }>;
};

function slugToId(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
}

function getCategoryInternalLink(category: string) {
  if (category === "AI & Tech Careers") {
    return "/skills";
  }

  if (category === "Study in USA") {
    return "/study-abroad";
  }

  if (category === "Entrance Exams") {
    return "/practice-tests";
  }

  if (category === "USA Careers" || category === "Career Guidance") {
    return "/global-careers";
  }

  if (category === "Scholarships") {
    return "/resources";
  }

  return "/blog";
}

export async function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogPageParams): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogBySlug(slug);

  if (!post) {
    return {
      title: "Blog Not Found | Nishaglobal Education",
      description: "The requested blog article could not be found.",
    };
  }

  const canonicalUrl = `https://www.nishaglobaleducation.com/blog/${post.slug}`;
  const shouldIndex = isIndexableBlog(post.slug);

  return {
    title: `${post.title} | Nishaglobal Education`,
    description: post.description,
    keywords: post.keywords,
    robots: shouldIndex ? undefined : "noindex,follow",
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      url: canonicalUrl,
      siteName: "Nishaglobal Education",
      type: "article",
      locale: "en_US",
      images: [
        {
          url: "https://www.nishaglobaleducation.com/logo.png",
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: ["https://www.nishaglobaleducation.com/logo.png"],
    },
  };
}

export default async function BlogDetailPage({ params }: BlogPageParams) {
  const { slug } = await params;
  const post = getBlogBySlug(slug);

  if (!post) {
    notFound();
  }

  const tocItems = [
    { label: "Introduction", id: "introduction" },
    ...(post.content.whoThisGuideIsFor.length > 0 ? [{ label: "Who this guide is for", id: "who-this-guide-is-for" }] : []),
    ...post.content.mainExplanation.map((section) => ({
      label: section.heading,
      id: slugToId(section.heading),
    })),
    { label: "Step-by-step guidance", id: "step-by-step-guidance" },
    post.content.comparisonTable
      ? { label: post.content.comparisonTable.title, id: "comparison-table" }
      : null,
    { label: "Common mistakes", id: "common-mistakes" },
    { label: "Final tips", id: "final-tips" },
    { label: "FAQs", id: "faqs" },
  ].filter((item): item is { label: string; id: string } => item !== null);

  const internalDestination = getCategoryInternalLink(post.category);

  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updatedAt,
    author: {
      "@type": "Organization",
      name: post.author,
    },
    publisher: {
      "@type": "Organization",
      name: "Nishaglobal Education",
      logo: {
        "@type": "ImageObject",
        url: "https://www.nishaglobaleducation.com/logo.png",
      },
    },
    image: "https://www.nishaglobaleducation.com/logo.png",
    mainEntityOfPage: `https://www.nishaglobaleducation.com/blog/${post.slug}`,
    keywords: post.keywords.join(", "),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://www.nishaglobaleducation.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blog",
        item: "https://www.nishaglobaleducation.com/blog",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: `https://www.nishaglobaleducation.com/blog/${post.slug}`,
      },
    ],
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Nishaglobal Education",
    url: "https://www.nishaglobaleducation.com",
    email: "nishaglobaleducation@gmail.com",
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Nishaglobal Education",
    url: "https://www.nishaglobaleducation.com",
    potentialAction: {
      "@type": "SearchAction",
      target: "https://www.nishaglobaleducation.com/blog?query={search_term_string}",
      "query-input": "required name=search_term_string",
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: post.content.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="space-y-8 dark:[&_.border-gray-200]:border-slate-700 dark:[&_.border-slate-200]:border-slate-700 dark:[&_.bg-[#15233d]]:bg-slate-900 dark:[&_.bg-[#15233d]]:bg-slate-800 dark:[&_.bg-[#15233d]]:bg-emerald-900/20 dark:[&_.bg-[#15233d]]:bg-rose-900/20 dark:[&_.text-white]:text-slate-100 dark:[&_.text-white]:text-slate-300 dark:[&_.text-white]:text-slate-300 dark:[&_.text-slate-300]:text-slate-300 dark:[&_.text-emerald-900]:text-slate-300 dark:[&_.text-rose-900]:text-slate-300">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
      {post.content.faqs.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      )}

      <ReadingProgress targetId="article-body" />

      <article className="space-y-8">
        <header className="site-section">
          <p className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
            {post.category}
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{post.title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-8 text-slate-700 sm:text-lg">{post.description}</p>
          <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
            <span>{post.author}</span>
            <span>Updated {new Date(post.updatedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}</span>
            <span>{post.readingTime}</span>
          </div>
        </header>

        {/* One continuous reading column: larger, darker text and headings instead of a box per section. */}
        <div id="article-body" className="site-section">
          <div className="article-prose mx-auto max-w-[68ch] text-[17px] leading-8 text-slate-800 [&_h2]:mt-12 [&_h2]:scroll-mt-28 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:leading-tight [&_h2]:text-slate-900 [&_p+p]:mt-5">
            <details className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-base">
              <summary className="cursor-pointer font-semibold text-slate-900">In this guide</summary>
              <ol className="mt-3 list-decimal space-y-1.5 pl-5">
                {tocItems.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className="font-medium text-blue-700 hover:underline">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ol>
            </details>

            <section id="introduction" className="mt-8 scroll-mt-28">
              {post.content.introduction.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>

            {post.content.whoThisGuideIsFor.length > 0 && (
              <section id="who-this-guide-is-for" className="mt-8 scroll-mt-28 rounded-2xl border-l-4 border-emerald-500 bg-emerald-50 px-5 py-4">
                <p className="font-semibold text-slate-900">This guide is for you if you are:</p>
                <ul className="mt-2 list-disc space-y-1.5 pl-5">
                  {post.content.whoThisGuideIsFor.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            )}

            {post.content.mainExplanation.map((section) => (
              <section key={section.heading} id={slugToId(section.heading)} className="scroll-mt-28">
                <h2>{section.heading}</h2>
                <div className="mt-4">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}

            <section id="step-by-step-guidance" className="scroll-mt-28">
              <h2>Step-by-step guidance</h2>
              <ol className="mt-5 space-y-5">
                {post.content.stepByStepGuidance.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="font-semibold text-slate-900">{step.title.replace(/^Step \d+:\s*/, "")}</h3>
                      <p className="mt-1">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {post.content.comparisonTable && (
              <section id="comparison-table" className="scroll-mt-28">
                <h2>{post.content.comparisonTable.title}</h2>
                <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full border-collapse text-left text-[15px] leading-6">
                    <thead className="bg-slate-50">
                      <tr>
                        {post.content.comparisonTable.headers.map((header) => (
                          <th key={header} className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-900">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {post.content.comparisonTable.rows.map((row, rowIndex) => (
                        <tr key={`${row[0]}-${rowIndex}`} className="border-b border-slate-100 last:border-0">
                          {row.map((cell, cellIndex) => (
                            <td key={`${cell}-${cellIndex}`} className="px-4 py-3 align-top">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            <section id="common-mistakes" className="scroll-mt-28">
              <h2>Common mistakes</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5">
                {post.content.commonMistakes.map((mistake) => (
                  <li key={mistake}>{mistake}</li>
                ))}
              </ul>
            </section>

            <section id="final-tips" className="scroll-mt-28">
              <h2>Final tips</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5">
                {post.content.finalTips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
              <p className="mt-6">
                <Link href={post.nextStep?.href ?? internalDestination} className="inline-block py-2 font-semibold text-blue-700 hover:underline">
                  {post.nextStep?.label ?? "Take the next step from this guide"} →
                </Link>
              </p>
            </section>

            {post.sources && post.sources.length > 0 && (
              <section id="sources" className="scroll-mt-28">
                <h2>Sources</h2>
                <p className="mt-4 text-base">Facts about the tests were checked against these official pages:</p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-base">
                  {post.sources.map((source) => (
                    <li key={source.href}>
                      <a href={source.href} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">
                        {source.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>

        <div id="faqs">
          <FAQSection faqs={post.content.faqs} />
        </div>

        <CTABox
          title="Take your next step now"
          description="Use these actions to convert reading into progress. Every path below connects to practical tools and guides on Nishaglobal Education."
          links={[
            { href: "/skills", label: "Explore AI Skills" },
            { href: "/study-abroad", label: "Explore Study Abroad Guides" },
            { href: "/practice-tests", label: "Practise IELTS, TOEFL and AI Skills" },
            { href: "/blog", label: "Read More Career Blogs" },
          ]}
        />

        <RelatedBlogs slugs={post.relatedSlugs ?? []} />

        <section className="mt-8 rounded-2xl border border-amber-100 bg-[#15233d] p-4 text-sm leading-7 text-white">
          <h2 className="text-xl font-bold text-white">Content trust note</h2>
          <p className="mt-3 text-sm leading-7 text-white sm:text-base">
            This article is for educational guidance and student planning support. Verify final admission, fee, scholarship, and visa decisions from official sources before taking action.
          </p>
          <div className="mt-2 flex flex-wrap gap-x-5 text-sm font-semibold">
            <Link href="/about" className="inline-block py-2.5 text-blue-700 hover:underline">About Nishaglobal Education</Link>
            <Link href="/contact" className="inline-block py-2.5 text-blue-700 hover:underline">Contact our team</Link>
            <Link href="/disclaimer" className="inline-block py-2.5 text-blue-700 hover:underline">Read full disclaimer</Link>
          </div>
        </section>
      </article>
    </div>
  );
}
