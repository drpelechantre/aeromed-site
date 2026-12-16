
import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";

import {
  storeContributionPhoto,
  deleteContributionPhoto,
  PhotoValidationError,
} from "@/lib/contributionStorage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_ROLES = [
  "admin",
  "manager",
  "reader",
  "professional",
];

const PRIVILEGED_ROLES = [
  "admin",
  "manager",
];

const TEXT_FIELDS = [
  "fullName",
  "profession",
  "specialty",
  "contactEmail",
  "biography",
  "expertise",
  "qualifications",
  "career",
  "languages",
  "location",
  "phone",
  "appointmentUrl",
  "openingHours",
  "appointmentInstructions",
  "patientInstructions",
  "billing",
  "protocols",
  "projects",
  "prevention",
  "research",
  "teaching",
  "additionalContent",
  "resources",
  "suggestions",
] as const;

const MAX_TEXT_LENGTH = 10000;
const MAX_JSON_LENGTH = 300000;
const MAX_REQUEST_SIZE = 4 * 1024 * 1024;

const SECURITY_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
};

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { success: false, message },
    { status, headers: SECURITY_HEADERS }
  );
}

function relationId(value: any): number | undefined {
  if (typeof value === "number") return value;

  if (value && typeof value === "object" && typeof value.id === "number") {
    return value.id;
  }

  return undefined;
}

async function authenticate(request: Request) {
  const payload = await getPayload({ config });

  const { user } = await payload.auth({
    headers: request.headers,
  });

  if (!user) {
    return { payload, user: null, error: "Vous devez être connecté." };
  }

  if (!user.role || !ALLOWED_ROLES.includes(user.role)) {
    return {
      payload,
      user: null,
      error: "Vous ne disposez pas des autorisations nécessaires.",
    };
  }

  return { payload, user, error: null };
}

async function findOwnContribution(payload: any, userId: number) {
  const result = await payload.find({
    collection: "contributions",
    where: {
      and: [
        { submittedBy: { equals: userId } },
        { status: { not_equals: "archived" } },
      ],
    },
    sort: "-createdAt",
    limit: 2,
    depth: 0,
    overrideAccess: true,
  });

  if (result.docs.length > 1) {
    throw new Error("MULTIPLE_CONTRIBUTIONS");
  }

  return result.docs[0] ?? null;
}

async function deleteMedia(
  payload: any,
  id: number,
  pathname: string | null
) {
  await payload.delete({
    collection: "contribution-media",
    id,
    overrideAccess: true,
  });

  if (pathname) {
    await deleteContributionPhoto(pathname);
  }
}

// GET : récupération de la contribution du compte connecté.

export async function GET(request: Request) {
  try {
    const { payload, user, error } = await authenticate(request);

    if (error || !user) {
      return errorResponse(error || "Accès refusé.", 401);
    }

    const contribution = await findOwnContribution(payload, user.id);

    if (!contribution) {
      return NextResponse.json(
        { success: true, exists: false, contribution: null },
        { headers: SECURITY_HEADERS }
      );
    }

    const data: Record<string, unknown> = {};

    for (const field of TEXT_FIELDS) {
      data[field] = contribution[field] ?? "";
    }

    return NextResponse.json(
      {
        success: true,
        exists: true,
        contribution: {
          id: contribution.id,
          status: contribution.status,
          dedicatedPage: contribution.dedicatedPage ?? false,
          publicationConsent: contribution.publicationConsent ?? false,
          photoConsent: contribution.photoConsent ?? false,
          hasPhoto: Boolean(contribution.privatePhoto),
          data,
        },
      },
      { headers: SECURITY_HEADERS }
    );

  } catch (error) {
    if (error instanceof Error && error.message === "MULTIPLE_CONTRIBUTIONS") {
      return errorResponse(
        "Plusieurs contributions sont associées à votre compte. Contactez un administrateur.",
        409
      );
    }

    console.error("Erreur de récupération de contribution", error);

    return errorResponse(
      "Impossible de récupérer votre contribution.",
      500
    );
  }
}

// POST : création ou modification.

