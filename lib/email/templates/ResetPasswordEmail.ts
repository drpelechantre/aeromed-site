
import { BaseEmail } from "./BaseEmail";

type ResetPasswordEmailProps = {
  fullName?: string | null;
  token: string;
};

export const RESET_PASSWORD_EXPIRATION = 30 * 60 * 1000;

export const RESET_PASSWORD_SUBJECT =
  "Aéromed — Réinitialisation de votre mot de passe";

export function ResetPasswordEmail({
  fullName,
  token,
}: ResetPasswordEmailProps): string {
  const siteUrl = process.env.SITE_URL;

  if (!siteUrl) {
    throw new Error("SITE_URL n'est pas configurée.");
  }

  if (!token) {
    throw new Error(
      "Le jeton de réinitialisation est manquant."
    );
  }

  const resetUrl = new URL(
    "/reinitialisation-mot-de-passe",
    siteUrl
  );

  resetUrl.searchParams.set("token", token);

  return BaseEmail({
    eyebrow: "Espace professionnel · Sécurité",

    title: "Réinitialisation de votre mot de passe",

    preheader:
      "Choisissez un nouveau mot de passe pour votre espace professionnel Aéromed.",

    paragraphs: [
      fullName?.trim()
        ? `Bonjour ${fullName.trim()},`
        : "Bonjour,",

      "Nous avons reçu une demande de réinitialisation du mot de passe associé à votre espace professionnel de la Maison de Santé Aéromed.",

      "Pour définir un nouveau mot de passe et retrouver l'accès à votre compte, cliquez sur le bouton ci-dessous.",

      "Ce lien est valable pendant 30 minutes.",
    ],

    buttonLabel: "Réinitialiser mon mot de passe",

    buttonUrl: resetUrl.toString(),

    notice:
      "Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer ce message. Votre mot de passe actuel restera inchangé. Pour votre sécurité, ne transmettez jamais ce lien à une autre personne.",

    footerNote:
      "Ce message a été envoyé automatiquement dans le cadre de la sécurisation de votre espace professionnel.",
  });
}
