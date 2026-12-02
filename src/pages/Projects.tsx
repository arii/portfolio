import React from 'react';
import SEO from '@/components/SEO';

const projects = [
  {
    name: 'SF Promises',
    description:
      'a sourced record of 86 San Francisco public commitments. Verdicts come from fixed rules, not a language model, and change history is kept. Built at the Archil Hackathon.',
  },
  {
    name: 'HRM',
    description:
      'live heart-rate zones from any Bluetooth monitor, with Spotify playback synced to your workout timer. Maintained by an automated AI CI/CD pipeline. 35 GitHub stars.',
  },
  {
    name: 'BackUp',
    description:
      'a free posture coach that runs entirely in your browser. Camera frames never leave the tab.',
  },
  {
    name: 'LocalForm AI',
    description:
      "a Chrome extension that drafts form answers from a profile you control, using Chrome's built-in AI.",
  },
  {
    name: 'Remote Server',
    description:
      'my phone-first home server, with an OAuth-gated terminal, an agent console with approval gates, and spend caps.',
  },
];

const Projects: React.FC = () => (
  <div className="space-y-8 sm:space-y-12">
    <SEO
      title="Projects"
      description="Current projects by Ariel Anders."
      canonicalUrl="/projects"
    />
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {projects.map((project) => (
        <article key={project.name} className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
          <h2 className="text-xl font-bold text-text-main">{project.name}:</h2>
          <p className="mt-3 text-sm leading-relaxed text-text-body sm:text-base">
            {project.description}
          </p>
        </article>
      ))}
    </div>
  </div>
);

export default Projects;
