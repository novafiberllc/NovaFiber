const sofaVariants = {
  loveseat: { shape: "straight", seats: 2 },
  "straight-3-seat-sofa": { shape: "straight", seats: 3 },
  "l-shaped-3-seat-sectional-sofa": { shape: "l-shaped", seats: 3 },
  "straight-4-seat-sofa": { shape: "straight", seats: 4 },
  "l-shaped-4-seat-sectional-sofa": { shape: "l-shaped", seats: 4 },
  "u-shaped-4-seat-sectional-sofa": { shape: "u-shaped", seats: 4 },
  "straight-5-seat-sofa": { shape: "straight", seats: 5 },
  "l-shaped-5-seat-sofa": { shape: "l-shaped", seats: 5 },
  "u-shaped-5-seat-sectional-sofa": { shape: "u-shaped", seats: 5 },
  "6-seats-or-more": { shape: "straight", seats: 6, showMore: true },
};

const mattressWidths = {
  twin: 28,
  full: 36,
  queen: 44,
  king: 52,
};

function StraightSofa({ seats, showMore = false }) {
  const width = 34 + seats * 4;
  const x = (64 - width) / 2;
  const innerX = x + 6;
  const innerWidth = width - 12;

  return (
    <>
      <rect x={x} y="10" width={width} height="28" rx="5" />
      <path d={`M${x + 5} 10v28M${x + width - 5} 10v28`} />
      <path d={`M${innerX} 17h${innerWidth}v15H${innerX}z`} />
      {Array.from({ length: seats - 1 }, (_, index) => {
        const dividerX = innerX + (innerWidth / seats) * (index + 1);
        return <path key={dividerX} d={`M${dividerX} 17v15`} />;
      })}
      {showMore && <path d="M49 22h6m-3-3v6" />}
    </>
  );
}

function LShapedSofa({ seats }) {
  const horizontalSeats = seats - 1;
  const startX = 9;
  const availableWidth = 31;

  return (
    <>
      <path d="M5 8h54v36H39V32H5z" />
      <path d="M5 14h36M11 8v24M39 8v36M53 8v36" />
      {Array.from({ length: horizontalSeats - 1 }, (_, index) => {
        const dividerX = startX + (availableWidth / horizontalSeats) * (index + 1);
        return <path key={dividerX} d={`M${dividerX} 14v18`} />;
      })}
      <path d="M39 26h14" />
    </>
  );
}

function UShapedSofa({ seats }) {
  const horizontalSeats = seats - 2;
  const startX = 18;
  const availableWidth = 28;

  return (
    <>
      <path d="M4 7h56v37H44V29H20v15H4z" />
      <path d="M4 13h56M10 7v37M20 13v16M44 13v16M54 7v37" />
      {Array.from({ length: horizontalSeats - 1 }, (_, index) => {
        const dividerX = startX + (availableWidth / horizontalSeats) * (index + 1);
        return <path key={dividerX} d={`M${dividerX} 13v16`} />;
      })}
      <path d="M4 28h16M44 28h16" />
    </>
  );
}

function Ottoman() {
  return (
    <>
      <rect x="16" y="8" width="32" height="32" rx="7" />
      <rect x="21" y="13" width="22" height="22" rx="4" />
      <path d="m21 13 22 22m0-22L21 35" />
    </>
  );
}

function Mattress({ width }) {
  const x = (64 - width) / 2;
  const pillowCount = width >= mattressWidths.full ? 2 : 1;
  const pillowGap = 2;
  const pillowWidth = pillowCount === 1 ? width - 10 : (width - 12 - pillowGap) / 2;

  return (
    <>
      <rect x={x} y="4" width={width} height="40" rx="5" />
      <path d={`M${x} 17h${width}`} />
      {Array.from({ length: pillowCount }, (_, index) => (
        <rect
          key={index}
          x={x + 5 + index * (pillowWidth + pillowGap)}
          y="8"
          width={pillowWidth}
          height="6"
          rx="2"
        />
      ))}
      <path d={`M${x + 5} 22h${width - 10}v16H${x + 5}`} />
    </>
  );
}

export default function FurnitureIcon({ serviceId, variantId }) {
  let furniture;

  if (serviceId === "couch-sofa-cleaning") {
    if (variantId === "ottoman") {
      furniture = <Ottoman />;
    } else {
      const variant = sofaVariants[variantId];
      if (!variant) return null;

      if (variant.shape === "l-shaped") {
        furniture = <LShapedSofa seats={variant.seats} />;
      } else if (variant.shape === "u-shaped") {
        furniture = <UShapedSofa seats={variant.seats} />;
      } else {
        furniture = (
          <StraightSofa seats={variant.seats} showMore={variant.showMore} />
        );
      }
    }
  } else if (serviceId === "mattress-cleaning") {
    const width = mattressWidths[variantId];
    if (!width) return null;
    furniture = <Mattress width={width} />;
  } else {
    return null;
  }

  return (
    <svg
      aria-hidden="true"
      className="size-7"
      fill="none"
      viewBox="0 0 64 48"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    >
      {furniture}
    </svg>
  );
}
