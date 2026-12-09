import { NAV_ITEMS } from '@/data/navigation';

export const SITE_URL = 'https://arii.github.io';
const AUTHOR_NAME = 'Ariel Anders, PhD';
const AUTHOR_JOB_TITLE = 'Robotics & AI Consulting Engineer';
const AUTHOR_ALUMNI = 'Massachusetts Institute of Technology (MIT)';
export const AUTHOR_EMAIL = 'anders.ariel@gmail.com';
const AUTHOR_IMAGE = `${SITE_URL}/assets/roboticist.jpg`;
export const DEFAULT_LICENSE = 'https://creativecommons.org/licenses/by-nc-nd/4.0/';

const AUTHOR_SAME_AS = [
  'https://www.linkedin.com/in/ariel-anders/',
  'https://github.com/arii',
  'https://scholar.google.com/citations?user=NM6SfiEAAAAJ&hl=en',
  'https://boomtick.blog',
];

const AUTHOR_KNOWS_ABOUT = [
  'Artificial Intelligence',
  'Robotics Software Engineering',
  'Autonomous Systems',
  'Agentic Workflows',
  'Motion Planning',
  'Computer Vision',
];

export interface SoftwareSchemaOptions {
  name: string;
  description: string;
  url?: string;
  codeRepository?: string;
  programmingLanguage?: string | string[];
  applicationCategory?: string;
}

export interface TechArticleSchemaOptions {
  headline: string;
  description: string;
  canonicalPath: string;
  datePublished?: string;
  image?: string;
  imageCaption?: string;
  imageWidth?: number;
  imageHeight?: number;
  keywords?: string[];
  license?: string;
}

export interface ScholarlyArticleSchemaOptions {
  headline: string;
  canonicalPath: string;
  datePublished?: string;
  abstract?: string;
  image?: string;
  imageCaption?: string;
  imageWidth?: number;
  imageHeight?: number;
  license?: string;
}

