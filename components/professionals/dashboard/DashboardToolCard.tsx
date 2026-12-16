
import Link from "next/link";

export type DashboardToolIcon =
  | "account"
  | "security"
  | "documents"
  | "calendar"
  | "directory"
  | "projects"
  | "research"
  | "teaching"
  | "notifications"
  | "contributions"
  | "administration"
  | "settings";

export type DashboardToolColor =
  | "green"
  | "blue"
  | "purple"
  | "amber"
  | "slate";

export type DashboardTool = {
  id: string;
  title: string;
  description: string;
  icon: DashboardToolIcon;
  color?: DashboardToolColor;
  href?: string | null;
  available?: boolean;
  unavailableLabel?: string;
};

type Props = {
  tool: DashboardTool;
};

const colorConfig: Record<
  DashboardToolColor,
  string
> = {
  green: "bg-[#EAF2ED] text-[#527D68]",
  blue: "bg-[#EDF3F9] text-[#527DA5]",
  purple: "bg-[#F1EFF8] text-[#8075A6]",
  amber: "bg-[#F8F3E8] text-[#A17B45]",
  slate: "bg-slate-100 text-slate-600",
};

function ToolIcon({
  icon,
}: {
  icon: DashboardToolIcon;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      {icon === "account" && (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2" />
        </>
      )}

      {icon === "security" && (
        <>
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
          <path d="m9 12 2 2 4-4" />
        </>
      )}

      {icon === "documents" && (
        <>
          <path d="M3 7V5a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v2" />
          <path d="M3 7h15a2 2 0 0 1 2 2l-2 10H3Z" />
        </>
      )}

      {icon === "calendar" && (
        <>
          <rect
            x="3"
            y="5"
            width="18"
            height="16"
            rx="3"
          />
          <path d="M7 3v4M17 3v4M3 10h18" />
          <path d="M8 14h2M14 14h2M8 17h2" />
        </>
      )}

      {icon === "directory" && (
        <>
          <circle cx="9" cy="7" r="3" />
          <path d="M2 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2" />
          <path d="M16 4a3 3 0 0 1 0 6M22 20v-2a5 5 0 0 0-4-5" />
        </>
      )}

      {icon === "projects" && (
        <>
          <path d="M9 18h6M10 22h4" />
          <path d="M9 15a6 6 0 1 1 6 0v3H9Z" />
          <path d="M12 2v1M3 8h1M20 8h1" />
        </>
      )}

      {icon === "research" && (
        <>
          <path d="M9 3h6M10 3v7L4 19a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2l-6-9V3" />
          <path d="M7 16h10" />
          <circle cx="11" cy="18" r=".5" />
        </>
      )}

      {icon === "teaching" && (
        <>
          <path d="m2 9 10-5 10 5-10 5Z" />
          <path d="M6 11v6c4 3 8 3 12 0v-6M22 9v7" />
        </>
      )}

      {icon === "notifications" && (
        <>
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </>
      )}

      {icon === "contributions" && (
        <>
          <rect
            x="5"
            y="4"
            width="14"
            height="17"
            rx="3"
          />
          <rect
            x="9"
            y="2"
            width="6"
            height="4"
            rx="1"
          />
          <path d="M9 11h6M9 15h6" />
        </>
      )}

      {icon === "administration" && (
        <>
          <rect
            x="3"
            y="3"
            width="7"
            height="7"
            rx="1.5"
          />
          <rect
            x="14"
            y="3"
            width="7"
            height="7"
            rx="1.5"
          />
          <rect
            x="3"
            y="14"
            width="7"
            height="7"
            rx="1.5"
          />
          <rect
            x="14"
            y="14"
            width="7"
            height="7"
            rx="1.5"
          />
        </>
      )}

      {icon === "settings" && (
        <>
          <path d="M4 6h16M4 12h16M4 18h16" />
          <circle cx="8" cy="6" r="2" fill="currentColor" />
          <circle cx="16" cy="12" r="2" fill="currentColor" />
          <circle cx="10" cy="18" r="2" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      aria-hidden="true"
    >
      <path d="M7 17 17 7M7 7h10v10" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <rect
        x="5"
        y="11"
        width="14"
        height="10"
        rx="2"
      />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export default function DashboardToolCard({
  tool,
}: Props) {
  const available =
    tool.available !== false &&
    Boolean(tool.href);

  const iconClass =
    colorConfig[tool.color ?? "green"];

  const content = (
    <>
      {/* En-tête de la carte */}

      <div className="flex items-start justify-between gap-4">

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 ${iconClass} ${
            available ? "group-hover:scale-110" : ""
          }`}
        >
          <ToolIcon icon={tool.icon} />
        </div>

        <div
          className={`flex h-8 w-8 items-center justify-center rounded-full ${
            available
              ? "bg-slate-50 text-slate-400 transition-colors group-hover:bg-[#EAF2ED] group-hover:text-[#527D68]"
              : "text-slate-300"
          }`}
        >
          {available ? <ArrowIcon /> : <LockIcon />}
        </div>

      </div>

      {/* Présentation de l'outil */}

      <div className="mt-5 flex-1">

        <h3
          className={`text-base font-semibold tracking-tight ${
            available
              ? "text-slate-900 transition-colors group-hover:text-[#527D68]"
              : "text-slate-700"
          }`}
        >
          {tool.title}
        </h3>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          {tool.description}
        </p>

      </div>

      {/* Disponibilité */}

      <div className="mt-5 border-t border-slate-100 pt-4">

        {available ? (

          <span className="inline-flex items-center gap-2 text-xs font-medium text-[#527D68]">

            <span className="h-1.5 w-1.5 rounded-full bg-[#719F8B]" />

            Accéder à cet espace

          </span>

        ) : (

          <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-400">

            <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />

            {tool.unavailableLabel ?? "Prochainement"}

          </span>

        )}

      </div>
    </>
  );

  const baseClass =
    "relative flex h-full flex-col overflow-hidden rounded-[24px] border p-5 sm:p-6";

  if (available && tool.href) {
    return (
      <Link
        href={tool.href}
        className={`group ${baseClass} border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#719F8B]/50 hover:shadow-lg hover:shadow-slate-900/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#527D68]`}
      >
        {content}
      </Link>
    );
  }

  return (
    <article
      className={`${baseClass} border-slate-200/60 bg-white/70`}
    >
      {content}
    </article>
  );
}
