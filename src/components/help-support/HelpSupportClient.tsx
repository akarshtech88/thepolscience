"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  ChevronDown,
  HelpCircle,
  LifeBuoy,
  Loader2,
  Mail,
  MessageSquare,
  PenLine,
  Search,
  Send,
} from "lucide-react";
import {
  Paragraph,
  SectionEyebrow,
  SectionHeading,
} from "@/components/ui/Typography";
import type { HelpSupportContent } from "@/lib/help/helpData";
import type { StudentSupportTicket } from "@/app/(frontend)/help-support/page";

interface HelpSupportClientProps {
  content: HelpSupportContent;
  userEmail?: string | null;
  userTickets?: StudentSupportTicket[];
}

export function HelpSupportClient({
  content,
  userEmail,
  userTickets = [],
}: HelpSupportClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [activeTopicKey, setActiveTopicKey] = useState<string>(
    content.topics[0]?.key ?? "getting-started",
  );
  const [openFaqIds, setOpenFaqIds] = useState<Record<string, boolean>>({});

  // Support message form state
  const [queryTopic, setQueryTopic] = useState(
    content.queryTopics[0] ?? "AI PolScience evaluation",
  );
  const [email, setEmail] = useState(userEmail ?? "");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const normalizedQuery = search.trim().toLowerCase();

  const visibleTopics = useMemo(() => {
    if (!normalizedQuery) return content.topics;
    return content.topics
      .map((t) => ({
        ...t,
        faqs: t.faqs.filter(
          (f) =>
            f.q.toLowerCase().includes(normalizedQuery) ||
            f.a.toLowerCase().includes(normalizedQuery) ||
            t.label.toLowerCase().includes(normalizedQuery),
        ),
      }))
      .filter((t) => t.faqs.length > 0);
  }, [content.topics, normalizedQuery]);

  const handleStepClick = (
    e: React.MouseEvent,
    requiresAuthModal?: boolean,
    href?: string,
  ) => {
    if (!requiresAuthModal || userEmail) return;
    e.preventDefault();
    window.dispatchEvent(
      new CustomEvent("polscience:open-auth", {
        detail: { next: href || "/resources" },
      }),
    );
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!email.trim() || !email.includes("@")) {
      setFormError("Please enter a valid email address.");
      return;
    }
    if (message.trim().length < 10) {
      setFormError("Please write at least 10 characters describing your query.");
      return;
    }

    try {
      setSending(true);
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          topic: queryTopic,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data?.error || "Could not send message.");
        return;
      }
      setMessage("");
      setFormSuccess(
        `Message received (Ticket #${data.ticketId}). We will reply to ${email.trim()}.`,
      );
      router.refresh();
    } catch {
      setFormError("Unable to reach server. Please email us directly.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 text-ink">
      {/* Editorial Hero Header + Search */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div
          data-gsap="blur-reveal"
          className="rounded-[32px] border border-white/85 bg-white/75 p-6 shadow-[0_24px_60px_rgba(15,23,42,0.07)] backdrop-blur-2xl sm:p-10"
        >
          <div className="max-w-2xl">
            <SectionEyebrow tone="teal">
              PolScience · Student Desk
            </SectionEyebrow>
            <SectionHeading as="h1" size="xl" className="mt-2">
              {content.title}
            </SectionHeading>
            <Paragraph size="md" className="mt-3">
              {content.subtitle}
            </Paragraph>
          </div>

          <div className="mt-6 max-w-xl">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-2xs focus-within:border-brand">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={content.searchPlaceholder}
                className="w-full bg-transparent text-sm text-ink placeholder:text-slate-400 focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="cursor-pointer font-mono text-[10px] font-semibold text-slate-400 uppercase hover:text-brand"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                Common:
              </span>
              {content.commonSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setSearch(term)}
                  className="cursor-pointer rounded-full border border-slate-200/90 bg-white/80 px-3 py-1 text-[11px] font-medium text-brand transition-colors hover:border-brand/40 hover:bg-brand-soft"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          {/* 4-Step First Session Guide */}
          <div className="mt-8 border-t border-slate-200/75 pt-7">
            <SectionHeading as="h2" size="sm">
              {content.firstSessionTitle}
            </SectionHeading>
            <Paragraph size="xs" className="mt-1">
              {content.firstSessionSubtitle}
            </Paragraph>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {content.firstSessionSteps.map((step) => (
                <div
                  key={step.step}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/85 p-4"
                >
                  <div>
                    <span className="font-mono text-xs font-bold text-brand">
                      {step.step}
                    </span>
                    <h3 className="mt-1.5 font-heading text-base font-semibold text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {step.description}
                    </p>
                  </div>
                  <Link
                    href={step.href}
                    onClick={(e) =>
                      handleStepClick(e, step.requiresAuthModal, step.href)
                    }
                    className="mt-4 inline-flex items-center text-xs font-semibold text-brand hover:underline"
                  >
                    {step.actionLabel} →
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Topic Sidebar + FAQ Accordions */}
      <section
        data-gsap="reveal"
        className="mx-auto mt-10 max-w-6xl px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Sticky Topic Nav */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-[24px] border border-white/85 bg-white/75 p-4 shadow-xs backdrop-blur-2xl">
              <p className="px-3 pb-2 font-mono text-[10px] font-bold tracking-[0.14em] text-slate-400 uppercase">
                Browse by topic
              </p>
              <nav className="space-y-1">
                {content.topics.map((topic) => {
                  const isActive = activeTopicKey === topic.key && !normalizedQuery;
                  return (
                    <a
                      key={topic.key}
                      href={`#topic-${topic.key}`}
                      onClick={() => {
                        setSearch("");
                        setActiveTopicKey(topic.key);
                      }}
                      className={[
                        "flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors",
                        isActive
                          ? "bg-brand-soft text-brand"
                          : "text-slate-600 hover:bg-white hover:text-brand",
                      ].join(" ")}
                    >
                      <span>{topic.label}</span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {topic.faqs.length}
                      </span>
                    </a>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Right FAQ Sections */}
          <div className="space-y-8 lg:col-span-8">
            {visibleTopics.length === 0 ? (
              <div className="rounded-[24px] border border-white/85 bg-white/75 p-8 text-center backdrop-blur-2xl">
                <HelpCircle className="mx-auto h-7 w-7 text-slate-400" />
                <p className="mt-2 text-sm font-semibold text-ink">
                  No matching help articles found for &ldquo;{search}&rdquo;.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Try another keyword or send us a message below.
                </p>
              </div>
            ) : (
              visibleTopics.map((topic) => (
                <div
                  key={topic.key}
                  id={`topic-${topic.key}`}
                  className="scroll-mt-24 space-y-3"
                >
                  <SectionHeading as="h2" size="md">
                    {topic.label}
                  </SectionHeading>

                  <div className="space-y-2.5">
                    {topic.faqs.map((faq) => {
                      const isOpen =
                        Boolean(openFaqIds[faq.id]) || Boolean(normalizedQuery);
                      return (
                        <div
                          key={faq.id}
                          className="overflow-hidden rounded-2xl border border-white/85 bg-white/80 shadow-2xs backdrop-blur-xl"
                        >
                          <button
                            type="button"
                            onClick={() => toggleFaq(faq.id)}
                            aria-expanded={isOpen}
                            className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                          >
                            <span className="text-sm font-semibold text-ink">
                              {faq.q}
                            </span>
                            <ChevronDown
                              className={[
                                "h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200",
                                isOpen ? "rotate-180 text-brand" : "",
                              ].join(" ")}
                            />
                          </button>
                          {isOpen && (
                            <div className="border-t border-slate-100 px-5 py-3.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                              {faq.a}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Still Need Help? Contact Cards + Real Ticket Form */}
      <section
        data-gsap="reveal"
        className="mx-auto mt-14 max-w-6xl px-4 sm:px-6 lg:px-8"
      >
        <SectionHeading as="h2" size="lg">
          Still need help?
        </SectionHeading>
        <Paragraph size="sm" className="mt-1.5 max-w-xl">
          Write from the email you sign in with and tell us what you were doing
          when the issue happened so we can help quickly.
        </Paragraph>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-[24px] border border-white/85 bg-white/80 p-5 backdrop-blur-2xl">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <LifeBuoy className="h-4 w-4" />
            </span>
            <h3 className="mt-3 text-sm font-semibold text-ink">
              Student queries
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Answer Evaluation, Study Desk PDFs, Current Tracker, and account access.
            </p>
            <a
              href={`mailto:${content.contactEmail}?subject=PolScience%20Student%20Query`}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>{content.contactEmail}</span>
            </a>
          </div>

          <div className="rounded-[24px] border border-white/85 bg-white/80 p-5 backdrop-blur-2xl">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <PenLine className="h-4 w-4" />
            </span>
            <h3 className="mt-3 text-sm font-semibold text-ink">
              Mains Answer Evaluation
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Evaluated on Shashank Tyagi Sir&apos;s Mains framework, with mentor
              review available on any scorecard.
            </p>
            <Link
              href="/answer-evaluation"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Open Answer Evaluation →</span>
            </Link>
          </div>

          <div className="rounded-[24px] border border-white/85 bg-white/80 p-5 backdrop-blur-2xl">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <MessageSquare className="h-4 w-4" />
            </span>
            <h3 className="mt-3 text-sm font-semibold text-ink">
              General &amp; Course Desk
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Batch timings, institutional enquiries, or syllabus feedback.
            </p>
            <a
              href={`mailto:${content.contactEmail}?subject=PolScience%20General%20Enquiry`}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>{content.contactEmail}</span>
            </a>
          </div>
        </div>

        {/* Real Send Us a Message Form */}
        <form
          onSubmit={handleSendMessage}
          className="mt-6 rounded-[28px] border border-white/85 bg-white/80 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.06)] backdrop-blur-2xl sm:p-8"
        >
          <SectionHeading as="h3" size="sm">
            Send us a message
          </SectionHeading>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                What is it about?
              </label>
              <select
                value={queryTopic}
                onChange={(e) => setQueryTopic(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:border-brand focus:outline-none"
              >
                {content.queryTopics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                Your sign-in email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                readOnly={Boolean(userEmail)}
                placeholder="you@gmail.com"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink read-only:bg-slate-50 focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block font-mono text-[10px] font-bold tracking-wider text-slate-500 uppercase">
              Your message
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="What happened, and what were you trying to do?"
              className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-ink placeholder:text-slate-400 focus:border-brand focus:outline-none"
            />
          </div>

          {formError && (
            <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {formError}
            </p>
          )}
          {formSuccess && (
            <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
              {formSuccess}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={sending}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-60"
            >
              {sending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>{sending ? "Sending..." : "Send message"}</span>
            </button>
            <span className="text-xs text-slate-500">
              We usually reply within 24 hours on working days.
            </span>
          </div>
        </form>

        {/* Student's Own Support Tickets */}
        {userEmail && (
          <div className="mt-6 rounded-[28px] border border-white/85 bg-white/80 p-6 shadow-[0_18px_45px_rgba(15,23,42,0.06)] backdrop-blur-2xl sm:p-8">
            <SectionHeading as="h3" size="sm">
              Your Support Tickets
            </SectionHeading>
            <Paragraph size="xs" className="mt-1">
              Track the status of queries submitted from {userEmail}.
            </Paragraph>

            {userTickets.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-white/60 p-4 text-xs text-slate-500">
                You haven&apos;t submitted any support tickets yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {userTickets.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-2xl border border-slate-200/80 bg-white p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-brand">
                          #{t.id}
                        </span>
                        <span className="text-xs font-semibold text-ink">
                          {t.topic}
                        </span>
                      </div>
                      <span
                        className={[
                          "rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase",
                          t.status === "resolved"
                            ? "bg-emerald-50 text-emerald-700"
                            : t.status === "in_progress"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-brand-soft text-brand",
                        ].join(" ")}
                      >
                        {t.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {t.message}
                    </p>
                    {t.createdAt && (
                      <p className="mt-2 font-mono text-[10px] text-slate-400">
                        Submitted{" "}
                        {new Date(t.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
