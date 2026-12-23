import Image from "next/image";
import ActionIcon from "@/app/components/shared/ActionIcon";
import ResponsiveQuoteLink from "@/app/components/shared/ResponsiveQuoteLink";
import { businessInfo, contactLinks } from "@/lib/business";
import areaHeroImage from "../../../../public/image/area_hero.jpg";
import homeHeroImage from "../../../../public/image/hero1.jpg";
import carpetCleaningHeroImage from "../../../../public/image/services/carpet-cleaning.jpg";
import couchSofaCleaningHeroImage from "../../../../public/image/services/couch-sofa/hero.jpg";
import mattressCleaningHeroImage from "../../../../public/image/services/mattress-cleaning.jpg";
import petStainOdorRemovalHeroImage from "../../../../public/image/services/pet-stain-odor-removal.jpg";
import upholsteryCleaningHeroImage from "../../../../public/image/services/upholstery-cleaning.jpg";

const heroImages = {
  "/image/area_hero.jpg": areaHeroImage,
  "/image/hero1.jpg": homeHeroImage,
  "/image/services/carpet-cleaning.jpg": carpetCleaningHeroImage,
  "/image/services/couch-sofa/hero.jpg": couchSofaCleaningHeroImage,
  "/image/services/mattress-cleaning.jpg": mattressCleaningHeroImage,
  "/image/services/pet-stain-odor-removal.jpg": petStainOdorRemovalHeroImage,
  "/image/services/upholstery-cleaning.jpg": upholsteryCleaningHeroImage,
};

const buttonStyles = {
  primary:
    "min-h-11 items-center justify-center rounded bg-amber-700 px-4 py-3 text-center font-bold text-white hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",
  secondary:
    "min-h-11 items-center justify-center rounded border border-white bg-white px-4 py-3 text-center font-bold text-gray-900 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",
  home: "min-h-11 items-center rounded bg-amber-700 px-8 py-4 text-xl font-bold text-white hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",
};

function ActionLink({ action, variant }) {
  const className = action.className || buttonStyles[variant];

  if (action.type === "responsiveQuote") {
    return (
      <ResponsiveQuoteLink
        className={className}
        message={action.message}
        label={action.label}
        ariaLabel={action.ariaLabel}
        actionType={action.actionType}
      />
    );
  }

  return (
    <a
      href={action.href}
      aria-label={action.ariaLabel}
      target={action.target}
      rel={action.target === "_blank" ? "noopener noreferrer" : undefined}
      className={`inline-flex gap-2 ${className}`}
    >
      <ActionIcon actionType={action.actionType} />
      {action.label}
    </a>
  );
}

const homeHero = {
  variant: "home",
  title: "Professional Deep Sofa, Mattress, Carpet & Upholstery Cleaning",
  trustItems: [
    "Stain & odor removal",
    "Deep extraction cleaning",
    "Professional equipment",
    "Safe for pets & kids",
    "Discounts and Low Prices",
    `★ ${businessInfo.googleRating} Google Rating | ${businessInfo.location.label}`,
  ],
  primaryAction: {
    label: "Text Us",
    href: contactLinks.sms,
    actionType: "sms",
    ariaLabel: "Text NovaFiber via SMS",
  },
  backgroundImage: "/image/hero1.jpg",
};

function BottomFade() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative z-10 min-h-50 w-full bg-linear-to-t from-white to-transparent"
    />
  );
}

