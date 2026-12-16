
import type {
  ProfessionalDashboardData,
} from "@/lib/professionalDashboard";

type Props = {
  user: ProfessionalDashboardData["user"];
};

const roleLabels: Record<string, string> = {
  admin: "Administrateur",
  manager: "Gestionnaire",
  reader: "Lecteur",
  professional: "Professionnel de santé",
};

function getInitials(
  fullName: string,
  email: string
) {
  const cleanName = fullName
    .replace(/^(Dr\.?|Pr\.?|M\.|Mme)\s+/i, "")
    .trim();

  const parts = cleanName
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length >= 2) {
    return (
      parts[0][0] +
      parts[parts.length - 1][0]
    ).toUpperCase();
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return email.slice(0, 2).toUpperCase();
}

function formatCurrentDate() {
  const date = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Paris",
  }).format(new Date());

  return date.charAt(0).toUpperCase() + date.slice(1);
}

function ShieldIcon() {
  return (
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
      <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export default function DashboardHeader({
  user,
}: Props) {

  const initials = getInitials(
    user.fullName,
    user.email
  );

  const roleLabel =
    roleLabels[user.role] ?? "Professionnel";

  const currentDate = formatCurrentDate();

  return (
    <header className="relative isolate overflow-hidden rounded-[30px] border border-[#D5E5DB] bg-gradient-to-br from-[#E5F0E9] via-[#EDF5F0] to-[#E5EEF7] shadow-sm">

      {/* Décorations d'arrière-plan */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full bg-white/40 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 left-1/3 h-80 w-80 rounded-full bg-[#88B69A]/15 blur-3xl"
      />

      <div className="relative p-6 sm:p-8 lg:p-10">

        {/* Identification du portail */}

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/60 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#527D68] sm:text-xs">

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
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>

            Portail professionnel · Aéromed

          </div>

          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#527D68] sm:text-sm">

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
              <rect x="3" y="5" width="18" height="16" rx="3" />
              <path d="M7 3v4M17 3v4M3 10h18" />
            </svg>

            {currentDate}

          </div>

        </div>

        {/* Accueil personnalisé */}

        <div className="mt-8 flex items-center justify-between gap-6 sm:mt-10 lg:gap-12">

          <div className="min-w-0 flex-1">

            <p className="text-sm font-medium text-[#527D68]">
              Votre espace personnel
            </p>

            <h1 className="mt-3 break-words text-3xl font-semibold leading-tight tracking-tight text-[#203D32] sm:text-4xl lg:text-5xl">

              {user.firstName
                ? `Bonjour ${user.firstName} !`
                : "Bienvenue !"}

            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">

              Retrouvez vos démarches, accédez à vos outils
              professionnels et participez à la vie de votre
              maison de santé.

            </p>

          </div>

          {/* Avatar personnalisé */}

          <div className="relative hidden shrink-0 sm:block">

            <div className="flex h-32 w-32 items-center justify-center rounded-full border border-white/80 bg-white/30 lg:h-40 lg:w-40">

              <div className="flex h-24 w-24 items-center justify-center rounded-full border border-white/90 bg-white/50 lg:h-32 lg:w-32">

                <div className="relative flex h-16 w-16 items-center justify-center rounded-[24px] bg-gradient-to-br from-[#719F8B] to-[#6A95BC] text-xl font-semibold tracking-wide text-white shadow-lg shadow-[#719F8B]/20 lg:h-24 lg:w-24 lg:rounded-[30px] lg:text-3xl">

                  {user.photoUrl ? (
  <img
    src={user.photoUrl}
    alt={`Photographie de ${user.fullName}`}
    className="h-full w-full rounded-[24px] object-cover lg:rounded-[30px]"
  />
) : (
  initials
)}

                  <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-white bg-[#719F8B] text-white lg:h-8 lg:w-8">

                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path d="m5 12 4 4L19 6" />
                    </svg>

                  </span>

                </div>

              </div>

            </div>

          </div>

        </div>

        {/* Informations du compte */}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#719F8B]/20 pt-5 sm:mt-10">

          <div className="flex flex-wrap items-center gap-3">

            <span className="inline-flex items-center gap-2 rounded-full border border-[#719F8B]/20 bg-white/60 px-3 py-1.5 text-xs font-semibold text-[#527D68]">

              <ShieldIcon />

              {roleLabel}

            </span>

            <span className="hidden break-all text-xs text-slate-500 md:inline">

              {user.email}

            </span>

          </div>

          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#527D68]">

            <span className="relative flex h-2 w-2">

              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#88B69A] opacity-60 motion-reduce:animate-none" />

              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#719F8B]" />

            </span>

            Session active

          </div>

        </div>

      </div>

    </header>
  );
}
