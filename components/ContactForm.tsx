"use client";

// Contact form posted to Formspree. Without JavaScript it is a normal form post; with it, the
// message is sent in the background with inline validation, a sending state and a clear result.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const FORM_ENDPOINT = "https://formspree.io/f/xwvrrzwj";
const CONTACT_EMAIL = "nishaglobaleducation@gmail.com";
const MESSAGE_MIN = 20;
const MESSAGE_MAX = 3000;

const TOPICS: { group: string; hint: string; options: string[] }[] = [
  {
    group: "Learning on this site",
    hint: "Tell us which test, lesson or page it is about, and what you need.",
    options: ["IELTS or TOEFL practice tests", "AI Skills course", "AI interview preparation", "Aviation tests and careers"],
  },
  {
    group: "Study abroad and careers",
    hint: "Include your current qualification, the country and course you are interested in, and your planned start date.",
    options: ["Study abroad (general)", "Study in the USA", "Study in Canada", "Study in the UK", "Study in Australia", "Study in Europe", "Scholarships", "Visa and admission questions", "Career guidance", "Remote work and global skills"],
  },
  {
    group: "Business",
    hint: "Tell us about your organisation and what you would like to do together.",
    options: ["Advertising or sponsored listing", "Partnership or collaboration", "Media or press"],
  },
  {
    group: "Help and feedback",
    hint: "Which page, device and browser were you using, and what happened? Steps to repeat the problem help a lot.",
    options: ["Technical problem or bug", "Feedback or suggestion", "Something else"],
  },
];

const ROLES = ["Student", "Parent", "Teacher or counsellor", "Working professional", "School, college or institution", "Brand or advertiser", "Other"];

type Field = "name" | "email" | "subject" | "message";
type Errors = Partial<Record<Field, string>>;

const inputClass =
  "w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 sm:text-sm";

function validate(data: FormData): Errors {
  const errors: Errors = {};
  const name = String(data.get("name") ?? "").trim();
  const email = String(data.get("email") ?? "").trim();
  const message = String(data.get("message") ?? "").trim();
  if (!name) errors.name = "Please enter your name.";
  if (!email) errors.email = "Please enter your email address so we can reply.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Please check your email address, for example name@example.com.";
  if (!data.get("subject")) errors.subject = "Please choose a topic.";
  if (!message) errors.message = "Please write your message.";
  else if (message.length < MESSAGE_MIN) errors.message = `Please add a little more detail (at least ${MESSAGE_MIN} characters).`;
  return errors;
}

