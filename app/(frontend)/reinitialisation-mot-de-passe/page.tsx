import type { Metadata } from "next";
import ResetPasswordForm from "./ResetPasswordForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Réinitialisation du mot de passe | Aéromed",
  robots: {
    index: false,
    follow: false,
  },
  referrer: "no-referrer",
};

type Props = {
  searchParams: Promise<{
    token?: string | string[];
  }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: Props) {
  const params = await searchParams;

  const token =
    typeof params.token === "string"
      ? params.token
      : "";

  return <ResetPasswordForm token={token} />;
}