import React from 'react';
import SEO from '@/components/SEO';
import { FAQSection } from '@/components/about/FAQSection';
import { Box, Stack } from '@/components/layout';
import {
  AUTHOR_EMAIL,
  getPageBreadcrumbSchema,
  getFAQSchema,
  getPersonAndProfileSchema,
} from '@/utils/schema';
import {
  CONSULTING_CREDENTIALS,
  CONSULTING_DESCRIPTION,
  CONSULTING_FAQS,
  CONSULTING_INTRO,
  CONSULTING_SELECTED_WORK,
  CONSULTING_SERVICES,
  ENGAGEMENT_FORMATS,
  SCHEDULING_URL,
} from '@/data/consulting';

const LINKEDIN_URL = 'https://www.linkedin.com/in/ariel-anders/';

const ROW = 'grid gap-1 py-4 md:grid-cols-[14rem_1fr] md:gap-8';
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
    getFAQSchema(CONSULTING_FAQS, '/consulting'),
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

      <Box as="header" className="space-y-4">
        <p className="editorial-label">Ariel Anders Consulting</p>
        <h1 className="page-title text-balance">Robotics autonomy audits and advisory</h1>
        <p className="text-text-body text-base sm:text-lg leading-relaxed max-w-2xl text-pretty">
          {CONSULTING_INTRO}
        </p>
        <p className="text-sm text-text-dim">{CONSULTING_CREDENTIALS.join(' · ')}</p>
        <ConsultingContact />
      </Box>

      <Box as="section" aria-labelledby="services-heading">
        <h2 id="services-heading" className="section-title pb-3">What I help with</h2>
        <dl className="divide-y divide-line border-y border-line">
          {CONSULTING_SERVICES.map((service) => (
            <div key={service.id} className={ROW}>
              <dt className={ROW_TITLE}>{service.title}</dt>
              <dd className={ROW_BODY}>{service.description}</dd>
            </div>
          ))}
        </dl>
      </Box>

      <Box as="section" aria-labelledby="formats-heading">
        <h2 id="formats-heading" className="section-title pb-3">How engagements work</h2>
        <dl className="divide-y divide-line border-y border-line">
          {ENGAGEMENT_FORMATS.map((format) => (
            <div key={format.id} className={ROW}>
              <dt className={ROW_TITLE}>{format.title}</dt>
              <dd className={ROW_BODY}>{format.description}</dd>
            </div>
          ))}
        </dl>
      </Box>

      <Box as="section" aria-labelledby="work-heading">
        <h2 id="work-heading" className="section-title pb-3">Selected work</h2>
        <ul className="divide-y divide-line border-y border-line">
          {CONSULTING_SELECTED_WORK.map((item) => (
            <li key={item.id} className={ROW}>
              <a href={item.href} className={`editorial-link tap-target inline-flex items-center md:items-start md:min-h-0 ${ROW_TITLE}`}>
                {item.title}
              </a>
              <p className={ROW_BODY}>{item.description}</p>
            </li>
          ))}
        </ul>
      </Box>

      <FAQSection faqs={CONSULTING_FAQS} flat />

      <Box as="section" id="contact" className="scroll-mt-24 space-y-2">
        <h2 className="section-title">What are you working on?</h2>
        <ConsultingContact />
      </Box>
      </Stack>
    </>
  );
};

export default Consulting;
