import { motion } from 'framer-motion';
import { EditorialReveal } from './EditorialReveal';

const STEPS = [
  {
    number: '01',
    title: 'Share your travel plan',
    body: 'Submit an online inquiry or message our Delhi desk on WhatsApp with your destination, travel dates, and whether you need visas, flights, Eurail, transfers, insurance, or a full tour package.',
    detail: 'Tailored response & checklist in under 2 hours',
  },
  {
    number: '02',
    title: 'Documentation & filing',
    body: 'Our specialists audit passports and financial papers, fill official forms (Schengen, UK, DS-160, Form 14A, Australia), arrange embassy slots, and lock in transparent quotes with a DD-2026-XXXX reference.',
    detail: 'Line-by-line review before submission',
  },
  {
    number: '03',
    title: 'Receive confirmed dispatch',
    body: 'Approved e-visas, flight tickets, Eurail passes, and Schengen insurance certificates arrive directly via email and WhatsApp, alongside stamped passports via safe pickup or courier.',
    detail: 'Final accuracy check on names, dates & validity',
  },
];

export function ProcessSection() {
  return (
    <section
      id="process"
      className="luxury-grid-navy scroll-mt-16 relative overflow-hidden bg-[#0B192C] py-20 text-white lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0B192C] via-transparent to-[#0B192C]"
      />

      <svg
        aria-hidden="true"
        viewBox="0 0 1200 220"
        fill="none"
        className="pointer-events-none absolute inset-x-0 top-10 mx-auto w-full max-w-[1280px] opacity-35"
      >
        <motion.path
          d="M40 190 C 310 10, 890 10, 1160 190"
          stroke="url(#ddRouteGradient)"
          strokeWidth="1.5"
          strokeDasharray="6 6"
          initial={{ pathLength: 0, opacity: 0.2 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
        />
        <defs>
          <linearGradient id="ddRouteGradient" x1="0" y1="0" x2="1200" y2="0">
            <stop offset="0%" stopColor="#C89B3C" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#E5C158" stopOpacity="1" />
            <stop offset="100%" stopColor="#C89B3C" stopOpacity="0.1" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
        <EditorialReveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="flex items-center gap-2.5 text-sm font-semibold text-[#E5C158]">
              <span aria-hidden="true" className="h-[1px] w-6 bg-[#E5C158]" />
              <span>Three-Step Process</span>
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.9rem,3vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.025em] text-white">
              From first inquiry to smooth departure, clearly guided.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-white/75">
            Every visa file and holiday quote is reviewed personally by our Sawda Colony desk so
            there are zero surprises before you travel.
          </p>
        </EditorialReveal>

        <div className="mt-14 grid gap-10 border-t border-white/15 pt-12 md:grid-cols-3 md:gap-8 lg:gap-12">
          {STEPS.map((step, index) => (
            <EditorialReveal
              key={step.number}
              delay={index * 0.08}
              className="group flex flex-col justify-between"
            >
              <div>
                <p className="font-display text-5xl font-normal tracking-tight tabular-nums text-[#E5C158]/90">
                  {step.number}
                </p>
                <span
                  aria-hidden="true"
                  className="mt-4 block h-[1px] w-10 bg-[#C89B3C]/70 transition-[width] duration-300 group-hover:w-20"
                />
                <h3 className="mt-5 font-display text-2xl font-medium tracking-tight text-white">
                  {step.title}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-white/78">{step.body}</p>
              </div>
              <p className="mt-7 border-t border-white/12 pt-4 text-xs font-medium text-[#E5C158]/90">
                {step.detail}
              </p>
            </EditorialReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

