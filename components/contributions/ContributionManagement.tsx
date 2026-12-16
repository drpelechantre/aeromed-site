
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import ContributionStatusBadge, {
  contributionStatusConfig,
  type ContributionStatus,
} from "./ContributionStatusBadge";

type Props = {
  contributionId: number;
  initialStatus?: ContributionStatus | null;
  initialNotes?: string | null;
  publicationConsent?: boolean | null;
  reviewedAt?: string | null;
};

const EDITABLE_STATUSES: ContributionStatus[] = [
  "pending",
  "review",
  "incomplete",
  "approved",
  "archived",
];

const MAX_NOTES_LENGTH = 10000;

function formatDate(value?: string | null) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(date);
}

export default function ContributionManagement({
  contributionId,
  initialStatus,
  initialNotes,
  publicationConsent,
  reviewedAt,
}: Props) {
  const router = useRouter();

  const [savedStatus, setSavedStatus] =
    useState<ContributionStatus>(
      initialStatus ?? "pending"
    );

  const [savedNotes, setSavedNotes] =
    useState(initialNotes ?? "");

  const [status, setStatus] =
    useState<ContributionStatus>(
      initialStatus ?? "pending"
    );

  const [notes, setNotes] =
    useState(initialNotes ?? "");

  const [lastReviewedAt, setLastReviewedAt] =
    useState(reviewedAt ?? null);

  const [isSaving, setIsSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const isPublished =
    savedStatus === "published";

  const hasChanges =
    status !== savedStatus ||
    notes !== savedNotes;

  const consentMissing =
    status === "approved" &&
    !publicationConsent;

  const canSave =
    hasChanges &&
    !isSaving &&
    !isPublished &&
    !consentMissing;

  function clearMessages() {
    setError("");
    setSuccess("");
  }

  function resetChanges() {
    setStatus(savedStatus);
    setNotes(savedNotes);
    clearMessages();
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!canSave) return;

    setIsSaving(true);
    clearMessages();

    try {
      const response = await fetch(
        `/api/contributions/${contributionId}/status`,
        {
          method: "PATCH",

          credentials: "same-origin",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            status,
            internalNotes: notes,
          }),
        }
      );

      const result = await response
        .json()
        .catch(() => null);

      if (
        !response.ok ||
        !result?.success ||
        !result.contribution
      ) {
        throw new Error(
          result?.message ||
            "Impossible d'enregistrer les modifications."
        );
      }

      const updated = result.contribution;

      const updatedStatus =
        updated.status ?? status;

      const updatedNotes =
        updated.internalNotes ?? "";

      setSavedStatus(updatedStatus);
      setStatus(updatedStatus);

      setSavedNotes(updatedNotes);
      setNotes(updatedNotes);

      setLastReviewedAt(
        updated.reviewedAt ?? null
      );

      setSuccess(
        "Les modifications ont bien été enregistrées."
      );

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Une erreur inattendue est survenue."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section
      className="
        overflow-hidden rounded-3xl
        border border-[#DCE9E0]
        bg-white shadow-sm
      "
    >
      {/* En-tête */}

      <div className="flex items-start gap-4 border-b border-[#DCE9E0] bg-[#F0F6F2] p-6 md:p-8">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#527D68] shadow-sm">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
            <circle cx="8" cy="6" r="2" fill="white" />
            <circle cx="16" cy="12" r="2" fill="white" />
            <circle cx="10" cy="18" r="2" fill="white" />
          </svg>
        </div>

        <div className="flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#719F8B]">
            Espace gestionnaire
          </p>

          <h2 className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
            Gestion de la contribution
          </h2>

          <p className="mt-1 text-sm leading-relaxed text-slate-500">
            Suivi éditorial, validation et notes
            internes.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 p-6 md:p-8"
      >
        {/* Statut enregistré */}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Statut actuel
            </p>

            <ContributionStatusBadge
              status={savedStatus}
              size="md"
            />
          </div>

          {lastReviewedAt && (
            <div className="text-xs text-slate-500 sm:text-right">
              <p>Dernière intervention</p>

              <p className="mt-1 font-medium text-slate-700">
                {formatDate(lastReviewedAt)}
              </p>
            </div>
          )}
        </div>

        {/* Contribution publiée */}

        {isPublished && (
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-relaxed text-blue-800">
            Cette contribution est déjà publiée.
            Sa modification nécessite une
            procédure spécifique.
          </div>
        )}

        <fieldset
          disabled={isSaving || isPublished}
          className="space-y-6 disabled:opacity-60"
        >
          {/* Sélection du statut */}

          <div className="space-y-2">
            <label
              htmlFor="management-status"
              className="text-sm font-medium text-slate-700"
            >
              Modifier le statut
            </label>

            <select
              id="management-status"
              value={status}
              onChange={(event) => {
                setStatus(
                  event.target.value as ContributionStatus
                );
                clearMessages();
              }}
              className="
                w-full rounded-xl
                border border-slate-200
                bg-white px-4 py-3
                text-sm text-slate-700
                outline-none transition-all
                focus:border-[#88B69A]
                focus:ring-4
                focus:ring-[#88B69A]/10
              "
            >
              {isPublished && (
                <option value="published">
                  Publiée
                </option>
              )}

              {EDITABLE_STATUSES.map((item) => (
                <option
                  key={item}
                  value={item}
                  disabled={
                    item === "approved" &&
                    !publicationConsent
                  }
                >
                  {contributionStatusConfig[item].label}
                </option>
              ))}
            </select>

            <p className="text-xs leading-relaxed text-slate-500">
              {
                contributionStatusConfig[status]
                  ?.description
              }
            </p>
          </div>

          {/* Avertissement de consentement */}

          {!publicationConsent && (
            <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
              <p className="text-sm font-medium text-amber-800">
                Autorisation de publication absente
              </p>

              <p className="mt-1 text-xs leading-relaxed text-amber-700">
                Cette contribution ne peut pas être
                validée pour publication tant que
                le professionnel n'a pas donné
                son autorisation.
              </p>
            </div>
          )}

          {/* Notes internes */}

          <div className="space-y-2">
            <label
              htmlFor="management-notes"
              className="text-sm font-medium text-slate-700"
            >
              Notes internes
            </label>

            <textarea
              id="management-notes"
              value={notes}
              onChange={(event) => {
                setNotes(event.target.value);
                clearMessages();
              }}
              rows={5}
              maxLength={MAX_NOTES_LENGTH}
              placeholder="Informations à compléter, corrections à prévoir, remarques..."
              className="
                w-full resize-y rounded-xl
                border border-slate-200
                bg-white px-4 py-3
                text-sm leading-relaxed
                text-slate-700 outline-none
                transition-all
                placeholder:text-slate-400
                focus:border-[#88B69A]
                focus:ring-4
                focus:ring-[#88B69A]/10
              "
            />

            <div className="flex flex-wrap justify-between gap-2">
              <p className="text-xs text-slate-400">
                Notes réservées aux administrateurs
                et gestionnaires.
              </p>

              <span className="text-xs tabular-nums text-slate-400">
                {notes.length}/{MAX_NOTES_LENGTH}
              </span>
            </div>
          </div>
        </fieldset>

        {/* Messages de retour */}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="rounded-xl border border-[#DCE9E0] bg-[#F0F6F2] p-4 text-sm text-[#527D68]"
          >
            ✓ {success}
          </div>
        )}

        {/* Actions */}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
          <p className="text-xs text-slate-400">
            {hasChanges
              ? "Modifications non enregistrées"
              : "Aucune modification en attente"}
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={resetChanges}
              disabled={!hasChanges || isSaving}
              className="
                rounded-xl px-4 py-3
                text-sm font-medium
                text-slate-500
                transition-colors
                hover:bg-slate-100
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={!canSave}
              className="
                inline-flex items-center gap-2
                rounded-xl bg-[#719F8B]
                px-5 py-3 text-sm
                font-semibold text-white
                shadow-sm transition-all
                hover:bg-[#527D68]
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >
              {isSaving && (
                <span
                  aria-hidden="true"
                  className="
                    h-4 w-4 animate-spin
                    rounded-full border-2
                    border-white/40
                    border-t-white
                  "
                />
              )}

              {isSaving
                ? "Enregistrement..."
                : "Enregistrer"}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
