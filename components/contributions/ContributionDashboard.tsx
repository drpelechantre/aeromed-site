
"use client";

import { useMemo, useState } from "react";

import ContributionCard, {
  type ContributionCardData,
} from "./ContributionCard";

import ContributionStats from "./ContributionStats";

import {
  contributionStatusConfig,
  type ContributionStatus,
} from "./ContributionStatusBadge";

type Props = {
  contributions: ContributionCardData[];
};

type SortOrder =
  | "recent"
  | "oldest"
  | "name"
  | "profession";

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export default function ContributionDashboard({
  contributions,
}: Props) {
  const [search, setSearch] = useState("");

  const [profession, setProfession] =
    useState("all");

  const [status, setStatus] = useState<
    ContributionStatus | "all"
  >("all");

  const [sortOrder, setSortOrder] =
    useState<SortOrder>("recent");

  // Statistiques globales

  const stats = useMemo(() => {
    return {
      total: contributions.length,

      pending: contributions.filter(
        (item) => item.status === "pending"
      ).length,

      review: contributions.filter(
        (item) => item.status === "review"
      ).length,

      incomplete: contributions.filter(
        (item) => item.status === "incomplete"
      ).length,

      approved: contributions.filter(
        (item) => item.status === "approved"
      ).length,

      published: contributions.filter(
        (item) => item.status === "published"
      ).length,

      archived: contributions.filter(
        (item) => item.status === "archived"
      ).length,
    };
  }, [contributions]);

  // Liste dynamique des professions

  const professions = useMemo(() => {
    return Array.from(
      new Set(
        contributions
          .map((item) => item.profession.trim())
          .filter(Boolean)
      )
    ).sort((a, b) => a.localeCompare(b, "fr"));
  }, [contributions]);

  // Recherche, filtres et tri

  const filteredContributions = useMemo(() => {
    const query = normalizeText(search);

    const words = query
      .split(/\s+/)
      .filter(Boolean);

    const filtered = contributions.filter(
      (item) => {
        const searchableText = normalizeText(
          [
            item.fullName,
            item.profession,
            item.specialty ?? "",
          ].join(" ")
        );

        const matchesSearch = words.every(
          (word) => searchableText.includes(word)
        );

        const matchesProfession =
          profession === "all" ||
          item.profession.trim() === profession;

        const matchesStatus =
          status === "all" ||
          item.status === status;

        return (
          matchesSearch &&
          matchesProfession &&
          matchesStatus
        );
      }
    );

    return filtered.sort((a, b) => {
      switch (sortOrder) {
        case "oldest":
          return (
            new Date(a.createdAt).getTime() -
            new Date(b.createdAt).getTime()
          );

        case "name":
          return a.fullName.localeCompare(
            b.fullName,
            "fr"
          );

        case "profession":
          return (
            a.profession.localeCompare(
              b.profession,
              "fr"
            ) ||
            a.fullName.localeCompare(
              b.fullName,
              "fr"
            )
          );

        case "recent":
        default:
          return (
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
          );
      }
    });
  }, [
    contributions,
    search,
    profession,
    status,
    sortOrder,
  ]);

  const hasActiveFilters =
    search.trim() !== "" ||
    profession !== "all" ||
    status !== "all" ||
    sortOrder !== "recent";

  function resetFilters() {
    setSearch("");
    setProfession("all");
    setStatus("all");
    setSortOrder("recent");
  }

  const inputClass = `
    w-full rounded-xl border border-slate-200
    bg-white px-4 py-3 text-sm text-slate-700
    outline-none transition-all
    focus:border-[#88B69A]
    focus:ring-4 focus:ring-[#88B69A]/10
  `;

  return (
    <div className="space-y-12">
      {/* En-tête du tableau de bord */}

      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#719F8B]">
          Espace de gestion
        </p>

        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 md:text-5xl">
          Contributions des professionnels
        </h1>

        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-500">
          Retrouvez et consultez les informations
          transmises par les membres de la maison
          de santé. Suivez leur état d'avancement
          et préparez leur intégration au site
          internet Aéromed.
        </p>
      </header>

      {/* Statistiques */}

      <ContributionStats stats={stats} />

      {/* Liste des contributions */}

      <section
        aria-labelledby="contributions-title"
        className="space-y-6"
      >
        <div>
          <h2
            id="contributions-title"
            className="text-xl font-semibold tracking-tight text-slate-900"
          >
            Toutes les contributions
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Recherchez un professionnel ou
            filtrez les contributions reçues.
          </p>
        </div>

        {/* Barre de recherche et filtres */}

        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {/* Recherche */}

            <div className="space-y-2">
              <label
                htmlFor="contribution-search"
                className="text-xs font-medium text-slate-600"
              >
                Rechercher
              </label>

              <div className="relative">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>

                <input
                  id="contribution-search"
                  type="search"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Nom, profession..."
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

            {/* Profession */}

            <div className="space-y-2">
              <label
                htmlFor="contribution-profession"
                className="text-xs font-medium text-slate-600"
              >
                Profession
              </label>

              <select
                id="contribution-profession"
                value={profession}
                onChange={(event) =>
                  setProfession(event.target.value)
                }
                className={inputClass}
              >
                <option value="all">
                  Toutes les professions
                </option>

                {professions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Statut */}

            <div className="space-y-2">
              <label
                htmlFor="contribution-status"
                className="text-xs font-medium text-slate-600"
              >
                Statut
              </label>

              <select
                id="contribution-status"
                value={status}
                onChange={(event) =>
                  setStatus(
                    event.target.value as
                      | ContributionStatus
                      | "all"
                  )
                }
                className={inputClass}
              >
                <option value="all">
                  Tous les statuts
                </option>

                {Object.entries(
                  contributionStatusConfig
                ).map(([key, config]) => (
                  <option key={key} value={key}>
                    {config.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Tri */}

            <div className="space-y-2">
              <label
                htmlFor="contribution-sort"
                className="text-xs font-medium text-slate-600"
              >
                Trier par
              </label>

              <select
                id="contribution-sort"
                value={sortOrder}
                onChange={(event) =>
                  setSortOrder(
                    event.target.value as SortOrder
                  )
                }
                className={inputClass}
              >
                <option value="recent">
                  Plus récentes
                </option>

                <option value="oldest">
                  Plus anciennes
                </option>

                <option value="name">
                  Nom (A-Z)
                </option>

                <option value="profession">
                  Profession (A-Z)
                </option>
              </select>
            </div>
          </div>

          {/* Compteur de résultats */}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p
              aria-live="polite"
              className="text-sm text-slate-500"
            >
              <span className="font-semibold text-slate-800">
                {filteredContributions.length}
              </span>

              {" contribution(s) trouvée(s) sur "}

              {contributions.length}
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="
                  rounded-lg px-3 py-2
                  text-sm font-medium text-[#527D68]
                  transition-colors
                  hover:bg-[#F0F6F2]
                "
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        </div>

        {/* Grille des contributions */}

        {filteredContributions.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredContributions.map(
              (contribution) => (
                <ContributionCard
                  key={contribution.id}
                  contribution={contribution}
                />
              )
            )}
          </div>
        ) : (
          /* État vide */

          <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F0F6F2] text-[#719F8B]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
            </div>

            <h3 className="mt-5 text-lg font-semibold text-slate-800">
              {contributions.length === 0
                ? "Aucune contribution reçue"
                : "Aucune contribution trouvée"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
              {contributions.length === 0
                ? "Les contributions apparaîtront ici dès que les professionnels auront rempli leur formulaire."
                : "Aucune contribution ne correspond à vos critères de recherche. Essayez de modifier vos filtres."}
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="
                  mt-6 rounded-xl bg-[#719F8B]
                  px-5 py-3 text-sm font-medium
                  text-white transition-colors
                  hover:bg-[#527D68]
                "
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
