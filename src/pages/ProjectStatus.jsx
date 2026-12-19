import {
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Info,
  Printer,
} from 'lucide-react';

import {
  attribution,
  demoCapabilities,
  demoNotice,
  importantNotice,
  nextSteps,
  ownerInputs,
  preparingItems,
  productionReadiness,
  projectOverview,
  statusCategories,
} from '../data/projectStatus';

const STATUS = {
  complete: {
    label: 'Complete',
    icon: CheckCircle2,
    chip: 'border-leaf/30 bg-leaf/10 text-forest',
  },
  verification: {
    label: 'Final Checks Outstanding',
    icon: Clock,
    chip: 'border-gold/40 bg-gold/10 text-soil',
  },
  partial: {
    label: 'Partly Complete',
    icon: Clock,
    chip: 'border-gold/40 bg-gold/10 text-soil',
  },
  ownerInput: {
    label: 'Awaiting Mavuno Information',
    icon: Info,
    chip: 'border-clay/30 bg-clay/10 text-forest',
  },
  notStarted: {
    label: 'Not Started',
    icon: Circle,
    chip: 'border-hairline bg-surface-alt text-muted',
  },
  future: {
    label: 'Planned for a Later Stage',
    icon: Circle,
    chip: 'border-hairline bg-surface-alt text-muted',
  },
};