export interface CollectionPageSchemaOptions {
  name: string;
  description: string;
  canonicalPath: string;
  items: Array<{
    name: string;
    description?: string;
    url: string;
    image?: string;
  }>;
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface VideoObjectSchemaOptions {
  name: string;
  description: string;
  thumbnailUrl?: string;
  contentUrl?: string;
  embedUrl?: string;
  uploadDate?: string;
}

function normalizeUrlPath(pathStr: string): string {
  if (!pathStr) return '/';
  let normalized = pathStr.startsWith('/') ? pathStr : `/${pathStr}`;
  if (normalized !== '/' && !normalized.endsWith('/') && !/\.[a-z0-9]+$/i.test(normalized)) {
    normalized = `${normalized}/`;
  }
  return normalized;
}

// fallow-ignore-next-line unused-export -- consumed internally by getPersonAndProfileSchema
export function getOrganizationSchema() {
  return {
    '@type': ['ProfessionalService', 'Organization'],
    '@id': `${SITE_URL}/#organization`,
    name: 'Ariel Anders AI & Robotics Consulting',
    alternateName: 'Ariel Anders Consulting',
    url: `${SITE_URL}/about/`,
    logo: {
      '@type': 'ImageObject',
      '@id': `${SITE_URL}/favicon.svg#logo`,
      url: `${SITE_URL}/favicon.svg`,
      width: 512,
      height: 512,
      caption: 'Ariel Anders Engineering Logo',
    },
    image: {
      '@type': 'ImageObject',
      '@id': `${AUTHOR_IMAGE}#image`,
      url: AUTHOR_IMAGE,
      caption: 'Ariel Anders, PhD - AI & Robotics Consulting Engineer',
      width: 1200,
      height: 1200,
      license: DEFAULT_LICENSE,
    },
    description:
      'Professional AI software engineering, autonomous robotics architecture, and agentic multi-agent systems consulting.',
    founder: {
      '@id': `${SITE_URL}/about/#person`,
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'San Francisco',
      addressRegion: 'CA',
      addressCountry: 'US',
    },
    areaServed: [
      {
        '@type': 'AdministrativeArea',
        name: 'San Francisco Bay Area',
      },
      {
        '@type': 'Country',
        name: 'United States',
      },
    ],
    sameAs: AUTHOR_SAME_AS,
  };
}

// fallow-ignore-next-line unused-export -- consumed internally by getPersonAndProfileSchema
export function getSiteNavigationSchema() {
  return NAV_ITEMS.map((item, index) => {
    const normPath = normalizeUrlPath(item.path);
    const itemUrl = normPath === '/' ? `${SITE_URL}/` : `${SITE_URL}${normPath}`;
    return {
      '@type': 'SiteNavigationElement',
      '@id': `${itemUrl}#sitenav-${index + 1}`,
      position: index + 1,
      name: item.name,
      url: itemUrl,
    };
  });
}

export function getPersonAndProfileSchema(canonicalUrl: string = '/') {
  const normalized = normalizeUrlPath(canonicalUrl);
  const fullUrl = SITE_URL + (normalized === '/' ? '/' : normalized);

  const personEntity = {
    '@type': 'Person',
    '@id': `${SITE_URL}/about/#person`,
    url: `${SITE_URL}/about/`,
    name: AUTHOR_NAME,
    jobTitle: AUTHOR_JOB_TITLE,
    email: AUTHOR_EMAIL,
    image: {
      '@type': 'ImageObject',
      '@id': `${AUTHOR_IMAGE}#image`,
      url: AUTHOR_IMAGE,
      caption: `${AUTHOR_NAME} - ${AUTHOR_JOB_TITLE}`,
      width: 1200,
      height: 1200,
      license: DEFAULT_LICENSE,
    },
    alumniOf: {
      '@type': 'EducationalOrganization',
      name: AUTHOR_ALUMNI,
      url: 'https://www.mit.edu',
    },
    hasCredential: [
      {
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: 'degree',
        name: 'Doctor of Philosophy (Ph.D.) in Electrical Engineering and Computer Science',
        recognizedBy: {
          '@type': 'EducationalOrganization',
          name: AUTHOR_ALUMNI,
          url: 'https://www.mit.edu',
        },
      },
      {
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: 'degree',
        name: 'Master of Science (S.M.) in Electrical Engineering and Computer Science',
        recognizedBy: {
          '@type': 'EducationalOrganization',
          name: AUTHOR_ALUMNI,
          url: 'https://www.mit.edu',
        },
      },
    ],
    knowsAbout: AUTHOR_KNOWS_ABOUT,
    sameAs: AUTHOR_SAME_AS,
  };

  const serviceEntity = {
    '@type': 'Service',
    '@id': `${SITE_URL}/about/#consulting-service`,
    url: `${SITE_URL}/about/`,
    name: 'Robotics & Multi-Agent AI Consulting',
    serviceType: 'Technical & Engineering Consulting',
    description:
      'Advisory and architecture services bridging robotics, autonomous navigation, and agentic AI systems for software engineering teams.',
    provider: {
      '@id': `${SITE_URL}/about/#person`,
    },
    areaServed: [
      {
        '@type': 'AdministrativeArea',
        name: 'San Francisco Bay Area',
      },
      {
        '@type': 'Country',
        name: 'United States',
      },
    ],
    audience: {
      '@type': 'Audience',
      audienceType: 'Tech Startups, Engineering Leaders, Robotics Ventures',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Consulting Services',
      itemListElement: [
        {
          '@type': 'Offer',
          'itemOffered': {
            '@type': 'Service',
            name: 'Autonomous Navigation & Motion Planning Architecture',
          },
        },
        {
          '@type': 'Offer',
          'itemOffered': {
            '@type': 'Service',
            name: 'Multi-Agent AI Workflows & Developer Infrastructure',
          },
        },
      ],
    },
  };

  const profilePageEntity = {
    '@type': 'ProfilePage',
    '@id': fullUrl + '#profilepage',
    url: fullUrl,
    name: 'Profile of ' + AUTHOR_NAME,
    mainEntity: {
      '@id': `${SITE_URL}/about/#person`,
    },
  };

  const organizationEntity = getOrganizationSchema();
  const siteNavElements = getSiteNavigationSchema();

  return {
    '@context': 'https://schema.org',
    '@graph': [personEntity, serviceEntity, ...(normalized === '/about/' ? [profilePageEntity] : []), organizationEntity, ...siteNavElements],
  };
}

export function getServiceSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${SITE_URL}/about/#consulting-service`,
    url: `${SITE_URL}/about/`,
    name: 'Robotics & Multi-Agent AI Consulting',
    serviceType: 'Technical & Engineering Consulting',
    description:
      'Advisory and architecture services bridging robotics, autonomous navigation, and agentic AI systems for software engineering teams.',
    provider: {
      '@id': `${SITE_URL}/about/#person`,
    },
    areaServed: [
      {
        '@type': 'AdministrativeArea',
        name: 'San Francisco Bay Area',
      },
      {
        '@type': 'Country',
        name: 'United States',
      },
    ],
    audience: {
      '@type': 'Audience',
      audienceType: 'Tech Startups, Engineering Leaders, Robotics Ventures',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Consulting Services',
      itemListElement: [
        {
          '@type': 'Offer',
          'itemOffered': {
            '@type': 'Service',
            name: 'Autonomous Navigation & Motion Planning Architecture',
          },
        },
        {
          '@type': 'Offer',
          'itemOffered': {
            '@type': 'Service',
            name: 'Multi-Agent AI Workflows & Developer Infrastructure',
          },
        },
      ],
    },
  };
}

