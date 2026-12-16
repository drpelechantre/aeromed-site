
import type { Metadata } from "next";

import { requireUser } from "@/lib/auth";
import { getContributions } from "@/lib/contributions";

import ProfessionalNav from "@/components/professionals/ProfessionalNav";

import ContributionDashboard from "@/components/contributions/ContributionDashboard";

import type {
  ContributionCardData,
} from "@/components/contributions/ContributionCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contributions des professionnels | Aéromed",

  description:
    "Espace sécurisé de consultation des contributions des professionnels de la MSP Aéromed.",

  robots: {
    index: false,
    follow: false,
  },
};

export default async function ContributionResultsPage() {
  // Vérification des autorisations

  const user = await requireUser([
    "admin",
    "manager",
    "reader",
  ]);

  // Récupération des contributions depuis Payload

  const contributions = await getContributions();

  // Sélection des seules données nécessaires
  // au tableau de bord

  const dashboardData: ContributionCardData[] =
    contributions.map((item) => ({
      id: item.id,

      fullName: item.fullName,

      profession: item.profession,

      specialty: item.specialty ?? null,

      status: item.status ?? null,

      createdAt: item.createdAt,

      privatePhoto:
        typeof item.privatePhoto === "number"
          ? item.privatePhoto
          : item.privatePhoto?.id ?? null,

      publicationConsent:
        item.publicationConsent ?? false,

      photoConsent:
        item.photoConsent ?? false,

      dedicatedPage:
        item.dedicatedPage ?? false,
    }));

  return (
    <>
      {/* Navigation de l'espace professionnels */}

      <ProfessionalNav
        fullName={user.fullName}
        email={user.email}
        role={user.role}
      />

      {/* Tableau de bord */}

      <section
        className="
          min-h-screen
          bg-[#F8FAF9]
          py-12 md:py-16
        "
      >
        <div
          className="
            mx-auto w-full max-w-[1440px]
            px-5 sm:px-8 lg:px-12
          "
        >
          <ContributionDashboard
            contributions={dashboardData}
          />
        </div>
      </section>
    </>
  );
}
