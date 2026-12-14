import type { Page } from "@/payload-types";
import { ProfileCover, ProfileStory, ProfileNumbers, ProfileTimeline, ProfileValues, ProfileContact } from "./CorporateSections";
import { VisualGuide } from "./VisualGuide";
import { ClinicHero } from "./ClinicHero";
import { ProductStage } from "./ProductStage";
import { ActionGuide } from "./QuoteGuide";
import { ChairGuide } from "./ChairGuide";
import { HeroBlock } from "@/components/blocks/HeroBlock";
import { HeroSliderBlock } from "@/components/blocks/HeroSliderBlock";
import { ContentBlock } from "@/components/blocks/ContentBlock";
import { MediaTextBlock } from "@/components/blocks/MediaTextBlock";
import { TimelineBlock } from "@/components/blocks/TimelineBlock";
import { ProductCategoryShowcaseBlock } from "@/components/blocks/ProductCategoryShowcaseBlock";
import { VideoMediaBlock } from "@/components/blocks/VideoMediaBlock";
import { FeaturesBlock } from "@/components/blocks/FeaturesBlock";
import { FeaturedProductsBlock } from "@/components/blocks/FeaturedProductsBlock";
import { FAQBlock } from "@/components/blocks/FAQBlock";
import { TestimonialBlock } from "@/components/blocks/TestimonialBlock";
import { StatsBlock } from "@/components/blocks/StatsBlock";
import { GalleryBlock } from "@/components/blocks/GalleryBlock";
import { LogoSliderBlock } from "@/components/blocks/LogoSliderBlock";
import { LocationBlock } from "@/components/blocks/LocationBlock";
import { TeamBlock } from "@/components/blocks/TeamBlock";
import { NewsletterBlock } from "@/components/blocks/NewsletterBlock";
import { CertificateGridBlock } from "@/components/blocks/CertificateGridBlock";
import { ProcessBlock } from "@/components/blocks/ProcessBlock";
import { CTABlock } from "@/components/blocks/CTABlock";
import { ContactFormBlock } from "@/components/blocks/ContactFormBlock";
import { NewsFeedBlock } from "@/components/blocks/NewsFeedBlock";

type BlockItem = {
  id?: string | number | null;
  blockType?: string | null;
  [key: string]: unknown;
};

type RenderContext = {
  pageTitle?: string;
  pageDesign?: Page["pageDesign"];
  pageSlug?: string;
  isHome?: boolean;
};

type RenderBlocksProps = {
  blocks?: unknown[] | null;
  context?: RenderContext;
};

function UnknownBlock({ blockType }: { blockType?: string | null }) {
  if (process.env.NODE_ENV !== "development") return null;

  return (
    <section className="border-y border-error/20 bg-error/10 p-6 text-center font-medium text-error">
      Tanımsız blok: {String(blockType || "bilinmiyor")}
    </section>
  );
}

export async function RenderBlocks({ blocks, context }: RenderBlocksProps) {
  if (!blocks || blocks.length === 0) return null;

  const corporate = context?.pageDesign === "corporate" || context?.pageDesign === "istanbul";
  const office = blocks.findIndex(item => {
    const row = item as BlockItem;
    return row.blockType === "location" && Array.isArray(row.locations) && row.locations.length > 0;
  });
  const firstForm = blocks.findIndex(item => (item as BlockItem).blockType === "contactForm");
  return blocks.map((rawBlock, index) => {
    const block = rawBlock as BlockItem;
    const key = String(block.id || `${block.blockType || "block"}-${index}`);
    const props = block as any;

    switch (block.blockType) {
      case "productScene":
        return <ClinicHero key={key} block={props} first={index === 0} />;
      case "visualGuide":
        return <VisualGuide key={key} block={props} />;
      case "productStage":
        return <ProductStage key={key} block={props} />;
      case "actionGuide":
        return <ActionGuide key={key} block={props} />;
      case "hero":
        if (corporate && (
          (!props.backgroundImage && !props.mobileBackgroundImage) ||
          (props.contentAlignment === "left" && props.theme === "dark" &&
            props.backgroundImage?.mimeType?.startsWith("image/"))
        )) {
          return <ProfileCover key={key} block={props} pageTitle={context?.pageTitle} skyline={context?.pageDesign === "istanbul"} />;
        }
        return (
          <HeroBlock
            key={key}
            {...props}
            pageTitle={context?.pageTitle}
            pageSlug={context?.pageSlug}
            isHome={context?.isHome}
          />
        );
      case "heroSlider":
        return <HeroSliderBlock key={key} {...props} />;
      case "content":
        return <ContentBlock key={key} {...props}
          legal={["privacy-policy", "delivery-and-returns", "distance-sales-agreement"].includes(context?.pageSlug ?? "")} />;
      case "mediaText":
        if (props.layoutMode === "disclosure") {
          return <ChairGuide key={key} {...props} />;
        }
        if (corporate) return <ProfileStory key={key} block={props} />;
        return <MediaTextBlock key={key} {...props} />;
      case "timeline":
        if (corporate && !props.items?.some((item: { image?: unknown }) => item.image)) return <ProfileTimeline key={key} block={props} />;
        return <TimelineBlock key={key} {...props} />;
      case "productCategoryShowcase":
        return <ProductCategoryShowcaseBlock key={key} {...props} corporate={corporate} isHome={context?.isHome} />;
      case "videoMedia":
        return <VideoMediaBlock key={key} {...props} />;
      case "features":
        if (corporate && !props.features?.some((item: { image?: unknown }) => item.image)) return <ProfileValues key={key} block={props} />;
        return <FeaturesBlock key={key} {...props} />;
      case "featuredProducts":
        return <FeaturedProductsBlock key={key} {...props} />;
      case "faq":
        return <FAQBlock key={key} {...props} />;
      case "testimonial":
        return <TestimonialBlock key={key} {...props} />;
      case "stats":
        if (corporate) return <ProfileNumbers key={key} block={props} />;
        return <StatsBlock key={key} {...props} />;
      case "gallery":
        return <GalleryBlock key={key} {...props} />;
      case "logoSlider":
        return <LogoSliderBlock key={key} {...props} />;
      case "location":
        return <LocationBlock key={key} {...props} first={index === 0} pageTitle={context?.pageTitle}
          anchor={index === office ? "locations" : undefined} />;
      case "team":
        return <TeamBlock key={key} {...props} />;
      case "newsletter":
        return <NewsletterBlock key={key} {...props} />;
      case "certificateGrid":
        return <CertificateGridBlock key={key} {...props} first={index === 0} />;
      case "process":
        return <ProcessBlock key={key} {...props} />;
      case "cta":
        if (corporate && !props.backgroundImage) return <ProfileContact key={key} block={props} />;
        return <CTABlock key={key} {...props} />;
      case "contactForm":
        return <ContactFormBlock key={key} {...props} first={index === 0}
          formId={index === firstForm ? "contact-form" : `contact-form-${index}`}
          locationAnchor={office >= 0 ? "#locations" : undefined}
          locationAbove={office >= 0 && office < index} />;
      case "newsFeed":
        return <NewsFeedBlock key={key} {...props} isHome={context?.isHome} />;
      default:
        return <UnknownBlock key={key} blockType={block.blockType} />;
    }
  });
}