export async function POST(request: Request) {
  let storedPathname: string | null = null;
  let privatePhotoId: number | undefined;
  let contributionSaved = false;
  let payload: any;

  try {
    const auth = await authenticate(request);
    payload = auth.payload;

    const { user, error } = auth;

    if (error || !user) {
      return errorResponse(error || "Accès refusé.", 401);
    }

    // Vérification de l'origine.

    const origin = request.headers.get("origin");

    if (!origin || origin !== new URL(request.url).origin) {
      return errorResponse(
        "Origine de la requête non autorisée.",
        403
      );
    }

    // Vérification de la taille.

    const contentLength = request.headers.get("content-length");

    if (contentLength && Number(contentLength) > MAX_REQUEST_SIZE) {
      return errorResponse(
        "La contribution est trop volumineuse.",
        413
      );
    }

    // Lecture des données.

    const contentType = request.headers.get("content-type") || "";

    let rawData: unknown;
    let photo: File | null = null;

    try {
      if (contentType.includes("multipart/form-data")) {
        const formData = await request.formData();

        const contribution = formData.get("contribution");

        if (
          typeof contribution !== "string" ||
          contribution.length > MAX_JSON_LENGTH
        ) {
          return errorResponse(
            "Les données du questionnaire sont invalides.",
            400
          );
        }

        rawData = JSON.parse(contribution);

        const uploadedPhoto = formData.get("photo");

        if (uploadedPhoto !== null) {
          if (!(uploadedPhoto instanceof File)) {
            return errorResponse(
              "Le fichier transmis est invalide.",
              400
            );
          }

          if (uploadedPhoto.size > 0) {
            photo = uploadedPhoto;
          }
        }

      } else if (contentType.includes("application/json")) {
        const text = await request.text();

        if (text.length > MAX_JSON_LENGTH) {
          return errorResponse(
            "Les données transmises sont trop volumineuses.",
            413
          );
        }

        rawData = JSON.parse(text);

      } else {
        return errorResponse(
          "Format de requête non pris en charge.",
          415
        );
      }

    } catch {
      return errorResponse(
        "Impossible de lire les données transmises.",
        400
      );
    }

    // Validation de la structure.

    if (
      !rawData ||
      typeof rawData !== "object" ||
      Array.isArray(rawData)
    ) {
      return errorResponse("Données invalides.", 400);
    }

    const body = rawData as Record<string, unknown>;

    if (
      typeof body.fullName !== "string" ||
      !body.fullName.trim() ||
      typeof body.profession !== "string" ||
      !body.profession.trim()
    ) {
      return errorResponse(
        "Le nom, le prénom et la profession sont obligatoires.",
        400
      );
    }

    // Validation des champs textuels.

    const data: Record<string, string> = {};

    for (const field of TEXT_FIELDS) {
      const value = body[field];

      if (value === undefined || value === null) {
        data[field] = "";
        continue;
      }

      if (typeof value !== "string") {
        return errorResponse(`Le champ ${field} est invalide.`, 400);
      }

      if (value.length > MAX_TEXT_LENGTH) {
        return errorResponse(`Le champ ${field} est trop long.`, 400);
      }

      data[field] = value.trim();
    }

    // Validation du lien de rendez-vous.

    if (data.appointmentUrl) {
      try {
        const url = new URL(data.appointmentUrl);

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error("Protocole invalide");
        }
      } catch {
        return errorResponse(
          "Le lien de prise de rendez-vous est invalide.",
          400
        );
      }
    }

    // Consentements et suppression.

    const publicationConsent =
      body.publicationConsent === true;

    const removeExistingPhoto =
      body.removeExistingPhoto === true;

    const requestedPhotoConsent =
      body.photoConsent === true;

    if (photo && removeExistingPhoto) {
      return errorResponse(
        "La demande de remplacement et de suppression est contradictoire.",
        400
      );
    }

    if (photo && !requestedPhotoConsent) {
      return errorResponse(
        "Vous devez autoriser l'utilisation de votre nouvelle photographie.",
        400
      );
    }

    // Recherche de la contribution existante.

    const existing = await findOwnContribution(payload, user.id);

    if (
      existing &&
      !["pending", "incomplete", "review"].includes(existing.status)
    ) {
      return errorResponse(
        "Votre contribution est déjà validée ou publiée. Contactez un administrateur pour demander une modification.",
        409
      );
    }

    const oldPhotoId = existing
      ? relationId(existing.privatePhoto)
      : undefined;

    // Consentement final :
    // - nouvelle photo : nouveau consentement obligatoire ;
    // - photo conservée : consentement transmis par le professionnel ;
    // - photo supprimée : consentement révoqué.

    const finalPhotoConsent = photo
      ? requestedPhotoConsent
      : oldPhotoId && !removeExistingPhoto
        ? requestedPhotoConsent
        : false;

    // Récupération du chemin de l'ancienne photo si nécessaire.

    let oldPhotoPathname: string | null = null;

    if (oldPhotoId && (photo || removeExistingPhoto)) {
      const oldMedia = await payload.findByID({
        collection: "contribution-media",
        id: oldPhotoId,
        depth: 0,
        overrideAccess: true,
      });

      oldPhotoPathname = oldMedia.blobPathname || null;
    }

    // Création de la nouvelle photographie.

    if (photo) {
      const storedPhoto = await storeContributionPhoto(photo);

      storedPathname = storedPhoto.blobPathname;

      const media = await payload.create({
        collection: "contribution-media",
        overrideAccess: true,
        data: {
          filename: storedPhoto.filename,
          blobPathname: storedPhoto.blobPathname,
          mimeType: storedPhoto.mimeType,
          filesize: storedPhoto.filesize,
          width: storedPhoto.width,
          height: storedPhoto.height,
          uploadedBy: user.id,
          status: "pending",
        },
      });

      privatePhotoId = media.id;
    }

    // Préparation des données autorisées.

    const contributionData: Record<string, unknown> = {
      ...data,
      fullName: data.fullName,
      profession: data.profession,
      dedicatedPage: body.dedicatedPage === true,
      publicationConsent,
      photoConsent: finalPhotoConsent,
    };

    if (privatePhotoId !== undefined) {
      contributionData.privatePhoto = privatePhotoId;
    } else if (removeExistingPhoto) {
      contributionData.privatePhoto = null;
    }

    let savedContribution;

    if (existing) {
      savedContribution = await payload.update({
        collection: "contributions",
        id: existing.id,
        overrideAccess: true,
        data: {
          ...contributionData,
          status: "pending",
        },
      });

    } else {
      savedContribution = await payload.create({
        collection: "contributions",
        overrideAccess: true,
        draft: false,
        data: {
          ...contributionData,
          submittedBy: user.id,
          ...(privatePhotoId !== undefined
            ? { privatePhoto: privatePhotoId }
            : {}),
          status: "pending",
        },
      });
    }

    contributionSaved = true;

    // Suppression de l'ancienne photo seulement après
    // confirmation de la mise à jour de la contribution.

    if (
      oldPhotoId &&
      (privatePhotoId !== undefined || removeExistingPhoto)
    ) {
      try {
        await deleteMedia(
          payload,
          oldPhotoId,
          oldPhotoPathname
        );
      } catch (cleanupError) {
        console.error(
          "Erreur de suppression de l'ancienne photographie",
          cleanupError
        );
      }
    }

    return NextResponse.json(
      {
        success: true,
        id: savedContribution.id,
        updated: Boolean(existing),
        message: existing
          ? "Votre contribution a bien été mise à jour et sera relue."
          : "Votre contribution a bien été enregistrée.",
      },
      {
        status: existing ? 200 : 201,
        headers: SECURITY_HEADERS,
      }
    );

  } catch (error) {
    // Nettoyage de la nouvelle photo si l'enregistrement
    // de la contribution a échoué.

    if (!contributionSaved) {
      if (privatePhotoId !== undefined && payload) {
        try {
          await payload.delete({
            collection: "contribution-media",
            id: privatePhotoId,
            overrideAccess: true,
          });
        } catch (cleanupError) {
          console.error(
            "Erreur de nettoyage du média",
            cleanupError
          );
        }
      }

      if (storedPathname) {
        try {
          await deleteContributionPhoto(storedPathname);
        } catch (cleanupError) {
          console.error(
            "Erreur de nettoyage du stockage privé",
            cleanupError
          );
        }
      }
    }

    if (error instanceof PhotoValidationError) {
      return errorResponse(error.message, 400);
    }

    if (
      error instanceof Error &&
      error.message === "MULTIPLE_CONTRIBUTIONS"
    ) {
      return errorResponse(
        "Plusieurs contributions sont associées à votre compte. Contactez un administrateur.",
        409
      );
    }

    console.error("Erreur de transmission de contribution", error);

    return errorResponse(
      "Une erreur est survenue lors de l'enregistrement de votre contribution.",
      500
    );
  }
}
