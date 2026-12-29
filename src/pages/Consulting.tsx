import React from 'react';
import SEO from '@/components/SEO';
import SafeImage from '@/components/ui/SafeImage';
import { Box, Stack } from '@/components/layout';
import {
  AUTHOR_EMAIL,
  getPageBreadcrumbSchema,
  getPersonAndProfileSchema,
} from '@/utils/schema';
import {
  CONSULTING_CREDENTIALS,
  CONSULTING_DESCRIPTION,
  CONSULTING_INTRO,
  CONSULTING_SELECTED_WORK,
  ENGAGEMENT_FORMATS,
  CONSULTING_SERVICES,
  SCHEDULING_URL,
} from '@/data/consulting';

const LINKEDIN_URL = 'https://www.linkedin.com/in/ariel-anders/';

const ROW = 'grid gap-1 py-3 md:grid-cols-[16rem_1fr] md:gap-8';
const ROW_TITLE = 'text-base font-bold text-text-main';
const ROW_BODY = 'text-sm sm:text-base text-text-body leading-relaxed max-w-2xl';

// One primary action. Email and LinkedIn are plain links, not extra buttons.
const ConsultingContact: React.FC = () => (
  <Stack direction="row" wrap align="center" className="gap-x-5 gap-y-1 pt-1">
    {SCHEDULING_URL && (
      <a
        href={SCHEDULING_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center rounded-md bg-text-main hover:bg-text-body text-bg px-5 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-main min-h-[48px]"
      >
        Book a call
      </a>
    )}
    <a href={`mailto:${AUTHOR_EMAIL}?subject=Consulting%20inquiry`} className="editorial-link tap-target inline-flex min-w-11 items-center text-sm font-semibold">
      Email
    </a>
    <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="editorial-link tap-target inline-flex items-center text-sm font-semibold">
      LinkedIn
    </a>
  </Stack>
);

const Consulting: React.FC = () => {
  const consultingSchemas = [
    getPersonAndProfileSchema('/consulting'),
    getPageBreadcrumbSchema('Consulting', '/consulting/'),
  ];

  return (
    <>
      <SEO
        title="Robotics Consultant in San Francisco | Ariel Anders"
        description={CONSULTING_DESCRIPTION}
        canonicalUrl="/consulting"
        jsonLd={consultingSchemas}
      />
      <Stack direction="col" className="space-y-8 sm:space-y-12">

      <Box as="header" className="grid items-center gap-6 md:grid-cols-[1fr_20rem] md:gap-10">
        <div className="space-y-4">
          <p className="editorial-label">Ariel Anders Consulting</p>
          <h1 className="page-title text-balance">Hands-on robotics engineering for early-stage startups</h1>
          <p className="text-text-body text-base sm:text-lg leading-relaxed max-w-2xl text-pretty">
            {CONSULTING_INTRO}
          </p>
          <p className="text-sm text-text-dim">{CONSULTING_CREDENTIALS.join(' · ')}</p>
          <ConsultingContact />
        </div>
        <div className="relative overflow-hidden rounded-md border border-line after:absolute after:inset-y-0 after:left-0 after:w-1/3 after:bg-gradient-to-r after:from-bg/70 after:to-transparent">
          <SafeImage
            src="/assets/research/masters-thesis.webp"
            alt="PR2 robot lifting a storage bin with both arms"
            width={640}
            height={480}
            className="h-full w-full object-cover object-top"
            containerClassName="aspect-[4/3] w-full"
          />
        </div>
      </Box>

      <Box as="section" aria-labelledby="services-heading">
        <h2 id="services-heading" className="section-title pb-3">What I work on</h2>
        <dl className="max-w-4xl divide-y divide-line border-y border-line">
          {CONSULTING_SERVICES.map((service) => (
            <div key={service.id} className={ROW}>
              <dt className={ROW_TITLE}>{service.title}</dt>
              <dd className={ROW_BODY}>
                {service.description}
                <span className="mt-1 block text-sm text-text-dim">{service.proof}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Box>

      <Box as="section" aria-labelledby="work-heading">
        <h2 id="work-heading" className="section-title pb-3">Selected work</h2>
        <ul className="grid max-w-4xl gap-6 md:grid-cols-3">
          {CONSULTING_SELECTED_WORK.map((item) => (
            <li key={item.id} className="space-y-2">
              <a href={item.href} className="block aspect-video overflow-hidden rounded-md border border-line bg-surface">
                <SafeImage
                  src={item.image}
                  alt={item.imageAlt}
                  className="h-full w-full object-cover object-left-top"
                  containerClassName="w-full h-full"
                  loading="lazy"
                />
              </a>
              <a href={item.href} className={`editorial-link tap-target inline-flex items-center ${ROW_TITLE}`}>
                {item.title}
              </a>
              <p className="text-sm text-text-body leading-relaxed">{item.description}</p>
            </li>
          ))}
        </ul>
      </Box>

      <Box as="section" id="contact" className="scroll-mt-24 space-y-3">
        <h2 className="section-title">Working together</h2>
        <ul className="grid max-w-4xl gap-4 pb-2 md:grid-cols-3">
          {ENGAGEMENT_FORMATS.map((format) => (
            <li key={format.id} className="editorial-panel space-y-2 p-5">
              <h3 className={ROW_TITLE}>{format.title}</h3>
              <p className="text-sm text-text-body leading-relaxed">{format.description}</p>
            </li>
          ))}
        </ul>
        <ConsultingContact />
      </Box>
      </Stack>
    </>
  );
};

export default Consulting;
