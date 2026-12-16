
import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  id: string;
  eyebrow?: string;
  title: string;
  description?: string;
  count?: number;
  actionLabel?: string;
  actionHref?: string;
  children: ReactNode;
  className?: string;
};

export default function DashboardSection({
  id,
  eyebrow,
  title,
  description,
  count,
  actionLabel,
  actionHref,
  children,
  className = "",
}: Props) {

  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={`scroll-mt-24 space-y-6 ${className}`}
    >

      {/* En-tête de section */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

        <div className="min-w-0 flex-1">

          {/* Surtitre facultatif */}

          {eyebrow && (
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#527D68]">
              {eyebrow}
            </p>
          )}

          {/* Titre et compteur */}

          <div className="flex flex-wrap items-center gap-3">

            <h2
              id={headingId}
              className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
            >
              {title}
            </h2>

            {typeof count === "number" && (
              <span className="inline-flex min-w-7 items-center justify-center rounded-full border border-[#D5E5DB] bg-[#EAF2ED] px-2.5 py-1 text-xs font-semibold tabular-nums text-[#527D68]">
                {count}
              </span>
            )}

          </div>

          {/* Description facultative */}

          {description && (
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500 sm:text-base">
              {description}
            </p>
          )}

        </div>

        {/* Action facultative */}

        {actionLabel && actionHref && (
          <Link
            href={actionHref}
            className="group inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-[#527D68] shadow-sm transition hover:border-[#719F8B]/50 hover:bg-[#F0F6F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#527D68] sm:self-auto"
          >
            {actionLabel}

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>

          </Link>
        )}

      </div>

      {/* Séparateur graphique */}

      <div
        aria-hidden="true"
        className="h-px bg-gradient-to-r from-[#719F8B]/40 via-slate-200 to-transparent"
      />

      {/* Contenu de la section */}

      <div>
        {children}
      </div>

    </section>
  );
}
