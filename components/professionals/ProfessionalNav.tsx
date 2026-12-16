
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = {
  fullName?: string | null;
  email: string;
  role: string;
};

const roleLabels: Record<string, string> = {
  admin: "Administrateur",
  manager: "Gestionnaire",
  reader: "Lecteur",
  professional: "Professionnel de santé",
};

function getInitials(fullName?: string | null, email?: string) {
  const name = fullName?.trim();

  if (name) {
    const parts = name.split(/\s+/);

    if (parts.length >= 2) {
      return (
        parts[0][0] +
        parts[parts.length - 1][0]
      ).toUpperCase();
    }

    return name.slice(0, 2).toUpperCase();
  }

  return (email || "?").slice(0, 2).toUpperCase();
}

function NavIcon({ name }: { name: string }) {
  const common = {
    className: "h-4 w-4 shrink-0",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (name) {
    case "dashboard":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="8" height="8" rx="2" />
          <rect x="13" y="3" width="8" height="5" rx="2" />
          <rect x="13" y="10" width="8" height="11" rx="2" />
          <rect x="3" y="13" width="8" height="8" rx="2" />
        </svg>
      );

    case "contribution":
      return (
        <svg {...common}>
          <rect x="5" y="4" width="14" height="17" rx="3" />
          <rect x="9" y="2" width="6" height="4" rx="1" />
          <path d="M9 11h6M9 15h6" />
        </svg>
      );

    case "results":
      return (
        <svg {...common}>
          <path d="M3 3v18h18" />
          <path d="m7 14 4-4 4 3 6-7" />
        </svg>
      );

    case "home":
      return (
        <svg {...common}>
          <path d="m3 10 9-7 9 7" />
          <path d="M5 9v12h14V9M9 21v-7h6v7" />
        </svg>
      );

    default:
      return null;
  }
}

export default function ProfessionalNav({
  fullName,
  email,
  role,
}: Props) {
  const pathname = usePathname();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const canReadResults = [
    "admin",
    "manager",
    "reader",
  ].includes(role);

  const links = [
    {
      label: "Tableau de bord",
      href: "/espace-pro",
      icon: "dashboard",
    },
    {
      label: "Ma contribution",
      href: "/contribution",
      icon: "contribution",
    },
    ...(canReadResults
      ? [
          {
            label: "Résultats",
            href: "/contribution/resultats",
            icon: "results",
          },
        ]
      : []),
    {
      label: "Site public",
      href: "/",
      icon: "home",
    },
  ];

  async function handleLogout() {
    if (isLoading) return;

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/users/logout", {
        method: "POST",
        credentials: "same-origin",
      });

      if (!response.ok) {
        throw new Error("La déconnexion a échoué.");
      }

      window.location.replace("/connexion");
    } catch {
      setError(
        "Impossible de vous déconnecter. Veuillez réessayer."
      );
      setIsLoading(false);
    }
  }

  const initials = getInitials(fullName, email);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-xl">

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">

        {/* Identité et compte */}

        <div className="flex min-h-[76px] items-center justify-between gap-4">

          <Link
            href="/espace-pro"
            className="flex min-w-0 items-center gap-3"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#719F8B] to-[#6A95BC] text-sm font-semibold text-white shadow-sm">
              {initials}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">
                {fullName || email}
              </p>

              <p className="mt-0.5 truncate text-xs text-slate-500">
                {roleLabels[role] || role}
              </p>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-2">

            <span className="hidden items-center gap-2 rounded-full bg-[#EAF2ED] px-3 py-1.5 text-xs font-medium text-[#527D68] sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#719F8B]" />
              Espace professionnel
            </span>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 sm:px-4 sm:text-sm"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M10 17l5-5-5-5M15 12H3" />
                <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
              </svg>

              <span className="hidden sm:inline">
                {isLoading ? "Déconnexion..." : "Déconnexion"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-label="Afficher le menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 sm:hidden"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
              >
                {mobileOpen ? (
                  <path d="m6 6 12 12M18 6 6 18" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>

          </div>
        </div>

        {/* Navigation desktop */}

        <nav
          aria-label="Navigation professionnelle"
          className="hidden items-center gap-2 pb-3 sm:flex"
        >
          {links.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : link.href === "/contribution"
                  ? pathname === "/contribution"
                  : pathname === link.href ||
                    pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-[#EAF2ED] text-[#527D68]"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <NavIcon name={link.icon} />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Navigation mobile */}

        {mobileOpen && (
          <nav
            aria-label="Navigation mobile"
            className="space-y-1 border-t border-slate-100 py-3 sm:hidden"
          >
            {links.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : link.href === "/contribution"
                    ? pathname === "/contribution"
                    : pathname === link.href ||
                      pathname.startsWith(`${link.href}/`);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                    isActive
                      ? "bg-[#EAF2ED] text-[#527D68]"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <NavIcon name={link.icon} />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        )}

        {error && (
          <p
            role="alert"
            className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

      </div>
    </header>
  );
}
