
import type { Metadata } from "next";

import ProfessionalNav from "@/components/professionals/ProfessionalNav";

import ProfessionalDashboard from "@/components/professionals/dashboard/ProfessionalDashboard";

import {
  getProfessionalDashboard,
} from "@/lib/professionalDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Espace professionnel | Aéromed",

  description:
    "Votre espace professionnel personnel de la Maison de Santé Aéromed.",

  robots: {
    index: false,
    follow: false,
  },
};

export default async function ProfessionalSpacePage() {

  // Authentification et récupération
  // des données personnelles côté serveur.

  const data = await getProfessionalDashboard();

  return (
    <>

      {/* Navigation professionnelle */}

      <ProfessionalNav
        fullName={data.user.fullName}
        email={data.user.email}
        role={data.user.role}
      />

      {/* Tableau de bord personnel */}

      <section className="relative min-h-screen overflow-hidden bg-[#F8FAF9]">

        {/* Décorations d'arrière-plan */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-48 top-0 h-96 w-96 rounded-full bg-[#88B69A]/10 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-48 top-96 h-96 w-96 rounded-full bg-[#6A95BC]/10 blur-3xl"
        />

        {/* Conteneur principal */}

        <div className="relative mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-12 lg:px-10">

          <ProfessionalDashboard data={data} />

        </div>

      </section>

    </>
  );
}
