
import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_ROLES = [
  "admin",
  "manager",
];

const ALLOWED_STATUSES = [
  "pending",
  "review",
  "incomplete",
  "approved",
  "archived",
] as const;

type AllowedStatus =
  (typeof ALLOWED_STATUSES)[number];

const MAX_NOTES_LENGTH = 10000;

function json(
  data: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
    },
  });
}

function isAllowedStatus(
  value: unknown
): value is AllowedStatus {
  return (
    typeof value === "string" &&
    ALLOWED_STATUSES.includes(
      value as AllowedStatus
    )
  );
}

export async function PATCH(
  request: Request,
  context: {
    params: Promise<{
      id: string;
    }>;
  }
) {
  try {
    const payload = await getPayload({
      config,
    });

    // Authentification

    const { user } = await payload.auth({
      headers: request.headers,
    });

    if (!user) {
      return json(
        {
          success: false,
          message: "Authentification requise.",
        },
        401
      );
    }

    // Vérification des permissions

    if (
      !user.role ||
      !ALLOWED_ROLES.includes(user.role)
    ) {
      return json(
        {
          success: false,
          message: "Accès non autorisé.",
        },
        403
      );
    }

    // Protection contre les requêtes externes

    const origin =
      request.headers.get("origin");

    const expectedOrigin =
      new URL(request.url).origin;

    if (origin !== expectedOrigin) {
      return json(
        {
          success: false,
          message: "Origine non autorisée.",
        },
        403
      );
    }

    // Vérification de l'identifiant

    const { id } = await context.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return json(
        {
          success: false,
          message: "Identifiant invalide.",
        },
        400
      );
    }

    const contributionId = Number(id);

    if (
      !Number.isSafeInteger(contributionId)
    ) {
      return json(
        {
          success: false,
          message: "Identifiant invalide.",
        },
        400
      );
    }

    // Lecture du contenu de la requête

    let body: Record<string, unknown>;

    try {
      const rawBody = await request.text();

      if (
        Buffer.byteLength(rawBody, "utf8") >
        65536
      ) {
        return json(
          {
            success: false,
            message: "Requête trop volumineuse.",
          },
          413
        );
      }

      const parsed = JSON.parse(rawBody);

      if (
        !parsed ||
        typeof parsed !== "object" ||
        Array.isArray(parsed)
      ) {
        throw new Error("Format invalide");
      }

      body = parsed;
    } catch {
      return json(
        {
          success: false,
          message: "Requête invalide.",
        },
        400
      );
    }

    const { status, internalNotes } = body;

    // Validation du statut

    if (!isAllowedStatus(status)) {
      return json(
        {
          success: false,
          message: "Statut invalide.",
        },
        400
      );
    }

    // Validation des notes internes

    if (
      internalNotes !== undefined &&
      (
        typeof internalNotes !== "string" ||
        internalNotes.length >
          MAX_NOTES_LENGTH
      )
    ) {
      return json(
        {
          success: false,
          message: "Notes internes invalides.",
        },
        400
      );
    }

    // Recherche de la contribution

    const result = await payload.find({
      collection: "contributions",
      where: {
        id: {
          equals: contributionId,
        },
      },
      limit: 1,
      depth: 0,
      overrideAccess: false,
      user,
    });

    const contribution = result.docs[0];

    if (!contribution) {
      return json(
        {
          success: false,
          message: "Contribution introuvable.",
        },
        404
      );
    }

    // Protection des contributions publiées

    if (contribution.status === "published") {
      return json(
        {
          success: false,
          message:
            "Une contribution publiée nécessite une procédure spécifique de modification.",
        },
        409
      );
    }

    // Vérification du consentement

    if (
      status === "approved" &&
      !contribution.publicationConsent
    ) {
      return json(
        {
          success: false,
          message:
            "La publication des informations n'a pas été autorisée par le professionnel.",
        },
        409
      );
    }

    // Mise à jour des informations

    const updated = await payload.update({
      collection: "contributions",
      id: contributionId,

      data: {
        status,

        ...(typeof internalNotes === "string"
          ? {
              internalNotes:
                internalNotes.trim(),
            }
          : {}),

        reviewedBy: user.id,

        reviewedAt:
          new Date().toISOString(),
      },

      overrideAccess: true,
      user,
    });

    return json({
      success: true,
      message:
        "Contribution mise à jour avec succès.",

      contribution: {
        id: updated.id,
        status: updated.status,
        internalNotes: updated.internalNotes,
        reviewedAt: updated.reviewedAt,
      },
    });
  } catch (error) {
    console.error(
      "Erreur de mise à jour de contribution",
      error
    );

    return json(
      {
        success: false,
        message:
          "Impossible de modifier la contribution.",
      },
      500
    );
  }
}
