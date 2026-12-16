
import type { ComponentType } from "react";

import HeroRenderer from "./blocks/HeroRenderer";
import ProfessionalsRenderer from "./blocks/ProfessionalsRenderer";
import SectionTitleRenderer from "./blocks/SectionTitleRenderer";
import CTARenderer from "./blocks/CTARenderer";
import RichTextRenderer from "./blocks/RichTextRenderer";
import HeroImageRenderer from "./blocks/HeroImageRenderer";
import CardsRenderer from "./blocks/CardsRenderer";
import FeaturesRenderer from "./blocks/FeaturesRenderer";
import StatsRenderer from "./blocks/StatsRenderer";
import FAQRenderer from "./blocks/FAQRenderer";
import GalleryRenderer from "./blocks/GalleryRenderer";
import ArticlesRenderer from "./blocks/ArticlesRenderer";
import MapRenderer from "./blocks/MapRenderer";
import PartnersRenderer from "./blocks/PartnersRenderer";
import DownloadRenderer from "./blocks/DownloadRenderer";
import AnnouncementsRenderer from "./blocks/AnnouncementsRenderer";
import AppointmentsRenderer from "./blocks/AppointmentsRenderer";
import ContactFormRenderer from "./blocks/ContactFormRenderer";
import ContributionFormRenderer from "./blocks/ContributionFormRenderer";

export type InitialContribution = {
  id: string;
  fields: Record<string, string | boolean>;
  publicationConsent: boolean;
  photoConsent: boolean;
  status: string;
  privatePhotoId: string | null;
};

type Block = {
  id?: string | number | null;
  blockType: string;
  [key: string]: unknown;
};

type PageRendererProps = {
  blocks?: Block[] | null;
  initialContribution?: InitialContribution | null;
};

const renderers: Record<string, ComponentType<any>> = {
  hero: HeroRenderer,
  heroImage: HeroImageRenderer,
  professionals: ProfessionalsRenderer,
  sectionTitle: SectionTitleRenderer,
  cta: CTARenderer,
  richText: RichTextRenderer,
  cards: CardsRenderer,
  features: FeaturesRenderer,
  stats: StatsRenderer,
  faq: FAQRenderer,
  gallery: GalleryRenderer,
  articles: ArticlesRenderer,
  announcements: AnnouncementsRenderer,
  map: MapRenderer,
  partners: PartnersRenderer,
  download: DownloadRenderer,
  appointments: AppointmentsRenderer,
  contactForm: ContactFormRenderer,
  contributionForm: ContributionFormRenderer,
};

export default function PageRenderer({
  blocks,
  initialContribution,
}: PageRendererProps) {
  if (!blocks || blocks.length === 0) {
    return null;
  }

  let alternatingIndex = 0;

  return (
    <main>
      {blocks.map((block, index) => {
        const Renderer = renderers[block.blockType];

        if (!Renderer) {
          return null;
        }

        const key =
          block.id ?? `${block.blockType}-${index}`;

        const hasSpecialBackground = [
          "hero",
          "heroImage",
          "cta",
          "contactForm",
          "contributionForm",
        ].includes(block.blockType);

        if (hasSpecialBackground) {
          return (
            <div key={key}>
              {block.blockType === "contributionForm" ? (
                <ContributionFormRenderer
                  block={block}
                  initialContribution={initialContribution}
                />
              ) : (
                <Renderer block={block} />
              )}
            </div>
          );
        }

        const isGradient =
          alternatingIndex % 2 === 1;

        alternatingIndex += 1;

        return (
          <section
            key={key}
            className={
              isGradient
                ? "bg-gradient-to-br from-[#F1F7F3] via-[#F8FAF9] to-[#EEF4FA]"
                : "bg-white"
            }
          >
            <Renderer block={block} />
          </section>
        );
      })}
    </main>
  );
}
