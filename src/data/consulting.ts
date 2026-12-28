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
      'I developed a conformant planning approach to reliable robot manipulation under severe sensing and control uncertainty. Combines fixture-augmented plan optimization and physics-driven belief state transitions to increase assembly reliability from 1.9% to 80.7% on a PR2 robot.',
    href: '/research/conformant-planning-manipulation/',
    linkLabel: 'Read the research',
  },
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
      'ROS and autonomy reviews, navigation and localization diagnosis, motion planning, and technical diligence. Get a prioritized plan for what to fix or validate next.',
    iconName: 'compass',
  },
  {
    id: 'ai-implementation',
    title: 'AI Implementation',
    description:
      'Build and evaluate AI workflows for a concrete engineering problem, from automated code review and CI/CD to search across your technical documentation.',
    iconName: 'cpu',
  },
  {
    id: 'teaching',
    title: 'Teaching',
    description:
      'Hands-on instruction in robotics, ROS, and autonomy. Work through examples and exercises tailored to what your team needs to build.',
    iconName: 'users',
  },
  {
    id: 'technical-writing',
    title: 'Technical Writing',
    description:
      'Explain complex systems in architecture documents, engineering case studies, or tutorials that readers can use to understand and work with the system.',
    iconName: 'writing',
  },
];

export const ENGAGEMENT_FORMATS: EngagementFormat[] = [
  {
    id: 'audit',
    title: 'Technical Audit',
    description:
      'A 2–4 week review of your navigation, localization, or planning stack. You get a written findings report and prioritized roadmap: what is solid, what is fragile, and what to fix first. Teams often use it to scope a follow-on engineering engagement.',
  },
  {
    id: 'retainer',
    title: 'Advisory Retainer',
    description:
      'Ongoing access as you build: architecture reviews, design-doc feedback, and a second pair of expert eyes on the hard calls.',
  },
  {
    id: 'calls',
    title: 'Diligence Calls',
    description:
      'One-off expert calls for investors and teams evaluating a robotics bet, scoped to your questions.',
  },
];

export const CONSULTING_FAQS: ConsultingFaq[] = [
  {
    question: 'What does a robotics consultant do?',
    answer:
      'A robotics consultant is a senior engineer you borrow instead of hire. I review autonomy stacks, diagnose navigation and localization failures, advise on architecture decisions, and assess whether a robotics system is ready for the real world. Then I hand you a plan your team can execute.',
  },
  {
    question: 'What kinds of robotics work do you take on?',
    answer:
      'Navigation, localization, motion planning, and decision-making for mobile robots and autonomous vehicles, plus AI-assisted engineering infrastructure (agentic CI/CD, automated code review) for robotics teams.',
  },
  {
    question: 'How much does a robotics consultant cost?',
    answer:
      'I price technical audits as fixed-scope engagements and advisory as a monthly retainer. Every engagement starts with a scoped quote tailored to your system and timeline, so there are no surprises.',
  },
  {
    question: 'Do you work remotely or on-site?',
    answer:
      'I am based in San Francisco, work remotely worldwide, and travel for on-site audits and diligence in the Bay Area and beyond.',
  },
  {
    question: 'What stacks do you work with?',
    answer:
      'Python, C++, ROS 2 (and ROS 1), behavior trees, task and motion planning (TAMP), agentic CI/CD (Gemini, GitHub Actions), Docker, Linux, and AWS. The stack matters less than the problem. I start from your system as it exists today.',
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
  'I review navigation, localization, and motion planning for robotics teams and help them decide what to fix first. I also take on AI implementation, teaching, and technical writing. I’m based in San Francisco and work remotely.';

export const CONSULTING_DESCRIPTION =
  'Robotics consultant in San Francisco: navigation, localization, and motion planning reviews, plus AI implementation, teaching, and technical writing.';
