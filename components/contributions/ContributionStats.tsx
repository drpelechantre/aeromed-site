
type Stats = {
  total: number;
  pending: number;
  review: number;
  incomplete: number;
  approved: number;
  published: number;
  archived: number;
};

type Props = {
  stats: Stats;
};

type IconName =
  | "users"
  | "clock"
  | "review"
  | "alert"
  | "check"
  | "globe";

function StatIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, React.ReactNode> = {
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),

    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),

    review: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
        <path d="M8 13h8M8 17h6" />
      </>
    ),

    alert: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v4M12 16h.01" />
      </>
    ),

    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),

    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <ellipse cx="12" cy="12" rx="4" ry="9" />
      </>
    ),
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export default function ContributionStats({
  stats,
}: Props) {
  const completed = stats.approved + stats.published;

  const activeTotal = Math.max(
    0,
    stats.total - stats.archived
  );

  const progress =
    activeTotal > 0
      ? Math.min(
          100,
          Math.round((completed / activeTotal) * 100)
        )
      : 0;

  const cards: {
    label: string;
    value: number;
    description: string;
    icon: IconName;
    color: string;
  }[] = [
    {
      label: "Contributions reçues",
      value: stats.total,
      description: "Toutes contributions confondues",
      icon: "users",
      color: "bg-[#E8F1EB] text-[#527D68]",
    },
    {
      label: "En attente",
      value: stats.pending,
      description: "À examiner",
      icon: "clock",
      color: "bg-amber-100 text-amber-700",
    },
    {
      label: "En relecture",
      value: stats.review,
      description: "En cours de traitement",
      icon: "review",
      color: "bg-blue-50 text-[#4779A5]",
    },
    {
      label: "À compléter",
      value: stats.incomplete,
      description: "Informations manquantes",
      icon: "alert",
      color: "bg-orange-50 text-orange-700",
    },
    {
      label: "Validées",
      value: stats.approved,
      description: "Prêtes pour publication",
      icon: "check",
      color: "bg-[#E8F1EB] text-[#527D68]",
    },
    {
      label: "Publiées",
      value: stats.published,
      description: "Intégrées au site",
      icon: "globe",
      color: "bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    <section
      aria-label="Statistiques des contributions"
      className="space-y-5"
    >
      {/* En-tête */}

      <div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">
          Vue d'ensemble
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Suivi des contributions de l'équipe
        </p>
      </div>

      {/* Cartes statistiques */}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 2xl:grid-cols-6">
        {cards.map((card) => (
          <div
            key={card.label}
            className="
              group rounded-2xl border border-slate-200/80
              bg-white p-5 shadow-sm
              transition-all duration-300
              hover:-translate-y-1 hover:shadow-md
            "
          >
            <div
              className={`
                flex h-11 w-11 items-center
                justify-center rounded-xl
                ${card.color}
              `}
            >
              <StatIcon name={card.icon} />
            </div>

            <div className="mt-5">
              <p className="text-3xl font-semibold tracking-tight tabular-nums text-slate-900">
                {card.value}
              </p>

              <p className="mt-2 text-sm font-medium text-slate-700">
                {card.label}
              </p>

              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {card.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Barre de progression */}

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold text-slate-800">
              Avancement global
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Validation et publication des contributions
            </p>
          </div>

          <span className="text-2xl font-semibold tabular-nums text-[#527D68]">
            {progress} %
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Avancement des contributions"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-5 h-2.5 overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="
              h-full rounded-full
              bg-gradient-to-r
              from-[#719F8B] to-[#A8CDB4]
              transition-all duration-700
            "
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            {completed} contribution(s) validée(s)
            ou publiée(s) sur {activeTotal}
          </span>

          {stats.archived > 0 && (
            <span>
              {stats.archived} contribution(s)
              archivée(s)
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
