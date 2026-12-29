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
    id: 'navigation',
    title: 'Navigation & Localization',
    description:
      'Get a ROS 2 navigation stack running on your robot, tune it, and track down localization drift.',
    iconName: 'compass',
  },
  {
    id: 'controllers',
    title: 'Low-Level Control',
    description:
      'Arm and gripper controllers tuned on hardware, sensor drivers, and motion planning.',
    iconName: 'compass',
  },
  {
    id: 'teleop-data',
    title: 'Teleoperation & Data Collection',
    description:
      'VR headset teleoperation over WebRTC, synchronized camera recording, and the cleanup that turns operator drives into training data for robot learning.',
    iconName: 'cpu',
  },
  {
    id: 'infrastructure',
    title: 'CI/CD & Tooling',
    description:
      'Python linting, CI/CD pipelines, Docker builds, PR review agents, and deployment tooling for robots in the field.',
    iconName: 'cpu',
  },
  {
    id: 'teaching-writing',
    title: 'Teaching & Technical Writing',
    description:
      'Hands-on instruction in robotics, ROS, and autonomy. Architecture docs, engineering case studies, and system tutorials.',
    iconName: 'writing',
  },
];

export const ENGAGEMENT_FORMATS: EngagementFormat[] = [
  {
    id: 'hands-on',
    title: 'Hands-On Project',
    description:
      'A few weeks of engineering in your repo and on your robot, scoped to one problem.',
  },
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
      'Navigation, localization, motion planning, and low-level control for mobile robots and robot arms. Teleoperation and data collection for robot learning. CI/CD, linting, and automated code review for robotics teams.',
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
      'Python, C++, ROS 2 (and ROS 1), behavior trees, task and motion planning (TAMP), WebRTC teleoperation, agentic CI/CD (Gemini, GitHub Actions), Docker, Linux, and AWS.',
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
  'I work with early-stage robotics startups on whatever is blocking the robot: navigation, localization, low-level control, teleoperation and data collection, or CI/CD. I start quickly and work in your codebase. I’m based in San Francisco and work remotely.';

export const CONSULTING_DESCRIPTION =
  'Robotics consultant in San Francisco for early-stage startups: navigation, localization, low-level control, teleoperation and data collection, and CI/CD.';
