
import Link from "next/link";

import type {
  DashboardTask,
  DashboardTaskStatus,
} from "@/lib/professionalDashboard";

type Props = {
  task: DashboardTask;
};

const statusConfig: Record<
  DashboardTaskStatus,
  {
    badgeClass: string;
    iconClass: string;
    dotClass: string;
    description: string;
    inactiveLabel: string;
  }
> = {
  todo: {
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200",
    iconClass:
      "bg-[#EAF2ED] text-[#527D68]",
    dotClass: "bg-amber-500",
    description:
      "Cette démarche est à réaliser.",
    inactiveLabel: "Action indisponible",
  },

  completed: {
    badgeClass:
      "bg-[#EAF2ED] text-[#527D68] border-[#D5E5DB]",
    iconClass:
      "bg-[#EAF2ED] text-[#527D68]",
    dotClass: "bg-[#719F8B]",
    description:
      "Vous avez réalisé cette démarche.",
    inactiveLabel: "Démarche réalisée",
  },

  in_progress: {
    badgeClass:
      "bg-blue-50 text-blue-700 border-blue-200",
    iconClass:
      "bg-[#EDF3F9] text-[#6A95BC]",
    dotClass: "bg-blue-500",
    description:
      "Votre démarche est en cours de traitement.",
    inactiveLabel: "En cours de traitement",
  },

  action_required: {
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200",
    iconClass:
      "bg-amber-50 text-amber-600",
    dotClass: "bg-amber-500",
    description:
      "Une action complémentaire est nécessaire.",
    inactiveLabel: "Modification indisponible",
  },
};

function TaskIcon({
  status,
}: {
  status: DashboardTaskStatus;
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
      {status === "completed" ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 3 3 5-6" />
        </>
      ) : status === "in_progress" ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </>
      ) : status === "action_required" ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v6" />
          <path d="M12 16h.01" />
        </>
      ) : (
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
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 transition-transform group-hover/button:translate-x-1"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Paris",
  }).format(date);
}

export default function DashboardTaskCard({
  task,
}: Props) {
  const config = statusConfig[task.status];

  const formattedDate = task.updatedAt
    ? formatDate(task.updatedAt)
    : null;

  return (
    <article className="group relative overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:border-[#719F8B]/40 hover:shadow-lg hover:shadow-slate-900/5">

      {/* Bandeau supérieur */}

      <div
        className={`h-1 ${
          task.status === "completed"
            ? "bg-[#88B69A]"
            : task.status === "in_progress"
              ? "bg-[#6A95BC]"
              : task.status === "action_required"
                ? "bg-amber-400"
                : "bg-gradient-to-r from-[#719F8B] to-[#6A95BC]"
        }`}
      />

      <div className="p-5 sm:p-6">

        {/* En-tête de la démarche */}

        <div className="flex items-start gap-4">

          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${config.iconClass}`}
          >
            <TaskIcon status={task.status} />
          </div>

          <div className="min-w-0 flex-1">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                {task.title}
              </h3>

              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${config.badgeClass}`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${config.dotClass}`}
                />

                {task.statusLabel}
              </span>

            </div>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              {task.description}
            </p>

          </div>

        </div>

        {/* Pied de carte */}

        <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">

          <div className="min-w-0">

            <p className="text-xs font-medium text-slate-600">
              {config.description}
            </p>

            {formattedDate && (
              <p className="mt-1 text-xs text-slate-400">
                Dernière mise à jour : {formattedDate}
              </p>
            )}

          </div>

          {task.href ? (

            <Link
              href={task.href}
              className="group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#527D68] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#426653] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#527D68]"
            >
              {task.actionLabel}
              <ArrowIcon />
            </Link>

          ) : (

            <div className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-5 py-3 text-sm font-medium text-slate-500">

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                {task.status === "completed" ? (
                  <path d="m5 12 4 4L19 6" />
                ) : (
                  <>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </>
                )}
              </svg>

              {config.inactiveLabel}

            </div>

          )}

        </div>

      </div>

    </article>
  );
}
