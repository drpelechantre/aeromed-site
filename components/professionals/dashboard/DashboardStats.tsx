
import type {
  ProfessionalDashboardData,
} from "@/lib/professionalDashboard";

type Props = {
  stats: ProfessionalDashboardData["stats"];
};

type StatIconName =
  | "total"
  | "todo"
  | "completed"
  | "inProgress";

function StatIcon({
  icon,
}: {
  icon: StatIconName;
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
      {icon === "total" && (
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

      {icon === "todo" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v6M12 16h.01" />
        </>
      )}

      {icon === "completed" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 3 3 5-6" />
        </>
      )}

      {icon === "inProgress" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </>
      )}
    </svg>
  );
}

export default function DashboardStats({
  stats,
}: Props) {

  const completionRate =
    stats.total > 0
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round(
              (stats.completed / stats.total) * 100
            )
          )
        )
      : 0;

  const allCompleted =
    stats.total > 0 &&
    stats.completed === stats.total;

  const indicators: {
    id: StatIconName;
    label: string;
    description: string;
    value: number;
    iconClass: string;
    valueClass: string;
  }[] = [
    {
      id: "total",
      label: "Mes démarches",
      description: "Total des démarches",
      value: stats.total,
      iconClass: "bg-[#EAF2ED] text-[#527D68]",
      valueClass: "text-slate-900",
    },
    {
      id: "todo",
      label: "À réaliser",
      description: "Actions attendues",
      value: stats.todo,
      iconClass: "bg-amber-50 text-amber-600",
      valueClass: "text-amber-700",
    },
    {
      id: "completed",
      label: "Terminées",
      description: "Démarches réalisées",
      value: stats.completed,
      iconClass: "bg-[#EAF2ED] text-[#527D68]",
      valueClass: "text-[#527D68]",
    },
    {
      id: "inProgress",
      label: "En traitement",
      description: "En attente de validation",
      value: stats.inProgress,
      iconClass: "bg-[#EDF3F9] text-[#527DA5]",
      valueClass: "text-[#527DA5]",
    },
  ];

  return (
    <section
      aria-label="Suivi de mes démarches"
      className="space-y-5"
    >

      {/* Indicateurs principaux */}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">

        {indicators.map((indicator) => (

          <article
            key={indicator.id}
            className="group rounded-[24px] border border-slate-200/80 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-[#719F8B]/30 hover:shadow-md sm:p-6"
          >

            <div className="flex items-center justify-between gap-3">

              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-12 ${indicator.iconClass}`}
              >
                <StatIcon icon={indicator.id} />
              </div>

              <span
                className={`text-3xl font-semibold tabular-nums tracking-tight sm:text-4xl ${indicator.valueClass}`}
              >
                {indicator.value}
              </span>

            </div>

            <div className="mt-5">

              <h3 className="text-sm font-semibold text-slate-800">
                {indicator.label}
              </h3>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                {indicator.description}
              </p>

            </div>

          </article>

        ))}

      </div>

      {/* Avancement global */}

      <div className="rounded-[24px] border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">

        <div className="flex items-center justify-between gap-4">

          <div>

            <h3 className="text-sm font-semibold text-slate-800">
              Avancement de mes démarches
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Suivez votre progression personnelle.
            </p>

          </div>

          <span className="shrink-0 text-2xl font-semibold tabular-nums tracking-tight text-[#527D68]">
            {completionRate} %
          </span>

        </div>

        {/* Barre de progression */}

        <div
          role="progressbar"
          aria-label="Avancement des démarches"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={completionRate}
          className="mt-5 h-2.5 overflow-hidden rounded-full bg-[#EAF2ED]"
        >

          <div
            className="h-full rounded-full bg-gradient-to-r from-[#719F8B] to-[#88B69A] transition-all duration-700 ease-out"
            style={{
              width: `${completionRate}%`,
            }}
          />

        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">

          <p className="text-xs text-slate-500">
            {stats.completed} démarche
            {stats.completed !== 1 ? "s" : ""} terminée
            {stats.completed !== 1 ? "s" : ""} sur{" "}
            {stats.total}
          </p>

          {allCompleted && (

            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#527D68]">

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="m8 12 3 3 5-6" />
              </svg>

              Vous êtes à jour !

            </div>

          )}

        </div>

      </div>

    </section>
  );
}
