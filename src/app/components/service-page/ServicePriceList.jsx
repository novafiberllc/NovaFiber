import { formatUsd } from "@/lib/instant-quote.mjs";

function Price({ item }) {
  if (item.priceCents === null) {
    return <span className="text-sm">Price upon review</span>;
  }

  return (
    <>
      <span className="text-sm font-normal text-gray-500">from </span>
      {formatUsd(item.priceCents)}
      {item.suffix && (
        <span className="ml-1 text-sm font-normal text-gray-500">
          {item.suffix}
        </span>
      )}
    </>
  );
}

export default function ServicePriceList({ group }) {
  return (
    <div className="mt-7 grid gap-y-4">
      {group.sections.map((section, sectionIndex) => (
        <section key={section.title || sectionIndex}>
          {section.title && (
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700">
              {section.title}
            </h3>
          )}
          <dl className={section.title ? "mt-1" : ""}>
            {section.items.map((item) => (
              <div
                key={item.name}
                className="flex items-baseline justify-between gap-4 border-b border-gray-200 py-3 first:pt-0 last:border-0"
              >
                <dt className="min-w-0 text-gray-700">{item.name}</dt>
                <dd className="shrink-0 text-right font-bold text-gray-900">
                  <Price item={item} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
