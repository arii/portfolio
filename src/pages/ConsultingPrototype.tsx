import React from 'react';
import { ArrowRight, Calendar, CheckCircle2, Mail } from 'lucide-react';
import SEO from '@/components/SEO';
import { Box, Stack, Grid } from '@/components/layout';
import headshot from '@/assets/roboticist.jpg';
import headshotWebp from '@/assets/roboticist.webp';
import SafeImage from '@/components/ui/SafeImage';
import { AUTHOR_EMAIL, getPersonAndProfileSchema } from '@/utils/schema';
import {
  CONSULTING_CREDENTIALS,
  CONSULTING_INTRO,
  CONSULTING_SERVICES,
  ENGAGEMENT_FORMATS,
  SCHEDULING_URL,
} from '@/data/consulting';

// Draft prototype for review only: the page is not linked from navigation or the sitemap.
// Copy is drawn from consulting.ts, the case study data, and existing consulting pages.

const SERVICE_IDS = ['nav-localization', 'diligence', 'devai-infra'];

const services = [
  ...CONSULTING_SERVICES.filter((service) => SERVICE_IDS.includes(service.id)),
  ...ENGAGEMENT_FORMATS.filter((format) => format.id === 'audit').map((format) => ({
    id: format.id,
    title: format.title,
    description: format.description,
  })),
];

const selectedWork = [
  {
    id: 'deployment-impact-analyzer',
    title: 'Visual Impact / UX Audit',
    description:
      'Traces code changes through import graphs to execute targeted Playwright visual validation, catching layout shifts from AI-generated code and cutting screenshot volume by up to 90%.',
    href: '/devai/deployment-impact-analyzer/',
    linkLabel: 'Read the case study',
  },
  {
    id: 'sf-promises',
    title: 'SF Promises',
    description:
      'Agentic verification pipeline that tracks San Francisco public promises against archived official sources: verbatim extraction, adversarial kept/broken advocates, and a deterministic code-only arbitrator with quarantine gating.',
    href: '/devai/sf-promises/',
    linkLabel: 'Read the case study',
  },
  {
    id: 'conformant-planning-manipulation',
    title: 'Reliably Arranging Objects',
    description:
      'I developed a conformant planning approach to reliable robot manipulation under severe sensing and control uncertainty. Combines fixture-augmented plan optimization and physics-driven belief state transitions to increase assembly reliability from 1.9% to 80.7% on a PR2 robot.',
    href: '/research/conformant-planning-manipulation/',
    linkLabel: 'Read the research',
  },
];

// Each step reuses an existing line from the consulting copy rather than new wording.
const steps = [
  {
    title: 'Brief',
    description: 'Tell me what it does, where it fails, and what you have tried.',
  },
  {
    title: 'Call',
    description: 'I will tell you honestly whether I can help, and what it would take.',
  },
  {
    title: 'Scoped quote',
    description: 'Every engagement starts with a scoped quote tailored to your system and timeline.',
  },
  {
    title: 'Delivery',
    description:
      'A written findings report and prioritized roadmap: what is solid, what is fragile, and what to fix first.',
  },
];

const intakeChecklist = ['System', 'Sensors', 'Failure logs', 'Timeline', 'Budget'];

const CTA_PRIMARY =
  'inline-flex items-center justify-center gap-2 rounded-md bg-text-main hover:bg-text-body text-bg px-6 py-3 text-sm font-bold shadow transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-main min-h-[48px]';
const CTA_SECONDARY =
  'inline-flex items-center justify-center gap-2 rounded-md border border-border bg-transparent text-text-body hover:text-text-main hover:bg-surface-elevated px-6 py-3 text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border min-h-[48px]';

