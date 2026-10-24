"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type {
  CareerRoadmap,
  ResourceProvider,
} from "@/data/aiCareerRoadmaps";

type SeoSection = {
  id: string;
  title: string;
  paragraphs: string[];
};

type FaqItem = {
  question: string;
  answer: string;
};

type SkillsRoadmapPortalProps = {
  roadmaps: CareerRoadmap[];
  seoSections: SeoSection[];
  faqItems: FaqItem[];
  disclaimer: string;
};

const RESOURCE_TABS: ResourceProvider[] = [
  "Udemy",
  "LinkedIn Learning",
];

const providerToKey: Record<ResourceProvider, keyof CareerRoadmap["resources"]> = {
  Udemy: "Udemy",
  "LinkedIn Learning": "LinkedIn Learning",
};

export default function SkillsRoadmapPortal({
  roadmaps,
  seoSections,
  faqItems,
  disclaimer,
}: SkillsRoadmapPortalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [expandedRoleId, setExpandedRoleId] = useState<string | null>(roadmaps[0]?.id ?? null);
  const [activeResourceTab, setActiveResourceTab] = useState<Record<string, ResourceProvider>>(
    Object.fromEntries(roadmaps.map((roadmap) => [roadmap.id, "Udemy"])) as Record<
      string,
      ResourceProvider
    >,
  );

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(roadmaps.map((roadmap) => roadmap.category)))],
    [roadmaps],
  );

  const filteredRoadmaps = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();

    return roadmaps.filter((roadmap) => {
      const byCategory = categoryFilter === "All" || roadmap.category === categoryFilter;
      const byRole = roleFilter === "All Roles" || roadmap.futureRole === roleFilter;

      if (!normalized) {
        return byCategory && byRole;
      }

      const haystack = [
        roadmap.currentRole,
        roadmap.futureRole,
        roadmap.careerOverview,
        roadmap.skillsNeeded.join(" "),
        roadmap.toolsUsed.join(" "),
      ]
        .join(" ")
        .toLowerCase();

      return byCategory && byRole && haystack.includes(normalized);
    });
  }, [roadmaps, categoryFilter, roleFilter, searchQuery]);

  const scrollToSection = (id: string) => {
    const node = document.getElementById(id);
    if (node) {
      node.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="space-y-10">
      <section className="site-section overflow-hidden bg-[radial-gradient(circle_at_15%_10%,rgba(219,234,254,0.7),transparent_35%),radial-gradient(circle_at_95%_5%,rgba(191,219,254,0.5),transparent_30%),linear-gradient(140deg,#eff6ff_0%,#dbeafe_45%,#f8fafc_100%)] p-6 sm:p-10">
        <div className="relative z-10 mx-auto max-w-6xl space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Find your roadmap</h2>
            <p className="max-w-3xl text-base leading-7 text-slate-700">
              Search by role or skill, or filter by your current job.
            </p>
          </div>

          <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-sm backdrop-blur md:grid-cols-[2fr_1fr_1fr]">
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-widest text-slate-500">
                Search roadmap
              </span>
              <input
                suppressHydrationWarning
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by role, skills, tools, or overview"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none ring-blue-300 transition focus:ring"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-widest text-slate-500">
                Role filter
              </span>
              <select
                suppressHydrationWarning
                value={roleFilter}
                onChange={(event) => setRoleFilter(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none ring-blue-300 transition focus:ring"
              >
                <option>All Roles</option>
                {roadmaps.map((roadmap) => (
                  <option key={roadmap.id} value={roadmap.futureRole}>
                    {roadmap.futureRole}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <span className="mb-2 block text-xs font-semibold uppercase tracking-widest text-slate-500">
                Career categories
              </span>
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <button
                    suppressHydrationWarning
                    key={category}
                    type="button"
                    onClick={() => setCategoryFilter(category)}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                      categoryFilter === category
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Role tabs</p>
            <div className="flex flex-wrap gap-2">
              {filteredRoadmaps.map((roadmap) => (
                <button
                  suppressHydrationWarning
                  key={`tab-${roadmap.id}`}
                  type="button"
                  onClick={() => {
                    setExpandedRoleId(roadmap.id);
                    scrollToSection("roadmaps");
                  }}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                    expandedRoleId === roadmap.id
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                  aria-label={`Open ${roadmap.futureRole} roadmap`}
                >
                  {roadmap.futureRole}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              suppressHydrationWarning
              type="button"
              onClick={() => scrollToSection("roadmaps")}
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Explore Roadmaps
            </button>
            <Link
              href="/blog"
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              View Blogs
            </Link>
            <Link
              href="/contact"
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Contact Us
            </Link>
          </div>

          <nav className="flex flex-wrap gap-2" aria-label="Smooth navigation">
            <button
              suppressHydrationWarning
              type="button"
              onClick={() => scrollToSection("roadmaps")}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Roadmaps
            </button>
            <button
              suppressHydrationWarning
              type="button"
              onClick={() => scrollToSection("seo-content")}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Career Guidance
            </button>
            <button
              suppressHydrationWarning
              type="button"
              onClick={() => scrollToSection("faq")}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              FAQ
            </button>
          </nav>
        </div>
      </section>

      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-900">
        <p>{disclaimer}</p>
      </section>

      <section
        id="roadmaps"
        className="scroll-mt-24 space-y-6 rounded-3xl border border-slate-200 bg-white p-4 backdrop-blur-sm sm:p-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">AI Career Roadmaps</h2>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-900">
              Explore role-specific pathways with educational milestones, suggested tools, practice projects, and resource placeholders.
            </p>
          </div>
          <p className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-900">
            {filteredRoadmaps.length} role roadmap{filteredRoadmaps.length === 1 ? "" : "s"} matched
          </p>
        </div>

        {filteredRoadmaps.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-900">
            No roadmaps matched your search and filters. Adjust role, category, or search terms.
          </div>
        ) : null}

        <div className="space-y-5">
          {filteredRoadmaps.map((roadmap) => {
            const selectedTab = activeResourceTab[roadmap.id] ?? "Udemy";
            const selectedResources = roadmap.resources[providerToKey[selectedTab]];

            return (
              <article key={roadmap.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <button
                  suppressHydrationWarning
                  type="button"
                  onClick={() =>
                    setExpandedRoleId((current) => (current === roadmap.id ? null : roadmap.id))
                  }
                  className="flex w-full items-center justify-between gap-3 bg-gradient-to-r from-slate-50 via-white to-blue-50 px-5 py-4 text-left"
                >
                  {/* Buttons may only contain phrasing content, so these are spans. */}
                  <span className="block">
                    <span className="block text-xs font-semibold uppercase tracking-wide text-slate-700">
                      {roadmap.currentRole} to {roadmap.futureRole}
                    </span>
                    <span className="mt-1 block text-xl font-bold text-slate-900">{roadmap.futureRole}</span>
                    <span className="mt-2 inline-flex rounded-full border border-emerald-200 bg-white px-2 py-0.5 text-xs font-semibold text-emerald-700">
                      🚀 Future Ready 2026
                    </span>
                  </span>
                  <span className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-900">
                    {expandedRoleId === roadmap.id ? "Collapse" : "Expand"}
                  </span>
                </button>

                {expandedRoleId === roadmap.id ? (
                  <div className="space-y-6 p-5 sm:p-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">Current Role</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{roadmap.currentRole}</p>
                      </div>
                      <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">Future Role</p>
                        <p className="mt-2 text-sm font-semibold text-slate-900">{roadmap.futureRole}</p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                      <h3 className="text-base font-semibold text-slate-900">Career Overview</h3>
                      <p className="mt-2 text-sm leading-7 text-slate-900">{roadmap.careerOverview}</p>
                      {roadmap.id === "ai-engineer" ? (
                        <div className="mt-4 rounded-2xl border border-blue-100 bg-white p-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                            Recommended next step
                          </p>
                          <p className="mt-2 text-sm leading-7 text-slate-900">
                            If you are starting the AI Engineer path, begin with AI Agents to understand tool use, step-by-step reasoning, and practical workflow design.
                          </p>
                          <Link
                            href="/skills/ai-agents"
                            className="mt-3 inline-flex rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                          >
                            Explore AI Agents
                          </Link>
                        </div>
                      ) : null}
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">
                      <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <h3 className="text-base font-semibold text-slate-900">Skills Needed</h3>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {roadmap.skillsNeeded.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full border border-blue-200 bg-white px-3 py-1 text-xs font-medium text-blue-800"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <h3 className="text-base font-semibold text-slate-900">Estimated Duration</h3>
                        <p className="mt-2 text-sm leading-7 text-slate-900">{roadmap.learningTimeline}</p>
                        <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-indigo-600">8-14 Weeks per role</p>
                        <div className="mt-4 space-y-3">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">Progress Tracker</p>
                          {roadmap.skillLevels.map((level) => (
                            <div key={level.label}>
                              <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-900">
                                <span className="rounded-full border border-slate-300 bg-white px-2 py-0.5">
                                  {level.label}
                                </span>
                                <span>{level.estimatedDuration}</span>
                              </div>
                              <div className="h-2 rounded-full bg-slate-100">
                                <div
                                  className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600"
                                  style={{ width: `${level.percentage}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">
                      <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <h3 className="text-base font-semibold text-slate-900">Tools Used</h3>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {roadmap.toolsUsed.map((tool) => (
                            <span
                              key={tool}
                              className="rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-medium text-emerald-800"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <h3 className="text-base font-semibold text-slate-900">Recommended Certifications</h3>
                        <div className="mt-3 space-y-3">
                          {roadmap.recommendedCertifications.map((certification) => (
                            <div key={certification.name} className="rounded-xl border border-slate-200 bg-white p-3">
                              <p className="text-sm font-semibold text-slate-800">{certification.name}</p>
                              <p className="mt-1 text-sm leading-6 text-slate-900">{certification.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                      <h3 className="text-base font-semibold text-slate-900">Roadmap Table</h3>
                      <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Roadmap table (scrolls sideways)">
                        <table className="min-w-[980px] border-collapse text-left text-sm">
                          <thead>
                            <tr className="bg-slate-100 text-slate-900">
                              <th className="border border-slate-200 px-3 py-2.5 font-semibold">Step</th>
                              <th className="border border-slate-200 px-3 py-2.5 font-semibold">Phase / Week</th>
                              <th className="border border-slate-200 px-3 py-2.5 font-semibold">Skill Area</th>
                              <th className="border border-slate-200 px-3 py-2.5 font-semibold">What You Learn</th>
                              <th className="border border-slate-200 px-3 py-2.5 font-semibold">Why It Matters</th>
                              <th className="border border-slate-200 px-3 py-2.5 font-semibold">Recommended Resource</th>
                            </tr>
                          </thead>
                          <tbody>
                            {roadmap.roadmapSteps.map((step) => (
                              <tr key={`${roadmap.id}-${step.step}`} className="odd:bg-white even:bg-slate-50/70">
                                <td className="border border-slate-200 px-3 py-2.5 font-semibold leading-6 text-slate-800">{step.step}</td>
                                <td className="border border-slate-200 px-3 py-2.5 leading-6 text-slate-900">{step.phase}</td>
                                <td className="border border-slate-200 px-3 py-2.5 leading-6 text-slate-900">{step.skillArea}</td>
                                <td className="border border-slate-200 px-3 py-2.5 leading-6 text-slate-900">{step.whatYouLearn}</td>
                                <td className="border border-slate-200 px-3 py-2.5 leading-6 text-slate-900">{step.whyItMatters}</td>
                                <td className="border border-slate-200 px-3 py-2.5 leading-6 text-slate-900">{step.recommendedResource}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                      <h3 className="text-base font-semibold text-slate-900">Recommended Learning Resources</h3>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {RESOURCE_TABS.map((tab) => (
                          <button
                            suppressHydrationWarning
                            key={`${roadmap.id}-${tab}`}
                            type="button"
                            onClick={() =>
                              setActiveResourceTab((current) => ({
                                ...current,
                                [roadmap.id]: tab,
                              }))
                            }
                            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                              selectedTab === tab
                                ? "border-blue-600 bg-blue-600 text-white"
                                : "border-slate-300 bg-white text-slate-900 hover:bg-white"
                            }`}
                          >
                            {tab}
                          </button>
                        ))}
                      </div>

                      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {selectedResources.map((resource) => (
                          <a
                            key={`${roadmap.id}-${selectedTab}-${resource.title}`}
                            href={resource.url}
                            target="_blank"
                            rel="nofollow sponsored noopener noreferrer"
                            className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-blue-300 hover:bg-white"
                          >
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                              {resource.provider}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-slate-900">{resource.title}</p>
                            <p className="mt-2 inline-flex rounded-full border border-slate-300 bg-white px-2 py-0.5 text-xs font-semibold text-slate-900">
                              {resource.level}
                            </p>
                            <span className="mt-3 inline-flex rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white">
                              Start Learning
                            </span>
                          </a>
                        ))}
                      </div>

                      <div className="mt-5 overflow-x-auto">
                        <table className="min-w-[760px] border-collapse text-left text-sm">
                          <thead>
                            <tr className="bg-slate-100 text-slate-900">
                              <th className="border border-slate-200 px-3 py-2.5 font-semibold">#</th>
                              <th className="border border-slate-200 px-3 py-2.5 font-semibold">Course</th>
                              <th className="border border-slate-200 px-3 py-2.5 font-semibold">Level</th>
                              <th className="border border-slate-200 px-3 py-2.5 font-semibold">Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedResources.map((resource, resourceIndex) => (
                              <tr key={`${roadmap.id}-${selectedTab}-table-${resource.title}`} className="odd:bg-white even:bg-slate-50/70">
                                <td className="border border-slate-200 px-3 py-2.5 font-semibold leading-6 text-slate-900">{resourceIndex + 1}</td>
                                <td className="border border-slate-200 px-3 py-2.5 leading-6 text-slate-900">{resource.title}</td>
                                <td className="border border-slate-200 px-3 py-2.5 leading-6 text-slate-900">{resource.level}</td>
                                <td className="border border-slate-200 px-3 py-2.5">
                                  <a
                                    href={resource.url}
                                    target="_blank"
                                    rel="nofollow sponsored noopener noreferrer"
                                    className="inline-flex rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                                  >
                                    Start Learning
                                  </a>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                      <h3 className="text-base font-semibold text-slate-900">Final Capstone Project</h3>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {roadmap.practiceProjects.map((project) => (
                          <div
                            key={`${roadmap.id}-${project}`}
                            className="rounded-xl border border-indigo-200 bg-white px-3 py-2 text-sm font-medium text-indigo-900"
                          >
                            {project}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-cyan-50 p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Become AI Driven</h2>
            <p className="mt-2 text-sm leading-7 text-slate-900">
              Pick your role, start with beginner milestones, and move to capstone delivery with a portfolio-ready roadmap.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Become AI Driven
          </Link>
        </div>
      </section>

      <section id="seo-content" className="scroll-mt-24 space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">AI career guidance</h2>
          <p className="mt-2 text-sm leading-7 text-slate-900">
            Use this educational guidance to understand role transitions and choose a roadmap that matches your current baseline.
          </p>
        </div>

        {seoSections.map((section) => (
          <details key={section.id} className="rounded-2xl border border-slate-200 bg-white p-5">
            <summary className="cursor-pointer text-lg font-semibold text-slate-900">{section.title}</summary>
            <div className="mt-3 space-y-4 text-sm leading-8 text-slate-900">
              {section.paragraphs.map((paragraph) => (
                <p key={`${section.id}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
              ))}
            </div>
          </details>
        ))}
      </section>

      <section className="rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6 shadow-sm sm:p-8">
        <h2 className="text-2xl font-bold text-slate-900">Related guides</h2>
        <p className="mt-2 text-sm leading-7 text-slate-900">
          Explore more educational resources and guidance pages.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/blog" className="site-btn-secondary px-4 py-2 text-sm">
            Blog
          </Link>
          <Link href="/contact" className="site-btn-secondary px-4 py-2 text-sm">
            Contact
          </Link>
          <Link href="/practice-tests" className="site-btn-secondary px-4 py-2 text-sm">
            Practice Tests
          </Link>
          <Link href="/global-careers" className="site-btn-secondary px-4 py-2 text-sm">
            Career Guidance
          </Link>
        </div>
      </section>

      <section id="faq" className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-2xl font-bold text-slate-900">Frequently Asked Questions</h2>
        <div className="mt-5 space-y-3">
          {faqItems.map((item) => (
            <details key={item.question} className="rounded-2xl border border-slate-200 bg-white p-4">
              <summary className="cursor-pointer text-base font-semibold text-slate-900">{item.question}</summary>
              <p className="mt-2 text-sm leading-7 text-slate-900">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
