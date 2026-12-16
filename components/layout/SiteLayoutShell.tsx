
"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type Props = {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
};

export default function SiteLayoutShell({
  header,
  footer,
  children,
}: Props) {
  const pathname = usePathname();

  const isProfessionalSpace =
    pathname === "/espace-pro" ||
    pathname.startsWith("/espace-pro/");

  return (
    <>
      {!isProfessionalSpace && header}

      <main className="flex-1">
        {children}
      </main>

      {!isProfessionalSpace && footer}
    </>
  );
}
