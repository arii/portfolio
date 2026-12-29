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
  proof: string;
  iconName: ConsultingIconName;
}

export interface EngagementFormat {
  id: string;
  title: string;
  description: string;
}

export const CONSULTING_SERVICES: ConsultingService[] = [
  {
    id: 'bring-up',
    title: '0-to-1 Bring-Up & Field Reliability',
    description:
      'ROS 2 navigation bring-up, localization debugging, low-level arm and gripper control, sensor drivers, and state estimation.',
    proof: 'First roboticist at Robust.AI · Ex-Waymo Motion Planning',
    iconName: 'compass',
  },
  {
    id: 'embodied-ai',
    title: 'Embodied AI & Teleoperation Pipelines',
    description:
      'VR teleoperation over WebRTC, synchronized camera recording, training-data cleanup, and deploying VLA or world models onto real hardware.',
    proof: 'Deployed on real robot arms for early-stage startup contracts',
    iconName: 'cpu',
  },
  {
    id: 'leadership',
    title: 'Technical Leadership & Engineering Velocity',
    description:
      'System architecture, task and motion planning, CI/CD, Docker builds, Python linting, and agent harnesses for robotics codebases.',
    proof: 'MIT PhD in Computer Science · Robotics engineering since 2010',
    iconName: 'users',
  },
];

export const ENGAGEMENT_FORMATS: EngagementFormat[] = [
  {
    id: 'ongoing',
    title: 'Ongoing Leadership',
    description:
      'Embedded part-time or ongoing. I guide system architecture, own critical subsystems, and unblock your team directly in the codebase.',
  },
  {
    id: 'sprint',
    title: 'Focused Full-Time Sprints',
    description:
      'Time-boxed, full-time pushes to hit a hardware milestone, ship an investor demo, or resolve a blocking reliability issue.',
  },
  {
    id: 'audit',
    title: 'Audits & Diligence',
    description:
      '2 to 4 week stack and architecture audits for startups, monthly advisory, and technical diligence calls for robotics investors.',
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

export const CONSULTING_DESCRIPTION =
  'Robotics consultant in San Francisco for early-stage startups: navigation, planning, low-level control, teleoperation and data collection, VLA models, and CI/CD.';
