"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CareerTest } from "@/data/tests";
import { testInsights, testPracticeLinks } from "@/data/testInsights";
import { QRCodeSVG as QRCode } from "qrcode.react";
import { track } from "@vercel/analytics";
import { guidance, readinessBand, shareResultPath } from "@/lib/resultGuidance";
import { sectionClass } from "@/lib/theme";

type ResultPayload = {
  slug: string;
  title: string;
  percent: number;
  correct: number;
  total: number;
  topicScores?: Record<string, { correct: number; total: number; percent: number }>;
  attemptedOn?: string;
};

type QuestionDetail = {
  id: string;
  text: string;
  hi?: string;
  topic?: string;
  options: { id: "A" | "B" | "C" | "D"; text: string; hi?: string }[];
  userAnswer: "A" | "B" | "C" | "D";
  correctAnswer: "A" | "B" | "C" | "D";
  isCorrect: boolean;
};

export type TestSummary = Pick<CareerTest, "slug" | "title" | "icon" | "summary">;

export default function ResultClient({ tests }: { tests: TestSummary[] }) {
  const [data, setData] = useState<ResultPayload | null>(null);
  const [questionDetails, setQuestionDetails] = useState<QuestionDetail[]>([]);
  const [studentName, setStudentName] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);
  const certRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("nge_result");
    if (raw) setData(JSON.parse(raw));

    const detailsRaw = sessionStorage.getItem("nge_result_details");
    if (detailsRaw) setQuestionDetails(JSON.parse(detailsRaw));

    const savedName = sessionStorage.getItem("nge_student_name");
    if (savedName) setStudentName(savedName);
  }, []);

  useEffect(() => {
    sessionStorage.setItem("nge_student_name", studentName);
  }, [studentName]);

  const g = useMemo(() => guidance(data?.percent ?? 0), [data?.percent]);

  const currentTest = useMemo(() => {
    if (!data) return null;
    return tests.find((t) => t.slug === data.slug) ?? null;
  }, [data, tests]);

  const insight = currentTest ? testInsights[currentTest.slug] : null;

  const strongestTopics = useMemo(() => {
    if (!data?.topicScores) return [];
    return Object.entries(data.topicScores)
      .sort((a, b) => b[1].percent - a[1].percent)
      .slice(0, 3);
  }, [data?.topicScores]);

  const growthTopics = useMemo(() => {
    if (!data?.topicScores) return [];
    return Object.entries(data.topicScores)
      .sort((a, b) => a[1].percent - b[1].percent)
      .slice(0, 3);
  }, [data?.topicScores]);

  const wrongQuestions = useMemo(() => {
    return questionDetails.filter(q => !q.isCorrect);
  }, [questionDetails]);

  const backup = useMemo(() => {
    if (!currentTest || !insight) return tests.filter((t) => t.slug !== data?.slug).slice(0, 3);
    const ordered = insight.backupSlugs
      .map((slug) => tests.find((t) => t.slug === slug))
      .filter(Boolean);
    return ordered.slice(0, 3);
  }, [currentTest, insight, data?.slug, tests]);

  const downloadPDF = async () => {
    if (!certRef.current || !data) return;

    // Loaded on click: these libraries are ~190 kB and most visitors never download.
    const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
      import("jspdf"),
      import("html2canvas"),
    ]);

    await new Promise((resolve) => setTimeout(resolve, 50));

    const canvas = await html2canvas(certRef.current, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      scrollY: -window.scrollY,
    });

    // JPEG instead of lossless PNG, and one alias so the image is embedded once
    // rather than once per page; together this keeps the PDF small for mobile data.
    const imgData = canvas.toDataURL("image/jpeg", 0.85);
    const imgAlias = "result-certificate";
    const pdf = new jsPDF("p", "mm", "a4");
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pdfWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    if (imgHeight <= pdfHeight) {
      pdf.addImage(imgData, "JPEG", 0, 0, imgWidth, imgHeight, imgAlias);
    } else {
      let y = 0;
      let remaining = imgHeight;
      pdf.addImage(imgData, "JPEG", 0, y, imgWidth, imgHeight, imgAlias);
      remaining -= pdfHeight;

      while (remaining > 0) {
        pdf.addPage();
        y -= pdfHeight;
        pdf.addImage(imgData, "JPEG", 0, y, imgWidth, imgHeight, imgAlias);
        remaining -= pdfHeight;
      }
    }

    const safeTitle = (data.title || "Result").replace(/[^a-z0-9]+/gi, "-");
    const safeName = (studentName || "Student").replace(/[^a-z0-9]+/gi, "-");
    pdf.save(`Nishaglobal-Education-${safeTitle}-${safeName}-Result.pdf`);
    track("pdf_downloaded", { test: data.slug });
  };

  if (!data) {
    return (
      <div className="rounded-2xl bg-[#15233d] p-8 shadow-sm">
        <p className="font-semibold">No result found.</p>
        <p className="mt-2 text-white">Please take a test first.</p>
        <Link className="mt-4 inline-block rounded-xl bg-blue-600 px-4 py-2 text-white" href="/tests">
          Go to Tests
        </Link>
      </div>
    );
  }

  const issuedOn = data.attemptedOn ? new Date(data.attemptedOn).toLocaleString() : new Date().toLocaleString();
  // The QR code and share buttons point at the public score page, which shows a
  // preview card and invites friends to take the same test.
  const shareUrl = `https://www.nishaglobaleducation.com${shareResultPath(data.slug, data.percent)}`;
  const shareText = `I scored ${data.percent}% (${g.label}) on the free ${data.title} at Nishaglobal Education. Try it:`;
  const qrValue = shareUrl;

  const shareResult = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `${data.title} result`, text: shareText, url: shareUrl });
        track("result_shared", { test: data.slug, method: "native" });
      } catch {
        // Closing the share sheet rejects; nothing to do.
      }
      return;
    }
    shareOnWhatsApp();
  };

  const shareOnWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`, "_blank", "noopener");
    track("result_shared", { test: data.slug, method: "whatsapp" });
  };

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      track("result_shared", { test: data.slug, method: "copy" });
    } catch {
      window.prompt("Copy this link:", shareUrl);
    }
  };

  const practiceLinks = testPracticeLinks[data.slug] ?? [];

  return (
    <div className="space-y-6">
      <section className={`rounded-3xl border bg-[#15233d] p-6 shadow-sm sm:p-8 ${g.border}`}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${g.badge}`}>
              {g.label}
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {data.title} Result
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-white">
              {g.message}
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-sm text-white">
              <span className="rounded-full bg-slate-100 px-3 py-1 font-medium">Score: {data.percent}%</span>
              <span className="rounded-full bg-slate-100 px-3 py-1 font-medium">Correct: {data.correct}/{data.total}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1 font-medium">Readiness: {readinessBand(data.percent)}</span>
            </div>
          </div>

          <div className="grid min-w-[240px] gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <div className="rounded-2xl border border-slate-200 bg-[#15233d] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">Best fit stream</p>
              <p className="mt-2 text-lg font-bold text-white">{currentTest?.title}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-[#15233d] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">Student-friendly takeaway</p>
              <p className="mt-2 text-sm leading-6 text-white">
                {data.percent >= 80
                  ? "You can move ahead with confidence and now focus on pathway planning."
                  : data.percent >= 70
                  ? "You should explore this stream seriously and strengthen your basics."
                  : "Compare this result with backup options before making your final decision."}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
        <div className="space-y-6">
          {insight && (
            <section className="rounded-3xl border border-gray-200 bg-[#15233d] p-6 shadow-sm sm:p-8">
              <h2 className="text-2xl font-bold text-white">Why this stream may fit you</h2>
              <div className="mt-5 space-y-4 text-sm leading-7 text-white sm:text-base">
                {insight.whyItFits.map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl bg-[#15233d] p-5">
                  <p className="text-sm font-semibold text-blue-800">Subjects / strengths to focus on</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {insight.schoolFocus.map((item) => (
                      <span key={item} className="rounded-full bg-[#15233d] px-3 py-1 text-sm text-white shadow-sm">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl bg-[#15233d] p-5">
                  <p className="text-sm font-semibold text-emerald-800">Possible career directions</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {insight.careers.map((item) => (
                      <span key={item} className="rounded-full bg-[#15233d] px-3 py-1 text-sm text-white shadow-sm">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          <section className="rounded-3xl border border-gray-200 bg-[#15233d] p-6 shadow-sm sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-2xl font-bold text-white">Performance breakdown</h2>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
                Instant guidance dashboard
              </span>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200 bg-[#15233d] p-5">
                <p className="text-sm font-semibold text-emerald-800">Strongest areas</p>
                <div className="mt-3 space-y-3">
                  {strongestTopics.length > 0 ? (
                    strongestTopics.map(([topic, value]) => (
                      <div key={topic}>
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="font-medium capitalize text-slate-800">{topic}</span>
                          <span className="text-white">{value.percent}%</span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#15233d]">
                          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${value.percent}%` }} />
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-white">Topic-wise scores will appear here once the quiz stores detailed breakdowns.</p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <p className="text-sm font-semibold text-amber-800">Areas to improve</p>
                <div className="mt-3 space-y-3">
                  {growthTopics.length > 0 ? (
                    growthTopics.map(([topic, value]) => (
                      <div key={topic}>
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="font-medium capitalize text-slate-800">{topic}</span>
                          <span className="text-white">{value.percent}%</span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#15233d]">
                          <div className="h-full rounded-full bg-amber-500" style={{ width: `${value.percent}%` }} />
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-white">Once topic-level scoring is available, this section highlights where more practice is needed.</p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {wrongQuestions.length > 0 && (
            <section className="rounded-3xl border border-gray-200 bg-[#15233d] p-6 shadow-sm sm:p-8">
              <h2 className="text-2xl font-bold text-white">Review Incorrect Answers</h2>
              <div className="mt-5 space-y-6">
                {wrongQuestions.map((q, index) => (
                  <div key={q.id} className="rounded-2xl border border-red-200 bg-[#15233d] p-5">
                    <div className="flex items-start gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-600 text-sm font-semibold text-white">
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <p className="font-semibold text-white">{q.text}</p>
                        {q.hi && <p className="mt-1 text-sm text-gray-700">{q.hi}</p>}
                        <div className="mt-4 grid gap-2">
                          {q.options.map((opt) => {
                            const isUser = opt.id === q.userAnswer;
                            const isCorrect = opt.id === q.correctAnswer;
                            return (
                              <div
                                key={opt.id}
                                className={`rounded-lg border p-3 ${
                                  isCorrect ? "border-green-500 bg-green-100" :
                                  isUser ? "border-red-500 bg-red-100" :
                                  "border-gray-200 bg-[#15233d]"
                                }`}
                              >
                                <span className="font-semibold">{opt.id}.</span> {opt.text}
                                {opt.hi && <div className="mt-1 text-sm text-white">{opt.hi}</div>}
                                {isCorrect && <span className="ml-2 text-green-700 font-semibold">✓ Correct</span>}
                                {isUser && !isCorrect && <span className="ml-2 text-red-700 font-semibold">✗ Your choice</span>}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {insight && (
            <section className="grid gap-6 xl:grid-cols-2">
              <div className={sectionClass}>
                <h2 className="text-xl font-bold text-white">Next 90 days action plan</h2>
                <div className="mt-4 space-y-3 text-sm leading-7 text-white">
                  {insight.next90Days.map((item, index) => (
                    <div key={item} className="flex gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
                        {index + 1}
                      </span>
                      <p>{item}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className={sectionClass}>
                <h2 className="text-xl font-bold text-white">Backup streams to compare</h2>
                <div className="mt-4 space-y-3">
                  {backup.map((item) => (
                    <Link key={item?.slug} href={`/tests/${item?.slug}`} className="block rounded-2xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-[#15233d]">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{item?.icon}</span>
                        <div>
                          <p className="font-semibold text-white">{item?.title}</p>
                          <p className="mt-1 text-sm text-white">{item?.summary}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}

          {insight && (
            <section className="grid gap-6 xl:grid-cols-2">
              <div className={sectionClass}>
                <h2 className="text-xl font-bold text-white">Local pathway guidance</h2>
                <div className="mt-4 space-y-3 text-sm leading-7 text-white">
                  {insight.localPathway.map((item) => (
                    <div key={item} className="flex gap-3">
                      <span className="mt-2 h-2 w-2 rounded-full bg-orange-500" />
                      <p>{item}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className={sectionClass}>
                <h2 className="text-xl font-bold text-white">Global / study abroad pathway</h2>
                <div className="mt-4 space-y-3 text-sm leading-7 text-white">
                  {insight.globalPathway.map((item) => (
                    <div key={item} className="flex gap-3">
                      <span className="mt-2 h-2 w-2 rounded-full bg-blue-600" />
                      <p>{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className="rounded-3xl border border-gray-200 bg-[#15233d] p-6 shadow-sm lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-white">Save or share your result</h2>
            <div className="mt-4 space-y-3">
              <button onClick={shareResult} className="w-full rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700">
                Share Your Result
              </button>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={shareOnWhatsApp} className="site-btn-secondary px-3 py-3 text-sm">
                  WhatsApp
                </button>
                <button onClick={copyShareLink} className="site-btn-secondary px-3 py-3 text-sm">
                  {linkCopied ? "Link copied" : "Copy link"}
                </button>
              </div>
              <div>
                <label className="text-sm font-semibold text-white">Student name (optional)</label>
                <input
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Type a name for the PDF"
                  className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2 outline-none ring-0 focus:border-blue-500"
                />
              </div>
              <button onClick={downloadPDF} className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700">
                Download PDF Result
              </button>
              <button onClick={() => window.print()} className="site-btn-secondary w-full px-4 py-3 font-semibold">
                Print Result
              </button>
              <Link href="/tests" className="site-btn-secondary block w-full px-4 py-3 text-center font-semibold">
                Take Another Test
              </Link>
            </div>

            {practiceLinks.length > 0 && (
              <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-4">
                <p className="text-sm font-semibold text-slate-900">Practice for this stream</p>
                <div className="mt-3 space-y-2">
                  {practiceLinks.map((item) => (
                    <Link key={item.href} href={item.href} className="site-btn-primary block w-full px-4 py-3 text-center text-sm">
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {insight && (
              <>
                <div className="mt-6 border-t border-slate-200 pt-6">
                  <p className="text-sm font-semibold text-slate-900">Helpful next pages</p>
                  <div className="mt-3 space-y-2">
                    {insight.resources.map((item) => (
                      <Link key={item.href} href={item.href} className="site-btn-secondary block px-4 py-3 text-sm">
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-200 pt-6">
                  <p className="text-sm font-semibold text-slate-900">Related blog reads</p>
                  <div className="mt-3 space-y-2">
                    {insight.blogs.map((item) => (
                      <Link key={item.href} href={item.href} className="site-btn-secondary block px-4 py-3 text-sm">
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-slate-700">
              This result is for guidance purposes only. Final academic and career decisions should be verified with parents, teachers, counselors, institutions, and official sources.
            </div>
          </section>
        </div>
      </section>

      <div
        ref={certRef}
        className="overflow-hidden rounded-[20px] bg-[#15233d] shadow-sm"
        style={{ border: "8px solid #D4AF37" }}
      >
        <div className="flex justify-center pt-8">
          <div className="inline-flex h-24 w-24 items-center justify-center rounded-full border-4 border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-100 text-4xl" aria-hidden="true">
            🧭
          </div>
        </div>
        <div className="mt-4 border-y bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-6 sm:px-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm text-white">Nishaglobal Education</p>
              <h2 className="text-2xl font-bold text-white sm:text-3xl">Certificate of Assessment</h2>
              <p className="mt-1 text-sm text-white">Career guidance • mock test • student planning</p>
            </div>
            <div className={`inline-flex h-fit rounded-full px-3 py-1 text-sm font-semibold ${g.badge}`}>
              {g.label}
            </div>
          </div>
        </div>

        <div className="px-6 py-8 sm:px-10">
          <p className="text-sm text-white">Presented to</p>
          <h3 className="mt-2 text-3xl font-extrabold text-white">{studentName?.trim() ? studentName.trim() : "Student"}</h3>
          <p className="mt-4 text-gray-700">for completing the assessment:</p>
          <p className="mt-1 text-lg font-semibold text-white">{data.title}</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border p-4">
              <p className="text-xs uppercase tracking-wide text-gray-500">Score</p>
              <p className="mt-1 text-3xl font-bold text-white">{data.percent}%</p>
            </div>
            <div className="rounded-2xl border p-4">
              <p className="text-xs uppercase tracking-wide text-gray-500">Correct answers</p>
              <p className="mt-1 text-3xl font-bold text-white">{data.correct}/{data.total}</p>
            </div>
            <div className="rounded-2xl border p-4">
              <p className="text-xs uppercase tracking-wide text-gray-500">Readiness</p>
              <p className="mt-1 text-lg font-semibold text-white">{readinessBand(data.percent)}</p>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-[#15233d] p-5 text-sm leading-7 text-white">
            {g.message}
          </div>

          <div className="mt-8 flex flex-col gap-6 border-t pt-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500">Issued on</p>
              <p suppressHydrationWarning className="mt-1 font-medium text-white">{issuedOn}</p>
            </div>
            <div className="text-center">
              <QRCode value={qrValue} size={84} title="QR code: open this result online" />
              <p className="mt-2 text-xs text-gray-500">Nishaglobal Education</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