export default function Hero({
  variant = "home",
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  image,
  trustItems,
  backgroundImage,
  backgroundPosition = "center",
  backgroundPositionClassName,
  overlay = "default",
  breadcrumb,
}) {
  const content =
    variant === "home" && !title
      ? homeHero
      : {
          variant,
          eyebrow,
          title,
          description,
          primaryAction,
          secondaryAction,
          image,
          trustItems,
          backgroundImage,
          backgroundPosition,
          overlay,
        };

  if (content.variant === "compact") {
    return (
      <section
        className="w-full bg-gray-900 text-white"
        style={{ backgroundColor: "#111827" }}
      >
        <div
          data-main-content-start
          className="mx-auto w-full max-w-360 pt-16 md:pt-21"
        >
          {breadcrumb && (
            <div className="px-5 pt-5 text-white/90 sm:px-10 md:px-20">
              {breadcrumb}
            </div>
          )}
          <div className="px-5 pb-9 pt-4 sm:px-10 md:px-20 md:pb-11 desktop:pb-12">
            <div className="max-w-5xl">
              {content.eyebrow && (
                <p className="mb-3 text-sm font-medium tracking-widest text-amber-300">
                  {content.eyebrow}
                </p>
              )}
              <h1 className="text-4xl font-bold leading-tight sm:text-5xl desktop:text-6xl">
                {content.title}
              </h1>
              {content.description && (
                <p className="mt-4 max-w-3xl text-lg leading-relaxed text-white/90">
                  {content.description}
                </p>
              )}
              {content.trustItems?.length > 0 && (
                <p className="mt-4 text-sm font-medium text-white/75">
                  {content.trustItems.join(" · ")}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  const resolvedBackgroundImage =
    content.backgroundImage || homeHero.backgroundImage;
  const backgroundImageSource =
    heroImages[resolvedBackgroundImage] || resolvedBackgroundImage;
  const hasGeneratedPlaceholder = typeof backgroundImageSource !== "string";

  const imagePositionClassName = backgroundPositionClassName
    ? backgroundPositionClassName === "bg-left md:bg-center"
      ? "object-left md:object-center"
      : "object-center"
    : "";

  const backgroundStyle = backgroundPositionClassName
    ? undefined
    : { objectPosition: backgroundPosition };

  const overlayClass =
    overlay === "service" ? "bg-slate-900/55" : "bg-slate-900/60";

  if (content.variant === "home") {
    return (
      <section
        className="relative w-full overflow-hidden bg-gray-900"
        style={{ backgroundColor: "#111827" }}
      >
        <Image
          src={backgroundImageSource}
          alt=""
          aria-hidden="true"
          fill={true}
          preload={true}
          placeholder={hasGeneratedPlaceholder ? "blur" : "empty"}
          sizes="100vw"
          className={`object-cover ${imagePositionClassName}`}
          style={backgroundStyle}
        />
        <div className={`absolute inset-0 ${overlayClass}`} />
        {/* <div className="relative mx-auto flex h-screen w-full max-w-360 flex-col"> */}
        <div
          data-main-content-start
          className="relative mx-auto flex w-full max-w-360 flex-col pt-16 md:pt-21"
        >
          {breadcrumb && (
            <div className="px-5 pt-5 text-white/90 sm:px-10 md:px-20">
              {breadcrumb}
            </div>
          )}
          <div className="flex grow flex-col items-start justify-center gap-6 px-5 text-white sm:px-10 md:px-20">
            <h1
              className={`mb-4 text-center text-4xl font-bold md:text-7xl ${
                breadcrumb ? "mt-10 md:mt-16" : "mt-20 md:mt-30"
              }`}
            >
              {content.title}
            </h1>
            {content.description && (
              <p className="max-w-3xl text-lg leading-relaxed text-white/90 sm:pl-12 md:text-xl">
                {content.description}
              </p>
            )}
            {content.trustItems?.length > 0 && (
              <ul className="list-inside list-disc self-start text-start text-lg sm:pl-12 md:text-xl">
                {content.trustItems.map((item) => (
                  <li key={item} className="mb-2 text-2xl">
                    {item}
                  </li>
                ))}
              </ul>
            )}
            {content.primaryAction && (
              <div className="sm:pl-12">
                <ActionLink action={content.primaryAction} variant="home" />
              </div>
            )}
          </div>
        </div>
        <BottomFade />
      </section>
    );
  }

  return (
    <section
      className="relative w-full overflow-hidden bg-gray-900"
      style={{ backgroundColor: "#111827" }}
    >
      <Image
        src={backgroundImageSource}
        alt=""
        aria-hidden="true"
        fill={true}
        preload={true}
        placeholder={hasGeneratedPlaceholder ? "blur" : "empty"}
        sizes="100vw"
        className={`object-cover ${imagePositionClassName}`}
        style={backgroundStyle}
      />
      <div className={`absolute inset-0 ${overlayClass}`} />

      <div
        data-main-content-start
        className="relative mx-auto w-full max-w-360 pt-16 md:pt-21"
      >
        {breadcrumb && (
          <div className="mt-6 px-5 text-white/90 sm:px-10 md:px-20">
            {breadcrumb}
          </div>
        )}

        <div className="px-5 pb-10 pt-8 text-white sm:px-10 md:px-20 md:pb-16 desktop:pb-20">
          <div className="max-w-3xl">
            {content.eyebrow && (
              <p className="mb-3 text-sm font-medium tracking-widest text-amber-300">
                {content.eyebrow}
              </p>
            )}
            <h1 className="text-4xl font-bold leading-tight sm:text-5xl desktop:text-6xl">
              {content.title}
            </h1>
            {content.description && (
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/90">
                {content.description}
              </p>
            )}
            {content.trustItems?.length > 0 && (
              <ul className="mt-6 flex max-w-2xl flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-white/90">
                {content.trustItems.map((item) => (
                  <li
                    key={item}
                    className="rounded-full bg-black/20 px-3 py-1.5"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {content.primaryAction && (
                <ActionLink action={content.primaryAction} variant="primary" />
              )}
              {content.secondaryAction && (
                <ActionLink
                  action={content.secondaryAction}
                  variant="secondary"
                />
              )}
            </div>
          </div>
        </div>
      </div>
      <BottomFade />
    </section>
  );
}