export default function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [subject, setSubject] = useState("");
  const [messageLength, setMessageLength] = useState(0);
  const [sentTo, setSentTo] = useState({ name: "", email: "" });

  const hint = TOPICS.find((t) => t.options.includes(subject))?.hint ?? "Share your goal and any details that help us give a useful answer.";

  function fieldProps(field: Field) {
    return {
      "aria-invalid": errors[field] ? true : undefined,
      "aria-describedby": [errors[field] ? `${field}-error` : "", field === "message" ? "message-hint message-count" : ""].filter(Boolean).join(" ") || undefined,
      className: `${inputClass} ${errors[field] ? "border-red-500" : "border-slate-300"}`,
      // Once a field has shown an error, re-check it when the user leaves it so the error clears promptly.
      onBlur: () => {
        if (!errors[field] || !formRef.current) return;
        const next = validate(new FormData(formRef.current));
        setErrors((prev) => ({ ...prev, [field]: next[field] }));
      },
    };
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const found = validate(data);
    setErrors(found);
    const first = (Object.keys(found) as Field[])[0];
    if (first) {
      form.querySelector<HTMLElement>(`#${first}`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch(FORM_ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(String(response.status));
      setSentTo({ name: String(data.get("name")).trim().split(/\s+/)[0], email: String(data.get("email")).trim() });
      setStatus("sent");
      form.reset();
      setSubject("");
      setMessageLength(0);
    } catch {
      setStatus("failed");
    }
  }

  // Move focus to the result once it has rendered, so screen readers and keyboard users land on it.
  useEffect(() => {
    if (status === "sent" || status === "failed") resultRef.current?.focus();
  }, [status]);

  if (status === "sent") {
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 outline-none">
        <p className="text-lg font-semibold text-emerald-900">✅ Thanks{sentTo.name ? `, ${sentTo.name}` : ""}! Your message has been sent.</p>
        <p className="mt-2 text-sm leading-7 text-slate-700">
          We will reply to <strong className="text-slate-900">{sentTo.email}</strong> within 3 working days. If you don&apos;t see our reply, please check your spam or promotions folder.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => setStatus("idle")} className="site-btn-secondary">
            Send another message
          </button>
          <Link href="/practice-tests" className="site-btn-primary px-4 py-2.5">
            Continue practising
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} action={FORM_ENDPOINT} method="POST" noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
      <p className="text-sm text-slate-600">
        Fields marked <span className="font-semibold text-red-700">*</span> are required.
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-900">
            Your name <span className="text-red-700" aria-hidden="true">*</span>
          </label>
          <input id="name" name="name" type="text" autoComplete="name" required maxLength={100} {...fieldProps("name")} />
          {errors.name && <p id="name-error" className="mt-1.5 text-sm text-red-700">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-900">
            Email address <span className="text-red-700" aria-hidden="true">*</span>
          </label>
          <input id="email" name="email" type="email" inputMode="email" autoComplete="email" required maxLength={150} placeholder="name@example.com" {...fieldProps("email")} />
          {errors.email && <p id="email-error" className="mt-1.5 text-sm text-red-700">{errors.email}</p>}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="userType" className="mb-2 block text-sm font-medium text-slate-900">
            I am a <span className="font-normal text-slate-600">(optional)</span>
          </label>
          <select id="userType" name="userType" defaultValue="" className={`${inputClass} border-slate-300`}>
            <option value="">Choose one</option>
            {ROLES.map((role) => (
              <option key={role}>{role}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="country" className="mb-2 block text-sm font-medium text-slate-900">
            Country you live in <span className="font-normal text-slate-600">(optional)</span>
          </label>
          <input id="country" name="country" type="text" autoComplete="country-name" maxLength={80} className={`${inputClass} border-slate-300`} />
        </div>
      </div>

      <div>
        <label htmlFor="subject" className="mb-2 block text-sm font-medium text-slate-900">
          What is it about? <span className="text-red-700" aria-hidden="true">*</span>
        </label>
        <select id="subject" name="subject" required value={subject} onChange={(e) => setSubject(e.target.value)} {...fieldProps("subject")}>
          <option value="">Choose a topic</option>
          {TOPICS.map((topic) => (
            <optgroup key={topic.group} label={topic.group}>
              {topic.options.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </optgroup>
          ))}
        </select>
        {errors.subject && <p id="subject-error" className="mt-1.5 text-sm text-red-700">{errors.subject}</p>}
      </div>

      <div>
        <label htmlFor="message" className="mb-2 block text-sm font-medium text-slate-900">
          Your message <span className="text-red-700" aria-hidden="true">*</span>
        </label>
        <p id="message-hint" className="mb-2 text-sm text-slate-600">{hint}</p>
        <textarea
          id="message"
          name="message"
          rows={6}
          required
          minLength={MESSAGE_MIN}
          maxLength={MESSAGE_MAX}
          onChange={(e) => setMessageLength(e.target.value.length)}
          {...fieldProps("message")}
        />
        <div className="mt-1.5 flex items-start justify-between gap-3">
          {errors.message ? <p id="message-error" className="text-sm text-red-700">{errors.message}</p> : <span />}
          <p id="message-count" className="shrink-0 text-xs text-slate-600" aria-live="polite">
            {messageLength} / {MESSAGE_MAX}
          </p>
        </div>
      </div>

      {/* Spam trap: hidden from people, filled in by bots. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="_gotcha">Leave this empty</label>
        <input id="_gotcha" name="_gotcha" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="_subject" value="New Contact Form Submission - Nishaglobal Education" />

      {status === "failed" && (
        <div ref={resultRef} tabIndex={-1} role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-900 outline-none">
          <strong>Sorry, your message could not be sent.</strong> Please check your connection and try again. Your text is still here. You can also email us at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold underline">
            {CONTACT_EMAIL}
          </a>
          .
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <button type="submit" disabled={status === "sending"} className="site-btn-primary min-h-12 w-full shrink-0 whitespace-nowrap px-6 text-base disabled:cursor-wait disabled:opacity-70 sm:w-auto">
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        <p className="text-xs leading-5 text-slate-600">
          We use your details only to reply to you. Messages are delivered by Formspree. See our{" "}
          <Link href="/privacy-policy" className="text-blue-700 underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
