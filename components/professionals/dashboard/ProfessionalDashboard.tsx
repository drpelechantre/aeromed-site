
import Link from "next/link";

import DashboardHeader from "./DashboardHeader";
import DashboardStats from "./DashboardStats";
import DashboardSection from "./DashboardSection";
import DashboardTaskCard from "./DashboardTaskCard";
import DashboardToolCard from "./DashboardToolCard";

import type {
  DashboardTool,
} from "./DashboardToolCard";

import type {
  ProfessionalDashboardData,
} from "@/lib/professionalDashboard";

type Props = {
  data: ProfessionalDashboardData;
};

// ==================================================
// OUTILS PROFESSIONNELS
// ==================================================

const professionalTools: DashboardTool[] = [
  {
    id: "account",
    title: "Mon compte",
    description:
      "Consultez et gérez vos informations personnelles.",
    icon: "account",
    color: "green",
    available: false,
  },

  {
    id: "security",
    title: "Sécurité",
    description:
      "Gérez votre mot de passe et la sécurité de votre compte.",
    icon: "security",
    color: "blue",
    available: false,
  },

  {
    id: "documents",
    title: "Documents internes",
    description:
      "Retrouvez les protocoles, procédures et ressources de la MSP.",
    icon: "documents",
    color: "green",
    available: false,
  },

  {
    id: "calendar",
    title: "Agenda partagé",
    description:
      "Consultez les réunions, formations et événements de la maison de santé.",
    icon: "calendar",
    color: "blue",
    available: false,
  },

  {
    id: "directory",
    title: "Annuaire interne",
    description:
      "Retrouvez les coordonnées et compétences des professionnels de la MSP.",
    icon: "directory",
    color: "green",
    available: false,
  },

  {
    id: "projects",
    title: "Projets et initiatives",
    description:
      "Découvrez les projets collectifs et proposez de nouvelles initiatives.",
    icon: "projects",
    color: "amber",
    available: false,
  },

  {
    id: "research",
    title: "Recherche clinique",
    description:
      "Retrouvez les études en cours et les ressources scientifiques.",
    icon: "research",
    color: "purple",
    available: false,
  },

  {
    id: "teaching",
    title: "Enseignement",
    description:
      "Accédez aux ressources pédagogiques et aux informations relatives aux étudiants.",
    icon: "teaching",
    color: "green",
    available: false,
  },

  {
    id: "notifications",
    title: "Actualités internes",
    description:
      "Retrouvez les annonces et informations importantes de la maison de santé.",
    icon: "notifications",
    color: "blue",
    available: false,
  },
];

// ==================================================
// OUTILS D'ADMINISTRATION
// ==================================================

function getAdministrationTools(
  permissions: ProfessionalDashboardData["permissions"]
): DashboardTool[] {

  const tools: DashboardTool[] = [];

  if (permissions.canReadContributions) {
    tools.push({
      id: "manage-contributions",

      title: permissions.canManageContributions
        ? "Gestion des contributions"
        : "Consultation des contributions",

      description: permissions.canManageContributions
        ? "Consultez, relisez et validez les contributions transmises par les professionnels."
        : "Consultez les contributions transmises par les professionnels.",

      icon: "contributions",
      color: "green",
      href: "/contribution/resultats",
      available: true,
    });
  }

  if (permissions.canAccessAdmin) {
    tools.push({
      id: "payload-admin",
      title: "Administration du site",
      description:
        "Gérez les contenus, les pages, les utilisateurs et les paramètres du site internet.",
      icon: "administration",
      color: "blue",
      href: "/admin",
      available: true,
    });
  }

  return tools;
}

// ==================================================
// TABLEAU DE BORD
// ==================================================

