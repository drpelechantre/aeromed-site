
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SiteLayoutShell from "@/components/layout/SiteLayoutShell";

import type { Metadata } from "next";

import { getSiteSettings } from "@/lib/getSiteSettings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "MSP Aéromed | Toulouse Saint-Martin-du-Touch",
  description:
    "Maison de Santé Pluriprofessionnelle Aéromed à Toulouse Saint-Martin-du-Touch.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <SiteLayoutShell
      header={<Header settings={settings} />}
      footer={<Footer settings={settings} />}
    >
      {children}
    </SiteLayoutShell>
  );
}
