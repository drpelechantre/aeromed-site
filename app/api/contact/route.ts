
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { checkContactRateLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Requête invalide." },
        { status: 400 }
      );
    }

    const {
      firstName,
      lastName,
      organization,
      email,
      subject,
      message,
      confirmed,
      website,
    } = body;

    // Protection antispam : honeypot

    if (website) {
      return NextResponse.json(
        { error: "Requête invalide." },
        { status: 400 }
      );
    }

    // Confirmation obligatoire

    if (confirmed !== true) {
      return NextResponse.json(
        {
          error:
            "Vous devez confirmer le caractère non médical de votre demande.",
        },
        { status: 400 }
      );
    }

    // Validation des champs obligatoires

    const requiredFields = [
      firstName,
      lastName,
      email,
      subject,
      message,
    ];

    if (
      requiredFields.some(
        (field) =>
          typeof field !== "string" ||
          !field.trim()
      )
    ) {
      return NextResponse.json(
        { error: "Veuillez compléter les champs obligatoires." },
        { status: 400 }
      );
    }

    // Validation des longueurs

    if (
      firstName.length > 100 ||
      lastName.length > 100 ||
      email.length > 254 ||
      subject.length > 200 ||
      message.length > 3000 ||
      (organization != null &&
        (typeof organization !== "string" ||
          organization.length > 200))
    ) {
      return NextResponse.json(
        { error: "Un ou plusieurs champs sont invalides." },
        { status: 400 }
      );
    }

    // Validation de l'adresse e-mail

    const cleanEmail = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      return NextResponse.json(
        { error: "Adresse e-mail invalide." },
        { status: 400 }
      );
    }


// Protection antispam : limitation des envois

const ip =
  request.headers.get("x-vercel-forwarded-for")
    ?.split(",")[0]
    ?.trim() || "unknown";

try {
  const rateLimit = await checkContactRateLimit(ip);

  if (!rateLimit.success) {
    return NextResponse.json(
      { error: rateLimit.message },
      {
        status: 429,
        headers: {
          "Retry-After": String(
            Math.max(
              1,
              Math.ceil(
            ((rateLimit.reset ?? Date.now() + 900000) - Date.now()) / 1000
              )
            )
          ),
        },
      }
    );
  }
} catch {
  console.error("Service de limitation indisponible.");

  return NextResponse.json(
    {
      error:
        "Le formulaire est temporairement indisponible. Veuillez réessayer ultérieurement.",
    },
    { status: 503 }
  );
}


    // Vérification de la configuration

    const apiKey = process.env.RESEND_API_KEY;
    const contactEmail = process.env.CONTACT_EMAIL;
    const fromEmail = process.env.CONTACT_FROM_EMAIL;

    if (!apiKey || !contactEmail || !fromEmail) {
      console.error("Configuration Resend incomplète.");

      return NextResponse.json(
        { error: "Service temporairement indisponible." },
        { status: 500 }
      );
    }

    const resend = new Resend(apiKey);

    // Construction du message

    const emailContent = `
NOUVEAU MESSAGE — SITE WEB AÉROMED

Contact institutionnel et professionnel

----------------------------------------

Nom : ${lastName.trim()}
Prénom : ${firstName.trim()}
Structure : ${organization?.trim() || "Non renseignée"}
E-mail : ${cleanEmail}
Motif : ${subject.trim()}

----------------------------------------

MESSAGE

${message.trim()}

----------------------------------------

L'expéditeur a confirmé que sa demande ne concerne
ni une prise de rendez-vous, ni une demande de soins,
ni le suivi individuel d'un patient.

Message transmis depuis le formulaire institutionnel
du site www.msp-aeromed.fr.
    `;

    // Envoi via Resend

    const { error } = await resend.emails.send({
      from: `MSP Aéromed <${fromEmail}>`,
      to: [contactEmail],
      replyTo: cleanEmail,
      subject: "MSP Aéromed — Nouveau contact institutionnel",
      text: emailContent,
    });

    if (error) {
      console.error("Échec de l'envoi Resend.");

      return NextResponse.json(
        { error: "Impossible d'envoyer le message." },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { success: true },
      { status: 200 }
    );

  } catch {
    return NextResponse.json(
      { error: "Impossible de traiter la demande." },
      { status: 500 }
    );
  }
}