function StatusPill({ status }) {
  const config = STATUS[status] ?? STATUS.notAvailable;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] ${config.chip}`}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {config.label}
    </span>
  );
}

function SectionHeader({ index, eyebrow, title, children }) {
  return (
    <div className="max-w-2xl">
      <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-forest">
        {index} · {eyebrow}
      </p>
      <h2 className="mt-3 font-display text-3xl leading-tight text-forest sm:text-4xl">
        {title}
      </h2>
      {children ? (
        <p className="mt-3 text-base leading-relaxed text-muted">{children}</p>
      ) : null}
    </div>
  );
}

export default function ProjectStatus() {
  return (
    <div className="bg-page text-ink">
      <header className="relative overflow-hidden border-b border-hairline bg-page-muted">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 top-6 select-none font-display text-[18rem] leading-none text-forest opacity-5 sm:text-[24rem]"
        >
          M
        </div>

        <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-28 sm:px-8 lg:px-12 lg:pb-24 lg:pt-36">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-forest">
            {projectOverview.eyebrow}
          </p>
          <h1 className="mt-6 max-w-3xl font-display text-4xl leading-[1.05] text-forest sm:text-5xl lg:text-6xl">
            {projectOverview.heading}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            {projectOverview.intro}
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-soil">
            {projectOverview.context}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              data-print-hide
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-full border border-forest/20 px-4 py-2 text-sm font-medium text-forest transition-colors hover:border-forest/40 hover:bg-forest/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print this guide
            </button>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              Updated December 2026
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 pb-24 sm:px-8 lg:px-12">
        <section
          id="status"
          className="scroll-mt-24 border-b border-hairline py-14 sm:py-16"
        >
          <SectionHeader
            index="01"
            eyebrow="Progress"
            title="Where the project stands"
          >
            A plain-language view of the main areas of the platform.
          </SectionHeader>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {statusCategories.map((category) => (
              <article
                key={category.id}
                className="print-avoid-break flex h-full flex-col rounded-2xl border border-hairline bg-surface p-5 shadow-[var(--shadow-soft)]"
              >
                <StatusPill status={category.status} />
                <h3 className="mt-4 font-display text-lg leading-snug text-forest">
                  {category.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {category.summary}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section
          id="demo"
          className="scroll-mt-24 border-b border-hairline py-14 sm:py-16"
        >
          <SectionHeader
            index="02"
            eyebrow="The demonstration"
            title="What you can explore today"
          >
            These experiences are available now in the website demonstration.
          </SectionHeader>

          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {demoCapabilities.map((item) => (
              <li
                key={item.title}
                className="print-avoid-break flex gap-3 rounded-xl border border-hairline bg-surface p-4"
              >
                <Check
                  className="mt-0.5 h-4 w-4 flex-none text-forest"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-medium text-ink">{item.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-6 rounded-xl border border-gold/30 bg-gold/5 px-4 py-3 text-sm leading-relaxed text-soil">
            {demoNotice}
          </p>
        </section>

        <section
          id="preparing"
          className="scroll-mt-24 border-b border-hairline py-14 sm:py-16"
        >
          <SectionHeader
            index="03"
            eyebrow="In preparation"
            title="What is still being prepared"
          >
            These capabilities are not yet available to customers.
          </SectionHeader>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {preparingItems.map((item) => (
              <article
                key={item.title}
                className="print-avoid-break rounded-2xl border border-hairline bg-surface p-5"
              >
                <Clock
                  className="h-4 w-4 text-forest"
                  aria-hidden="true"
                />
                <h3 className="mt-3 font-display text-lg text-forest">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {item.detail}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section
          id="production-readiness"
          className="scroll-mt-24 border-b border-hairline py-14 sm:py-16"
        >
          <SectionHeader
            index="04"
            eyebrow="Before commercial use"
            title="What is not yet production-ready"
          >
            These are the honest gaps between a working demonstration and a
            service that can safely take real orders.
          </SectionHeader>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {productionReadiness.map((item) => (
              <article
                key={item.title}
                className="print-avoid-break rounded-2xl border border-clay/25 bg-surface p-5"
              >
                <Info className="h-4 w-4 text-clay" aria-hidden="true" />
                <h3 className="mt-3 font-display text-lg text-forest">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {item.detail}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section
          id="owner-inputs"
          className="scroll-mt-24 border-b border-hairline py-14 sm:py-16"
        >
          <SectionHeader
            index="05"
            eyebrow="From the nursery"
            title="Information we still need from Mavuno"
          >
            Only the business can confirm these details. Until then, the site
            treats the demonstration values as unverified.
          </SectionHeader>

          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {ownerInputs.map((item) => (
              <li
                key={item.title}
                className="print-avoid-break flex gap-3 rounded-xl border border-hairline bg-surface p-4"
              >
                <Circle
                  className="mt-1 h-3 w-3 flex-none text-clay"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-medium text-ink">{item.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="next-steps"
          className="scroll-mt-24 border-b border-hairline py-14 sm:py-16"
        >
          <SectionHeader
            index="06"
            eyebrow="Sequence"
            title="What happens next"
          >
            A proposed order of work, not a promise of dates.
          </SectionHeader>

          <ol className="mt-8 grid gap-4 md:grid-cols-2">
            {nextSteps.map((step, index) => (
              <li
                key={step.title}
                className="print-avoid-break flex gap-4 rounded-2xl border border-hairline bg-surface p-5"
              >
                <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-forest font-mono text-sm text-surface">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="font-display text-lg text-forest">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    {step.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section
          id="attribution"
          className="scroll-mt-24 border-b border-hairline py-14 sm:py-16"
        >
          <SectionHeader
            index="07"
            eyebrow="Credits"
            title={attribution.heading}
          >
            {attribution.intro}
          </SectionHeader>

          <dl className="mt-8 grid gap-3 rounded-2xl border border-hairline bg-surface p-6 sm:grid-cols-2 lg:grid-cols-3">
            {attribution.roles.map((entry) => (
              <div key={entry.role} className="print-avoid-break">
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                  {entry.role}
                </dt>
                <dd className="mt-1 text-sm font-medium text-ink">
                  {entry.href ? (
                    <a
                      href={entry.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-hairline underline-offset-4 transition-colors hover:text-forest"
                    >
                      {entry.name}
                    </a>
                  ) : (
                    entry.name
                  )}
                </dd>
              </div>
            ))}
          </dl>

          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted">
            {attribution.note}
          </p>
        </section>

        <section id="notice" className="pt-14 sm:pt-16">
          <div className="flex gap-4 rounded-2xl border border-gold/30 bg-gold/5 p-5 sm:p-6">
            <Info
              className="mt-0.5 h-5 w-5 flex-none text-forest"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-xl text-forest">
                Important notice
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-soil">
                {importantNotice}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
