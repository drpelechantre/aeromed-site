
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  ChangeEvent,
  DragEvent,
} from "react";

type Props = {
  value: File | null;
  onChange: (file: File | null) => void;

  consent: boolean;
  onConsentChange: (consent: boolean) => void;

  existingPhotoUrl?: string | null;
  existingPhotoName?: string | null;
  onRemoveExisting?: () => void;

  disabled?: boolean;
};

const MAX_FILE_SIZE = 3 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function PhotoUpload({
  value,
  onChange,
  consent,
  onConsentChange,
  existingPhotoUrl,
  existingPhotoName,
  onRemoveExisting,
  disabled = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");

  const hasExistingPhoto = Boolean(existingPhotoUrl);
  const hasPhoto = Boolean(value || hasExistingPhoto);

  // Prévisualisation d'un nouveau fichier

  useEffect(() => {
    if (!value) {
      setPreview(null);
      return;
    }

    const objectUrl = URL.createObjectURL(value);

    setPreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [value]);

  // Validation du fichier

  function selectFile(file: File | null) {
    if (disabled || !file) return;

    setError("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(
        "Veuillez sélectionner une image JPEG, PNG ou WebP."
      );
      return;
    }

    if (file.size === 0) {
      setError("Le fichier sélectionné est vide.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError(
        "La photographie ne doit pas dépasser 3 Mo."
      );
      return;
    }

    onChange(file);

    // Un nouveau fichier nécessite un consentement explicite.
    onConsentChange(false);
  }

  // Sélection classique

  function handleInputChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0] ?? null;

    selectFile(file);

    event.target.value = "";
  }

  // Glisser-déposer

  function handleDragOver(
    event: DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();

    if (!disabled) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(
    event: DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(
    event: DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();
    setIsDragging(false);

    if (disabled) return;

    if (event.dataTransfer.files.length > 1) {
      setError(
        "Veuillez sélectionner une seule photographie."
      );
      return;
    }

    const file = event.dataTransfer.files[0] ?? null;

    selectFile(file);
  }

  // Suppression d'une nouvelle photographie

  function removePhoto() {
    if (disabled) return;

    onChange(null);
    onConsentChange(false);

    setError("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  // Suppression d'une photographie existante

  function removeExistingPhoto() {
    if (disabled) return;

    onRemoveExisting?.();
    onConsentChange(false);
    setError("");
  }

  // Formatage du poids

  function formatSize(size: number) {
    if (size < 1024 * 1024) {
      return `${Math.round(size / 1024)} Ko`;
    }

    return `${(
      size /
      (1024 * 1024)
    ).toFixed(2)} Mo`;
  }

  return (
    <div className="space-y-4">

      {/* Titre */}

      <div>
        <div className="flex flex-wrap items-center gap-3">

          <h3 className="font-semibold text-slate-800">
            Photographie professionnelle
          </h3>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500">
            Facultatif
          </span>

        </div>

        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Personnalisez votre présentation sur le
          site internet de la maison de santé.
        </p>
      </div>

      {/* Champ de sélection invisible */}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleInputChange}
        disabled={disabled}
        aria-label="Sélectionner une photographie"
        className="hidden"
      />

      {/* Zone de dépôt */}

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          rounded-3xl border-2 border-dashed
          p-6 text-center transition-all duration-300
          sm:p-8
          ${
            isDragging
              ? "border-[#719F8B] bg-[#E8F3EC] scale-[1.01]"
              : "border-[#CBDDD2] bg-[#F8FAF9]"
          }
          ${disabled ? "opacity-60" : ""}
        `}
      >

        {/* Prévisualisation */}

        <div className="mx-auto flex h-32 w-32 items-center justify-center overflow-hidden rounded-full bg-[#E5EFE9] ring-4 ring-white shadow-sm">

          {preview || existingPhotoUrl ? (
            <img
              src={preview || existingPhotoUrl || ""}
              alt="Votre photographie professionnelle"
              className="h-full w-full object-cover"
            />
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-14 w-14 text-[#88B69A]"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
            </svg>
          )}

        </div>

        {/* Photographie sélectionnée */}

        {hasPhoto ? (
          <div className="mt-5">

            <div className="inline-flex items-center gap-2 rounded-full bg-[#E5EFE9] px-4 py-2 text-xs font-medium text-[#527D68]">
              <span aria-hidden="true">✓</span>

              {value
                ? "Nouvelle photographie sélectionnée"
                : "Photographie enregistrée"}
            </div>

            <p className="mt-3 break-all text-sm font-medium text-slate-700">
              {value?.name ||
                existingPhotoName ||
                "Photographie actuelle"}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {value
                ? formatSize(value.size)
                : "Photographie déjà enregistrée"}
            </p>

          </div>
        ) : (
          <div className="mt-5">

            <p className="font-medium text-slate-700">
              Glissez votre photographie ici
            </p>

            <p className="mt-2 text-sm text-slate-500">
              ou sélectionnez un fichier sur votre appareil
            </p>

          </div>
        )}

        {/* Boutons */}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">

          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="
              inline-flex items-center justify-center gap-2
              rounded-xl bg-[#719F8B]
              px-5 py-3 text-sm font-medium text-white
              shadow-sm transition-all duration-200
              hover:bg-[#608D79] hover:shadow-md
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-[#719F8B]
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M12 16V4" />
              <path d="m7 9 5-5 5 5" />
              <path d="M4 16v4h16v-4" />
            </svg>

            {hasPhoto
              ? "Remplacer"
              : "Choisir une photographie"}
          </button>

          {hasPhoto && (
            <button
              type="button"
              disabled={disabled}
              onClick={
                value
                  ? removePhoto
                  : removeExistingPhoto
              }
              className="
                rounded-xl border border-slate-200
                bg-white px-5 py-3 text-sm
                font-medium text-slate-600
                transition-all
                hover:border-red-200
                hover:bg-red-50 hover:text-red-600
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              Supprimer
            </button>
          )}

        </div>

        <p className="mt-4 text-xs text-slate-400">
          JPEG, PNG ou WebP · 3 Mo maximum
        </p>

      </div>

      {/* Message d'erreur */}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Consentement photographique */}

      {hasPhoto && (
        <label
          className={`
            flex items-start gap-3 rounded-2xl
            border p-4 transition-colors
            ${
              consent
                ? "border-[#B8D5C4] bg-[#F0F7F2]"
                : "border-slate-200 bg-white"
            }
            ${
              disabled
                ? "cursor-not-allowed opacity-60"
                : "cursor-pointer"
            }
          `}
        >

          <input
            type="checkbox"
            checked={consent}
            disabled={disabled}
            onChange={(event) =>
              onConsentChange(event.target.checked)
            }
            className="
              mt-1 h-4 w-4 shrink-0
              rounded accent-[#719F8B]
            "
          />

          <div>

            <p className="text-sm font-medium text-slate-700">
              Autorisation de publication
            </p>

            <p className="mt-1 text-sm leading-relaxed text-slate-500">
              J’autorise la publication de ma
              photographie sur le site internet
              de la MSP Aéromed, notamment dans
              le trombinoscope et sur ma page
              professionnelle.
            </p>

          </div>

        </label>
      )}

      {/* Information de confidentialité */}

      <div className="flex items-start gap-3 rounded-2xl bg-[#EDF3EF] p-4">

        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mt-0.5 h-5 w-5 shrink-0 text-[#719F8B]"
          aria-hidden="true"
        >
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11" />
          <path d="m9 12 2 2 4-4" />
        </svg>

        <div>

          <p className="text-sm font-medium text-[#527D68]">
            Confidentialité de votre photographie
          </p>

          <p className="mt-1 text-xs leading-relaxed text-[#527D68]">
            Votre photographie sera conservée dans
            un espace sécurisé. Elle ne sera pas
            publiée sans votre autorisation et
            une validation préalable.
          </p>

        </div>

      </div>

    </div>
  );
}