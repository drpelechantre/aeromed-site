
import type { Metadata } from "next";

import { notFound } from "next/navigation";

import { requireUser } from "@/lib/auth";

import { getContributionById } from "@/lib/contributions";

import ProfessionalNav from "@/components/professionals/ProfessionalNav";

import ContributionDetail from "@/components/contributions/ContributionDetail";

import ContributionManagement from "@/components/contributions/ContributionManagement";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Fiche de contribution | Aéromed",

  description:
    "Espace interne de consultation des contributions professionnelles.",

  robots: {
    index: false,
    follow: false,
  },
};

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ContributionDetailPage({
  params,
}: Props) {
  // Vérification des autorisations

  const user = await requireUser([
    "admin",
    "manager",
    "reader",
  ]);

  // Permissions de gestion

  const canManage =
    user.role === "admin" ||
    user.role === "manager";

  // Récupération de l'identifiant

  const { id } = await params;

  if (!/^[1-9]\d*$/.test(id)) {
    notFound();
  }

  const contributionId = Number(id);

  if (!Number.isSafeInteger(contributionId)) {
    notFound();
  }

  // Récupération sécurisée de la contribution

  const contribution =
    await getContributionById(contributionId);

  if (!contribution) {
    notFound();
  }

  return (
    <>
      {/* Navigation de l'espace professionnels */}

      <ProfessionalNav
        fullName={user.fullName}
        email={user.email}
        role={user.role}
      />

      {/* Contenu principal */}

      <section
        className="
          min-h-screen
          bg-[#F8FAF9]
          py-10 md:py-16
        "
      >
        <div
          className="
            mx-auto w-full max-w-[1440px]
            px-5 sm:px-8 lg:px-12
          "
        >
          <div
            className={
              canManage
                ? "grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_380px]"
                : "mx-auto max-w-[1200px]"
            }
          >
            {/* Fiche professionnelle */}

            <div className="min-w-0">
              <ContributionDetail
                contribution={contribution}
              />
            </div>

            {/* Panneau de gestion sécurisé */}

            {canManage && (
              <aside className="min-w-0">
                <ContributionManagement
                  key={contribution.id}
                  contributionId={contribution.id}
                  initialStatus={contribution.status}
                  initialNotes={contribution.internalNotes}
                  publicationConsent={
                    contribution.publicationConsent
                  }
                  reviewedAt={contribution.reviewedAt}
                />
              </aside>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