const ConsultingPrototype: React.FC = () => {
  return (
    <>
      <SEO
        title="Robotics & AI Consulting (Prototype)"
        description="Robotics and AI engineering consulting by Ariel Anders, PhD (MIT): navigation and localization reviews, technical audits, and technical diligence."
        canonicalUrl="/consulting-prototype"
        noIndex
        jsonLd={[getPersonAndProfileSchema('/consulting-prototype')]}
      />
      <Stack direction="col" className="space-y-10 sm:space-y-14">

      {/* Hero */}
      <Grid cols={1} lg={2} gap={8} className="items-center">
        <Stack direction="col" className="space-y-5">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-widest text-accent">
            Ariel Anders Consulting
          </p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-text-main leading-tight text-balance">
            Robotics and AI engineering for teams shipping autonomous systems
          </h1>
          <p className="text-text-body text-base sm:text-lg leading-relaxed text-pretty">
            {CONSULTING_INTRO}
          </p>
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-accent">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
            Now booking consulting engagements.
          </p>
          <ul className="flex flex-wrap gap-2" aria-label="Credentials">
            {CONSULTING_CREDENTIALS.map((credential) => (
              <li
                key={credential}
                className="rounded-full border border-line/60 bg-surface/40 px-3 py-1 text-xs font-semibold text-text-main"
              >
                {credential}
              </li>
            ))}
          </ul>
        </Stack>
        <Box className="rounded-3xl overflow-hidden border border-line bg-surface/60">
          <SafeImage
            src={headshot}
            webpSrc={headshotWebp}
            alt="Ariel Anders, PhD, roboticist"
            width={960}
            height={949}
            loading="eager"
            decoding="async"
            className="w-full h-auto object-cover"
          />
        </Box>
      </Grid>

      {/* Services */}
      <Box as="section" aria-labelledby="services-heading" className="space-y-5">
        <h2 id="services-heading" className="text-xl sm:text-2xl font-bold text-text-main tracking-tight">
          What I help with
        </h2>
        <Grid cols={1} md={2} lg={4} gap={5}>
          {services.map((service) => (
            <Box
              as="article"
              key={service.id}
              p={6}
              className="bg-surface/60 border border-line rounded-2xl space-y-3"
            >
              <h3 className="text-base sm:text-lg font-bold text-text-main text-balance">{service.title}</h3>
              <p className="text-sm text-text-body leading-relaxed text-pretty">{service.description}</p>
            </Box>
          ))}
        </Grid>
      </Box>

      {/* Selected work */}
      <Box as="section" aria-labelledby="work-heading" className="space-y-5">
        <h2 id="work-heading" className="text-xl sm:text-2xl font-bold text-text-main tracking-tight">
          Selected work
        </h2>
        <Grid cols={1} md={3} gap={5}>
          {selectedWork.map((item) => (
            <Box
              as="article"
              key={item.id}
              p={6}
              className="bg-surface/60 border border-line rounded-2xl space-y-3 hover:border-accent/40 transition-colors"
            >
              <h3 className="text-base sm:text-lg font-bold text-text-main text-balance">{item.title}</h3>
              <p className="text-sm text-text-body leading-relaxed text-pretty">{item.description}</p>
              <a
                href={item.href}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
              >
                <span>{item.linkLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </Box>
          ))}
        </Grid>
      </Box>

      {/* How it works */}
      <Box as="section" aria-labelledby="process-heading" className="space-y-5">
        <h2 id="process-heading" className="text-xl sm:text-2xl font-bold text-text-main tracking-tight">
          How it works
        </h2>
        <Grid as="ol" cols={1} md={2} lg={4} gap={5}>
          {steps.map((step, index) => (
            <Box
              as="li"
              key={step.title}
              p={6}
              className="bg-surface-alt/40 border border-line/60 rounded-2xl space-y-3"
            >
              <Stack
                align="center"
                justify="center"
                className="w-8 h-8 rounded-lg bg-surface border border-line text-sm font-black text-accent"
              >
                {index + 1}
              </Stack>
              <h3 className="text-base font-bold text-text-main">{step.title}</h3>
              <p className="text-sm text-text-body leading-relaxed text-pretty">{step.description}</p>
            </Box>
          ))}
        </Grid>
      </Box>

      {/* Contact */}
      <Box
        as="section"
        id="contact"
        aria-labelledby="contact-heading"
        p={6}
        className="bg-surface/60 border border-line rounded-3xl sm:p-10 space-y-6"
      >
        <Stack direction="col" className="space-y-3">
          <h2 id="contact-heading" className="text-xl sm:text-2xl font-bold text-text-main tracking-tight text-balance">
            Have a robot that works in the lab but not in the building?
          </h2>
          <p className="text-sm sm:text-base text-text-body leading-relaxed max-w-2xl text-pretty">
            Send the intake details below. I will tell you honestly whether I can help, and what it would take.
          </p>
        </Stack>

        <Box as="ul" className="space-y-2" aria-label="Intake checklist">
          {intakeChecklist.map((item) => (
            <li key={item} className="flex items-center gap-2.5 text-sm font-semibold text-text-main">
              <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </Box>

        <Stack direction={{ base: 'col', sm: 'row' }} gap={3} className="pt-1">
          {SCHEDULING_URL && (
            <a
              href={SCHEDULING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={CTA_PRIMARY}
            >
              <Calendar className="w-4 h-4" />
              <span>Book a call</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          )}
          <a href={`mailto:${AUTHOR_EMAIL}?subject=Robotics%20consulting%20inquiry`} className={SCHEDULING_URL ? CTA_SECONDARY : CTA_PRIMARY}>
            <Mail className="w-4 h-4" />
            <span>Email {AUTHOR_EMAIL}</span>
          </a>
        </Stack>
      </Box>
      </Stack>
    </>
  );
};

export default ConsultingPrototype;
