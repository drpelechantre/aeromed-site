
import { NextResponse } from "next/server";
import { getPayload } from "payload";
import { get } from "@vercel/blob";
import config from "@payload-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PRIVILEGED_ROLES = [
  "admin",
  "manager",
  "reader",
];

const ALLOWED_ROLES = [
  ...PRIVILEGED_ROLES,
  "professional",
];

const SECURITY_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "same-origin",
};

function errorResponse(
  message: string,
  status: number
) {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    {
      status,
      headers: SECURITY_HEADERS,
    }
  );
}

function getRelationId(value: any): number | undefined {
  if (typeof value === "number") {
    return value;
  }

  if (
    value &&
    typeof value === "object" &&
    typeof value.id === "number"
  ) {
    return value.id;
  }

  return undefined;
}

export async function GET(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const payload = await getPayload({ config });

    // 1. Authentification

    const { user } = await payload.auth({
      headers: request.headers,
    });

    if (!user) {
      return errorResponse(
        "Vous devez être connecté.",
        401
      );
    }

    // 2. Vérification du rôle

    if (
      !user.role ||
      !ALLOWED_ROLES.includes(user.role)
    ) {
      return errorResponse(
        "Vous ne disposez pas des autorisations nécessaires.",
        403
      );
    }

    // 3. Validation de l'identifiant

    const { id } = await context.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return errorResponse(
        "Photographie introuvable.",
        404
      );
    }

    const photoId = Number(id);

    if (!Number.isSafeInteger(photoId)) {
      return errorResponse(
        "Photographie introuvable.",
        404
      );
    }

    // 4. Recherche de la photographie
    // Accès serveur uniquement : les permissions
    // de la collection restent fermées aux professionnels.

    const photo = await payload.findByID({
      collection: "contribution-media",
      id: photoId,
      depth: 0,
      overrideAccess: true,
    }).catch(() => null);

    if (!photo || !photo.blobPathname) {
      return errorResponse(
        "Photographie introuvable.",
        404
      );
    }

    // 5. Vérification de propriété

    const isPrivileged = PRIVILEGED_ROLES.includes(
      user.role
    );

    if (!isPrivileged) {
      const uploadedById = getRelationId(
        photo.uploadedBy
      );

      // La photographie doit avoir été transmise
      // par le professionnel connecté.

      if (uploadedById !== Number(user.id)) {
        return errorResponse(
          "Photographie introuvable.",
          404
        );
      }

      // Vérification supplémentaire :
      // elle doit être rattachée à sa contribution.

      const ownership = await payload.find({
        collection: "contributions",
        where: {
          and: [
            {
              submittedBy: {
                equals: user.id,
              },
            },
            {
              privatePhoto: {
                equals: photoId,
              },
            },
            {
              status: {
                not_equals: "archived",
              },
            },
          ],
        },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      });

      if (ownership.docs.length === 0) {
        return errorResponse(
          "Photographie introuvable.",
          404
        );
      }
    }

    // 6. Vérification du chemin privé

    const validPath =
      /^contributions\/photos\/[0-9a-f-]{36}\.webp$/i;

    if (!validPath.test(photo.blobPathname)) {
      return errorResponse(
        "Photographie indisponible.",
        404
      );
    }

    // 7. Récupération du token privé

    const token =
      process.env.CONTRIBUTION_BLOB_READ_WRITE_TOKEN;

    if (!token) {
      throw new Error(
        "Le stockage privé n'est pas configuré."
      );
    }

    // 8. Lecture de la photographie

    const blob = await get(
      photo.blobPathname,
      {
        access: "private",
        token,
      }
    );

    if (
      !blob ||
      blob.statusCode !== 200 ||
      !blob.stream
    ) {
      return errorResponse(
        "Photographie introuvable ou indisponible.",
        404
      );
    }

    // 9. Transmission sécurisée

    return new Response(blob.stream, {
      status: 200,
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": "image/webp",
        "Content-Disposition":
          `inline; filename="photo-${photoId}.webp"`,
      },
    });

  } catch (error) {
    console.error(
      "Erreur de lecture d'une photographie privée",
      error
    );

    return errorResponse(
      "Impossible de récupérer la photographie.",
      500
    );
  }
}