export function getConsultingSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${SITE_URL}/consulting/#service`,
    name: 'Ariel Anders Consulting',
    alternateName: 'Ariel Anders AI & Robotics Consulting',
    url: `${SITE_URL}/consulting/`,
    description:
      'Robotics consulting by Ariel Anders, PhD (MIT): navigation and localization reviews, motion-planning architecture, and technical diligence for robotics teams. Fixed-scope audits and advisory retainers.',
    provider: {
      '@id': `${SITE_URL}/about/#person`,
    },
    founder: {
      '@id': `${SITE_URL}/about/#person`,
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'San Francisco',
      addressRegion: 'CA',
      addressCountry: 'US',
    },
    areaServed: [
      {
        '@type': 'AdministrativeArea',
        name: 'San Francisco Bay Area',
      },
      {
        '@type': 'Country',
        name: 'United States',
      },
    ],
    audience: {
      '@type': 'Audience',
      audienceType: 'Robotics startups, engineering leaders, and investors evaluating autonomy',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Robotics Consulting Services',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Navigation & Localization Reviews',
            description:
              'ROS 2 navigation stacks, sensor fusion, and localization drift diagnosis.',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Motion Planning & Decision-Making',
            description:
              'Onboard planning and behavior for autonomous systems.',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Autonomy Architecture & System Design',
            description:
              'How behavior, perception, and localization fit together.',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Technical Diligence',
            description:
              'Independent assessment of robotics stacks for investors and acquirers.',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'AI-Assisted Engineering',
            description:
              'Agentic CI/CD, RAG-grounded code review, and developer tooling for robotics teams.',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Fractional Robotics Leadership',
            description:
              'Interim technical leadership for teams building their first real robot.',
          },
        },
      ],
    },
    sameAs: AUTHOR_SAME_AS,
  };
}

export function getSoftwareSchema(options: SoftwareSchemaOptions) {
  const codeRepo = options.codeRepository || 'https://github.com/arii/portfolio';
  const cleanId = options.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const targetUrl = options.url
    ? options.url.startsWith('http')
      ? options.url
      : `${SITE_URL}${normalizeUrlPath(options.url)}`
    : `${SITE_URL}/devai/`;

  return {
    '@context': 'https://schema.org',
    '@type': ['SoftwareApplication', 'SoftwareSourceCode'],
    '@id': targetUrl + '#software-' + cleanId,
    name: options.name,
    description: options.description,
    url: targetUrl,
    codeRepository: codeRepo,
    programmingLanguage: options.programmingLanguage || 'TypeScript',
    runtimePlatform: 'Linux / Cross-platform',
    applicationCategory: options.applicationCategory || 'DeveloperApplication',
    author: {
      '@type': 'Person',
      '@id': `${SITE_URL}/about/#person`,
      name: AUTHOR_NAME,
      url: `${SITE_URL}/about/`,
    },
  };
}

export function getTechArticleSchema(options: TechArticleSchemaOptions) {
  const normalized = normalizeUrlPath(options.canonicalPath);
  const fullUrl = SITE_URL + normalized;
  const rawImageUrl = options.image
    ? options.image.startsWith('http')
      ? options.image
      : SITE_URL + (options.image.startsWith('/') ? '' : '/') + options.image
    : AUTHOR_IMAGE;

  const imageObject = {
    '@type': 'ImageObject',
    '@id': `${rawImageUrl}#image`,
    url: rawImageUrl,
    caption: options.imageCaption || options.headline,
    width: options.imageWidth || 1200,
    height: options.imageHeight || 630,
    license: options.license || DEFAULT_LICENSE,
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    '@id': fullUrl + '#article',
    headline: options.headline,
    description: options.description,
    url: fullUrl,
    image: imageObject,
    mainEntityOfPage: fullUrl,
    proficiencyLevel: 'Expert',
    articleSection: 'Robotics & AI',
    datePublished: options.datePublished || '2026-01-01',
    author: {
      '@type': 'Person',
      '@id': `${SITE_URL}/about/#person`,
      name: AUTHOR_NAME,
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Person',
      '@id': `${SITE_URL}/about/#person`,
      name: AUTHOR_NAME,
      url: SITE_URL,
    },
    keywords: options.keywords
      ? options.keywords.join(', ')
      : 'Artificial Intelligence, Robotics Software Engineering, Autonomous Systems, Agentic Workflows',
  };
}

