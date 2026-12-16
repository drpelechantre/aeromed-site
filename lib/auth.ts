
import "server-only";

import { getPayload } from "payload";
import config from "@payload-config";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export type UserRole =
  | "admin"
  | "manager"
  | "reader"
  | "professional";

export async function getCurrentUser() {
  const payload = await getPayload({ config });

  const requestHeaders = await headers();

  const { user } = await payload.auth({
    headers: requestHeaders,
  });

  return user;
}

export async function requireUser(
  allowedRoles: UserRole[] = [
    "admin",
    "manager",
    "reader",
    "professional",
  ]
) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/connexion");
  }

  if (
    !user.role ||
    !allowedRoles.includes(user.role as UserRole)
  ) {
    redirect("/");
  }

  return user;
}
