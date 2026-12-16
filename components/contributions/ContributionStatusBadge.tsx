
export type ContributionStatus =
  | "pending"
  | "review"
  | "incomplete"
  | "approved"
  | "published"
  | "archived";

type Props = {
  status?: ContributionStatus | null;
  size?: "sm" | "md";
};

export const contributionStatusConfig: Record<
  ContributionStatus,
  {
    label: string;
    description: string;
    className: string;
    dotClassName: string;
  }
> = {
  pending: {
    label: "En attente",
    description: "Nouvelle contribution reçue.",
    className:
      "bg-amber-50 text-amber-800 ring-amber-200",
    dotClassName: "bg-amber-500",
  },

  review: {
    label: "En relecture",
    description: "Contribution en cours d'examen.",
    className:
      "bg-blue-50 text-blue-700 ring-blue-200",
    dotClassName: "bg-blue-500",
  },

  incomplete: {
    label: "À compléter",
    description:
      "Informations complémentaires nécessaires.",
    className:
      "bg-orange-50 text-orange-800 ring-orange-200",
    dotClassName: "bg-orange-500",
  },

  approved: {
    label: "Validée",
    description:
      "Contribution approuvée pour publication.",
    className:
      "bg-[#E8F1EB] text-[#527D68] ring-[#CBDDD2]",
    dotClassName: "bg-[#719F8B]",
  },

  published: {
    label: "Publiée",
    description: "Contenu intégré au site internet.",
    className:
      "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dotClassName: "bg-emerald-500",
  },

  archived: {
    label: "Archivée",
    description:
      "Contribution conservée dans les archives.",
    className:
      "bg-slate-100 text-slate-500 ring-slate-200",
    dotClassName: "bg-slate-400",
  },
};

export default function ContributionStatusBadge({
  status,
  size = "sm",
}: Props) {
  const config =
    status && contributionStatusConfig[status]
      ? contributionStatusConfig[status]
      : {
          label: "Non renseigné",
          description: "Aucun statut disponible.",
          className:
            "bg-slate-100 text-slate-500 ring-slate-200",
          dotClassName: "bg-slate-400",
        };

  const sizeClass =
    size === "md"
      ? "gap-2 px-4 py-2 text-sm"
      : "gap-1.5 px-3 py-1.5 text-xs";

  return (
    <span
      title={config.description}
      className={`
        inline-flex w-fit shrink-0 items-center
        whitespace-nowrap rounded-full
        font-medium ring-1 ring-inset
        ${sizeClass}
        ${config.className}
      `}
    >
      <span
        aria-hidden="true"
        className={`
          h-2 w-2 shrink-0 rounded-full
          ${config.dotClassName}
        `}
      />

      {config.label}
    </span>
  );
}