export function getScholarlyArticleSchema(options: ScholarlyArticleSchemaOptions) {
  const normalized = normalizeUrlPath(options.canonicalPath);
  const fullUrl = SITE_URL + normalized;
  const rawImageUrl = options.image
    ? options.image.startsWith('http')
      ? options.image
      : SITE_URL + (options.image.startsWith('/') ? '' : '/') + options.image
    : AUTHOR_IMAGE;

  const imageObject = {
    '@type': 'ImageObject',
    '@id': `${rawImageUrl}#image`,
    url: rawImageUrl,
    caption: options.imageCaption || options.headline,
    width: options.imageWidth || 1200,
    height: options.imageHeight || 630,
    license: options.license || DEFAULT_LICENSE,
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    '@id': `${fullUrl}#article`,
    name: options.headline,
    headline: options.headline,
    url: fullUrl,
    image: imageObject,
    abstract: options.abstract || options.headline,
    datePublished: options.datePublished || '2021-05-01',
    author: [
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/about/#person`,
        name: AUTHOR_NAME,
      },
    ],
    sameAs: 'https://scholar.google.com/citations?user=NM6SfiEAAAAJ&hl=en',
  };
}

export function getCollectionPageSchema(options: CollectionPageSchemaOptions) {
  const normalized = normalizeUrlPath(options.canonicalPath);
  const fullUrl = SITE_URL + normalized;

  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${fullUrl}#collection`,
    url: fullUrl,
    name: options.name,
    description: options.description,
    mainEntity: {
      '@type': 'ItemList',
      '@id': `${fullUrl}#itemlist`,
      numberOfItems: options.items.length,
      itemListElement: options.items.map((item, index) => {
        let itemUrl = item.url;
        if (!itemUrl.startsWith('http')) {
          itemUrl = `${SITE_URL}${normalizeUrlPath(itemUrl)}`;
        } else {
          // ensure trailing slash if directory URL
          const parsed = new URL(itemUrl);
          if (parsed.pathname && !parsed.pathname.endsWith('/') && !/\.[a-z0-9]+$/i.test(parsed.pathname)) {
            parsed.pathname = `${parsed.pathname}/`;
            itemUrl = parsed.toString();
          }
        }

        const listItem: any = {
          '@type': 'ListItem',
          position: index + 1,
          name: item.name,
          url: itemUrl,
        };

        if (item.description) {
          listItem.description = item.description;
        }

        if (item.image) {
          const imgUrl = item.image.startsWith('http')
            ? item.image
            : `${SITE_URL}${item.image.startsWith('/') ? '' : '/'}${item.image}`;
          listItem.image = {
            '@type': 'ImageObject',
            url: imgUrl,
            caption: item.name,
          };
        }

        return listItem;
      }),
    },
  };
}

