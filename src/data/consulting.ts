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
      'A 6-DOF xArm x850 that swirls a sealed cup and classifies contents from joint position, velocity, and torque (52% 3-way accuracy on 21 held-out cups).',
    image: '/assets/research/feels.webp',
    imageAlt: 'Robot arm lifting a sealed paper cup',
    href: '/research/feels/',
    linkLabel: 'Read the research',
  },
  {
    id: 'delivery-bots',
    title: 'Delivery Bots',
    description:
      'Decentralized multi-agent package delivery in dynamic human environments (RSS 2015 Best Paper Finalist & IJRR journal publication).',
    image: '/assets/research/delivery-bots/coordination.webp',
    imageAlt: 'Decentralized multi-robot package delivery and coordination under uncertainty',
    href: '/research/delivery-bots/',
    linkLabel: 'Read the research',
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
  /** Where Ari has done this work; facts from the public resume. */
  proof?: string;
  iconName: ConsultingIconName;
}

export interface EngagementFormat {
  id: string;
  title: string;
  description: string;
}

export const CONSULTING_SERVICES: ConsultingService[] = [
  {
    id: 'navigation',
    title: 'Navigation & Localization',
    description:
      'Get a ROS 2 navigation stack running on your robot, tune it, and track down localization drift.',
    proof:
      'Led the navigation stack redesign at Robust.AI. Fixed a localization drift on autonomous forklifts at Civ Robotics.',
    iconName: 'compass',
  },
  {
    id: 'planning',
    title: 'Planning & Symbolic AI',
    description:
      'Task and motion planning, behavior trees, and symbolic planners that have to hold up under uncertain sensing.',
    proof:
      'MIT PhD on manipulation planning under uncertainty. Onboard planning for pickups and drop-offs at Waymo.',
    iconName: 'compass',
  },
  {
    id: 'controllers',
    title: 'Low-Level Control',
    description:
      'Arm and gripper controllers tuned on hardware, sensor drivers, and state estimation.',
    proof:
      'IMU drivers, GPS filtering, and tilt compensation at Civ Robotics.',
    iconName: 'compass',
  },
  {
    id: 'teleop-data',
    title: 'Teleoperation & Data Collection',
    description:
      'VR headset teleoperation over WebRTC, synchronized camera recording, and the cleanup that turns operator drives into training data.',
    proof:
      'Built for a robot arm on a 2026 startup contract.',
    iconName: 'cpu',
  },
  {
    id: 'robot-learning',
    title: 'VLA & World Models',
    description:
      'Set up vision-language-action (VLA) models and world models, serve them from a GPU, and debug them on a real robot.',
    proof:
      'Ran a VLA policy on a real arm on a 2026 startup contract.',
    iconName: 'cpu',
  },
  {
    id: 'agents',
    title: 'Agent Harnesses & CI/CD',
    description:
      'Agent harnesses for robots and robotics codebases, PR review agents, Python linting, CI/CD, and Docker builds.',
    proof:
      'Linting in CI and AWS IoT deployment tooling at Civ Robotics. Repo Auditor AI.',
    iconName: 'cpu',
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
  'I join early-stage robotics startups to provide technical leadership and hands-on engineering across your codebase and hardware. Based in San Francisco; available remotely or on-site.';

export const CONSULTING_TERMS =
  'Engagements are ideally ongoing, with room for focused full-time sprints on a specific problem. I also take on 2–4 week technical audits, monthly advisory, and investor diligence calls.';

export const CONSULTING_DESCRIPTION =
  'Robotics consultant in San Francisco for early-stage startups: navigation, planning, low-level control, teleoperation and data collection, VLA models, and CI/CD.';
