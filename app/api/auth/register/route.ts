
import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";
import { timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

function codesMatch(
  provided: string,
  expected: string
) {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);

  if (a.length !== b.length) {
    return false;
  }

  return timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  try {
    // Protection contre les requêtes externes

    const origin = request.headers.get("origin");

    if (origin !== new URL(request.url).origin) {
      return json(
        {
          success: false,
          message: "Requête non autorisée.",
        },
        403
      );
    }

    // Vérification de la configuration

    const registrationCode =
      process.env.MSP_REGISTRATION_CODE;

    if (!registrationCode) {
      return json(
        {
          success: false,
          message:
            "Les inscriptions sont actuellement indisponibles.",
        },
        503
      );
    }

    // Lecture et validation des données

    let body;

    try {
      body = await request.json();
    } catch {
      return json(
        {
          success: false,
          message: "Données invalides.",
        },
        400
      );
    }

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return json(
        {
          success: false,
          message: "Données invalides.",
        },
        400
      );
    }

    const firstName =
      typeof body.firstName === "string"
        ? body.firstName.trim()
        : "";

    const lastName =
      typeof body.lastName === "string"
        ? body.lastName.trim()
        : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password =
      typeof body.password === "string"
        ? body.password
        : "";

    const passwordConfirmation =
      typeof body.passwordConfirmation === "string"
        ? body.passwordConfirmation
        : "";

    const providedCode =
      typeof body.registrationCode === "string"
        ? body.registrationCode.trim()
        : "";

    // Vérification de l'identité

    if (
      firstName.length < 1 ||
      firstName.length > 100 ||
      lastName.length < 1 ||
      lastName.length > 100
    ) {
      return json(
        {
          success: false,
          message:
            "Veuillez renseigner votre prénom et votre nom.",
        },
        400
      );
    }

    const fullName = `${firstName} ${lastName}`;

    // Vérification de l'adresse e-mail

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      email.length > 254 ||
      !emailRegex.test(email)
    ) {
      return json(
        {
          success: false,
          message:
            "Veuillez renseigner une adresse e-mail valide.",
        },
        400
      );
    }

    // Vérification du mot de passe

    if (
      password.length < 12 ||
      password.length > 128
    ) {
      return json(
        {
          success: false,
          message:
            "Le mot de passe doit contenir entre 12 et 128 caractères.",
        },
        400
      );
    }

    if (password !== passwordConfirmation) {
      return json(
        {
          success: false,
          message:
            "Les mots de passe ne correspondent pas.",
        },
        400
      );
    }

    // Vérification du code d'inscription MSP

    if (
      providedCode.length > 256 ||
      !codesMatch(providedCode, registrationCode)
    ) {
      return json(
        {
          success: false,
          message: "Code d'inscription incorrect.",
        },
        403
      );
    }

    const payload = await getPayload({ config });

    // Création du compte avec les droits minimaux

    try {
      await payload.create({
        collection: "users",

        overrideAccess: true,

        data: {
          firstName,
          lastName,
          fullName,
          email,
          password,

          // Rôle imposé exclusivement côté serveur
          role: "professional",
        },
      });
    } catch {
      return json(
        {
          success: false,
          message:
            "Impossible de créer le compte. Si vous possédez déjà un compte, essayez de vous connecter.",
        },
        400
      );
    }

    return json(
      {
        success: true,
        message:
          "Votre compte a été créé avec succès. Vous pouvez maintenant vous connecter.",
      },
      201
    );

  } catch {
    return json(
      {
        success: false,
        message:
          "Une erreur est survenue lors de l'inscription.",
      },
      500
    );
  }
}