export function getResumeCareerSchema() {
  const fullUrl = `${SITE_URL}/resume/`;

  const occupation = {
    '@type': 'Occupation',
    '@id': `${fullUrl}#occupation`,
    name: 'Senior Software Engineer & Roboticist',
    occupationLocation: {
      '@type': 'City',
      name: 'San Francisco',
    },
    skills: [
      'ROS / ROS 2',
      'C++',
      'Python',
      'TypeScript',
      'Motion Planning',
      'Reactive Navigation',
      'Agentic DevAI',
      'CI/CD Pipelines',
      'State Estimation',
    ],
    responsibilities: [
      'Architecting onboard motion planning and decision-making software for autonomous vehicles and robotics fleets.',
      'Building agentic CI/CD automation pipelines, telemetry streaming systems, and developer tooling.',
    ],
  };

  const workExperiences = [
    {
      '@type': 'WorkExperience',
      title: 'Principal Roboticist & AI Architect',
      organization: {
        '@type': 'Organization',
        name: 'Ariel Anders Consulting',
        url: `${SITE_URL}/consulting/`,
      },
      startDate: '2026',
      description: 'Provide technical advisory, autonomy architecture audits (ROS 2 navigation, localization, motion planning), and agentic CI/CD infrastructure for teams shipping autonomous systems.',
    },
    {
      '@type': 'WorkExperience',
      title: 'Senior Algorithms Engineer',
      organization: {
        '@type': 'Organization',
        name: 'Civ Robotics',
        url: 'https://www.civrobotics.com/',
      },
      startDate: '2025-09',
      endDate: '2026-04',
      description: 'Developed navigation and localization software for autonomous forklifts using C++, Python, and ROS 2, including IMU drivers, GPS filtering, and tilt-compensation for pose estimation.',
    },
    {
      '@type': 'WorkExperience',
      title: 'Selected Robotics & AI Engineering Projects',
      organization: {
        '@type': 'Organization',
        name: 'Independent Projects',
        url: 'https://github.com/arii/hrm',
      },
      startDate: '2020',
      description: 'Independent robotics prototyping, agentic CI/CD infrastructure, and RAG-grounded developer workflows.',
    },
    {
      '@type': 'WorkExperience',
      title: 'Senior Software Engineer',
      organization: {
        '@type': 'Organization',
        name: 'Waymo',
        url: 'https://waymo.com/',
      },
      startDate: '2022-11',
      endDate: '2024-12',
      description: 'Roboticist in the Planning team, developing onboard motion planning and decision-making software for safe self-driving technology.',
    },
    {
      '@type': 'WorkExperience',
      title: 'Senior Roboticist & Tech Lead',
      organization: {
        '@type': 'Organization',
        name: 'Robust.AI',
        url: 'https://www.robust.ai/',
      },
      startDate: '2019-07',
      endDate: '2022-10',
      description: 'First roboticist hire for building industrial-grade cognitive engines and social navigation architectures.',
    },
    {
      '@type': 'WorkExperience',
      title: 'Researcher',
      organization: {
        '@type': 'EducationalOrganization',
        name: 'Learning and Intelligent Systems, CSAIL MIT',
        url: 'https://www.csail.mit.edu/',
      },
      startDate: '2012',
      endDate: '2019',
      description: 'Robot manipulation research under uncertainty on Willow Garage PR2 robot.',
    },
  ];

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${fullUrl}#resume`,
    url: fullUrl,
    name: 'Career & Resume of ' + AUTHOR_NAME,
    mainEntity: {
      '@type': 'Person',
      '@id': `${SITE_URL}/about/#person`,
      name: AUTHOR_NAME,
      jobTitle: AUTHOR_JOB_TITLE,
      email: AUTHOR_EMAIL,
      url: `${SITE_URL}/resume/`,
      hasOccupation: occupation,
      hasCredential: [
        {
          '@type': 'EducationalOccupationalCredential',
          credentialCategory: 'degree',
          name: 'Doctor of Philosophy (Ph.D.) in Electrical Engineering and Computer Science',
          recognizedBy: {
            '@type': 'EducationalOrganization',
            name: AUTHOR_ALUMNI,
            url: 'https://www.mit.edu',
          },
        },
        {
          '@type': 'EducationalOccupationalCredential',
          credentialCategory: 'degree',
          name: 'Master of Science (S.M.) in Electrical Engineering and Computer Science',
          recognizedBy: {
            '@type': 'EducationalOrganization',
            name: AUTHOR_ALUMNI,
            url: 'https://www.mit.edu',
          },
        },
      ],
      knowsAbout: AUTHOR_KNOWS_ABOUT,
      sameAs: AUTHOR_SAME_AS,
      worksFor: workExperiences.map((exp) => exp.organization),
    },
    hasPart: workExperiences,
  };
}

export function getBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => {
      let fullUrl = item.path;
      if (!fullUrl.startsWith('http')) {
        fullUrl = `${SITE_URL}${normalizeUrlPath(fullUrl)}`;
      }
      return {
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: fullUrl,
      };
    }),
  };
}

export function getFAQSchema(faqs: FAQItem[], idPath: string = '/about') {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${SITE_URL}${idPath}#faq`,
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

// Google requires uploadDate as a full ISO 8601 datetime with a timezone.
const toIsoDateTime = (date: string): string =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T00:00:00+00:00` : date;

export function getVideoObjectSchema(options: VideoObjectSchemaOptions) {
  const url = options.embedUrl || options.contentUrl || SITE_URL;
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    '@id': `${url}#video`,
    name: options.name,
    description: options.description,
    thumbnailUrl: options.thumbnailUrl || AUTHOR_IMAGE,
    uploadDate: toIsoDateTime(options.uploadDate || '2024-01-01'),
    contentUrl: options.contentUrl,
    embedUrl: options.embedUrl,
  };
}
