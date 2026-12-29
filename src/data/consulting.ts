/**
 * Consulting page content: single source of truth for services, engagement
 * formats, FAQs, and credibility lines. The Consulting page owns this copy;
 * teasers elsewhere (Home featured cards, footer) must stay short and never
 * repeat these sentences verbatim.
 */

export const CONSULTING_SELECTED_WORK = [
  {
    id: 'conformant-planning-manipulation',
    title: 'Reliably Arranging Objects',
    description:
      'Reliable robot manipulation under sensing and control uncertainty, with a PR2 robot completing 24 of 25 block assemblies.',
    image: '/assets/research/phd/icra_presentation.webp',
    imageAlt: 'PR2 robot aligning a block against a fixture on a table',
    href: '/research/conformant-planning-manipulation/',
    linkLabel: 'Read the research',
  },
  {
    id: 'feels',
    title: 'Feels',
    description:
      'A robot arm that swirls a sealed cup and classifies what is inside from joint torque alone.',
    image: '/assets/research/feels.webp',
    imageAlt: 'Robot arm lifting a sealed paper cup',
    href: '/research/feels/',
    linkLabel: 'Read the research',
  },
  {
    id: 'sf-promises',
    title: 'SF Promises',
    description:
      'Agentic verification of San Francisco public promises against archived official sources.',
    image: '/assets/research/sf-promises/verdict-board.webp',
    imageAlt: 'SF Promises verdict board showing kept, late, in-progress and broken promises',
    href: '/devai/sf-promises/',
    linkLabel: 'Read the case study',
  },
];

export type ConsultingIconName =
  | 'compass'
  | 'cpu'
  | 'users'
  | 'writing';

export interface ConsultingService {
  id: string;
  title: string;
  description: string;
  iconName: ConsultingIconName;
}

export interface EngagementFormat {
  id: string;
  title: string;
  description: string;
}

export interface ConsultingFaq {
  question: string;
  answer: string;
}

export const CONSULTING_SERVICES: ConsultingService[] = [
  {
    id: 'robotics',
    title: 'Robotics',
    description:
      'ROS and autonomy reviews, navigation and localization diagnosis, motion planning, and technical diligence.',
    iconName: 'compass',
  },
  {
    id: 'ai-implementation',
    title: 'AI Implementation',
    description:
      'CI/CD automation, PR review agents, and internal doc search.',
    iconName: 'cpu',
  },
  {
    id: 'teaching',
    title: 'Teaching',
    description:
      'Hands-on instruction in robotics, ROS, and autonomy. Custom exercises mapped to your production stack.',
    iconName: 'users',
  },
  {
    id: 'technical-writing',
    title: 'Technical Writing',
    description:
      'Architecture docs, engineering case studies, and system tutorials.',
    iconName: 'writing',
  },
];

export const ENGAGEMENT_FORMATS: EngagementFormat[] = [
  {
    id: 'audit',
    title: 'Technical Audit',
    description:
      'A 2–4 week review of your navigation, localization, or planning stack. Deliverable: written findings report and prioritized fix roadmap.',
  },
  {
    id: 'retainer',
    title: 'Advisory Retainer',
    description:
      'Architecture reviews, design-doc feedback, and debugging support.',
  },
  {
    id: 'calls',
    title: 'Diligence Calls',
    description:
      'Single-session technical diligence for investors and teams.',
  },
];

export const CONSULTING_FAQS: ConsultingFaq[] = [
  {
    question: 'What does a robotics consultant do?',
    answer:
      'I review autonomy stacks, diagnose navigation and localization failures, advise on architecture decisions, and assess whether a robotics system is ready for the real world. The output is a written plan.',
  },
  {
    question: 'What kinds of robotics work do you take on?',
    answer:
      'Navigation, localization, motion planning, and decision-making for mobile robots and autonomous vehicles, plus AI-assisted engineering infrastructure (agentic CI/CD, automated code review) for robotics teams.',
  },
  {
    question: 'How much does a robotics consultant cost?',
    answer:
      'I price technical audits as fixed-scope engagements and advisory as a monthly retainer. Every engagement starts with a scoped quote.',
  },
  {
    question: 'Do you work remotely or on-site?',
    answer:
      'I am based in San Francisco, work remotely worldwide, and travel for on-site audits and diligence in the Bay Area and beyond.',
  },
  {
    question: 'What stacks do you work with?',
    answer:
      'Python, C++, ROS 2 (and ROS 1), behavior trees, task and motion planning (TAMP), agentic CI/CD (Gemini, GitHub Actions), Docker, Linux, and AWS.',
  },
];

export const CONSULTING_CREDENTIALS: string[] = [
  'MIT PhD, Computer Science',
  'Ex-Waymo Motion Planning',
  'First roboticist at Robust.AI',
  'Robotics since 2010',
];

/**
 * Scheduling link for consulting calls (e.g. cal.com). Leave empty to hide
 * the "Book a call" buttons; the page falls back to email/LinkedIn CTAs.
 */
export const SCHEDULING_URL = 'https://cal.com/ariel-anders/20min';

export const CONSULTING_INTRO =
  'I audit navigation, localization, and motion planning stacks to isolate failures and prioritize fixes. I also take on AI implementation, teaching, and technical writing. I’m based in San Francisco and work remotely.';

export const CONSULTING_DESCRIPTION =
  'Robotics consultant in San Francisco: navigation, localization, and motion planning reviews, plus AI implementation, teaching, and technical writing.';