export default function ProfessionalDashboard({
  data,
}: Props) {

  const administrationTools =
    getAdministrationTools(data.permissions);

  return (
    <div className="space-y-12 sm:space-y-16">

      {/* ==========================================
          ACCUEIL ET STATISTIQUES
      ========================================== */}

      <div className="space-y-6">

        <DashboardHeader user={data.user} />

        <DashboardStats stats={data.stats} />

      </div>

      {/* ==========================================
          MES DÉMARCHES
      ========================================== */}

      <DashboardSection
        id="mes-demarches"
        eyebrow="Suivi personnel"
        title="Mes démarches"
        description="Retrouvez les actions attendues et suivez leur avancement."
        count={data.tasks.length}
      >

        {data.tasks.length > 0 ? (

          <div className="grid gap-5">

            {data.tasks.map((task) => (
              <DashboardTaskCard
                key={task.id}
                task={task}
              />
            ))}

          </div>

        ) : (

          <div className="rounded-[24px] border border-dashed border-slate-200 bg-white/70 p-8 text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF2ED] text-[#527D68]">

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-7 w-7"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="m8 12 3 3 5-6" />
              </svg>

            </div>

            <h3 className="mt-4 font-semibold text-slate-800">
              Aucune démarche en attente
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Vous êtes à jour. Les nouvelles démarches
              apparaîtront automatiquement dans cet espace.
            </p>

          </div>

        )}

      </DashboardSection>

      {/* ==========================================
          MES OUTILS
      ========================================== */}

      <DashboardSection
        id="mes-outils"
        eyebrow="Ressources et services"
        title="Mes outils"
        description="Retrouvez les différents services de votre espace professionnel. De nouvelles fonctionnalités seront progressivement mises à votre disposition."
      >

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">

          {professionalTools.map((tool) => (
            <DashboardToolCard
              key={tool.id}
              tool={tool}
            />
          ))}

        </div>

      </DashboardSection>

      {/* ==========================================
          ADMINISTRATION
      ========================================== */}

      {administrationTools.length > 0 && (

        <DashboardSection
          id="administration"
          eyebrow="Gestion du portail"
          title="Administration"
          description="Retrouvez les fonctionnalités de gestion correspondant à vos habilitations."
        >

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">

            {administrationTools.map((tool) => (
              <DashboardToolCard
                key={tool.id}
                tool={tool}
              />
            ))}

          </div>

        </DashboardSection>

      )}

      {/* ==========================================
          ASSISTANCE
      ========================================== */}

      <section
        aria-label="Assistance"
        className="relative overflow-hidden rounded-[24px] border border-[#D5E5DB] bg-gradient-to-br from-[#EDF5F0] to-[#EDF3F9] p-6 sm:p-8"
      >

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white bg-white/70 text-[#527D68] shadow-sm">

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-7 w-7"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4" />
              <path d="M12 17h.01" />
            </svg>

          </div>

          <div className="min-w-0 flex-1">

            <h2 className="text-lg font-semibold tracking-tight text-slate-800">
              Besoin d'aide ?
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Une question concernant votre compte,
              votre contribution ou le fonctionnement
              de votre espace professionnel ?
              Rapprochez-vous de l'administrateur du site.
            </p>

          </div>

          <Link
            href="/"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#719F8B]/20 bg-white px-5 py-3 text-sm font-medium text-[#527D68] shadow-sm transition hover:border-[#719F8B]/50 hover:bg-[#F8FAF9]"
          >

            Retour au site public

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
              <path d="m3 10 9-7 9 7" />
              <path d="M5 9v12h14V9M9 21v-7h6v7" />
            </svg>

          </Link>

        </div>

      </section>

      {/* ==========================================
          PIED DU TABLEAU DE BORD
      ========================================== */}

      <div className="border-t border-slate-200/80 pb-2 pt-6 text-center">

        <p className="text-xs font-medium text-slate-500">
          Maison de Santé Pluriprofessionnelle Aéromed
        </p>

        <p className="mt-1 text-xs text-slate-400">
          Portail professionnel · Espace réservé
          aux utilisateurs habilités
        </p>

      </div>

    </div>
  );
}
