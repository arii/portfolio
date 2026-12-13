import React, { useMemo } from 'react';
import { RESEARCH_AUTONOMOUS, RESEARCH_THESIS } from '@/data/research-papers';
import FlagshipCard from '@/components/FlagshipCard';
import ToolCard from '@/components/ToolCard';
import { Layers, Wrench } from 'lucide-react';
import SEO from '@/components/SEO';
import ConsultingCallout from '@/components/ConsultingCallout';
import {
  getPersonAndProfileSchema,
  getPageBreadcrumbSchema,
  getSoftwareSchema,
  getCollectionPageSchema,
} from '@/utils/schema';

export interface ResearchListPageProps {
  onNavigate: (slug: string) => void;
}

const ResearchListPage: React.FC<ResearchListPageProps> = ({ onNavigate }) => {
  const autonomousTools = useMemo(() => RESEARCH_AUTONOMOUS, []);
  const thesisTools = useMemo(() => RESEARCH_THESIS, []);

  const researchSchemas = useMemo(() => {
    const allTools = [...thesisTools, ...autonomousTools];
    const softwareSchemas = allTools.map((tool) =>
      getSoftwareSchema({
        name: tool.title,
        description: tool.description,
        url: tool.canonicalPath ? `https://arii.github.io${tool.canonicalPath}` : tool.externalUrl || `https://arii.github.io/research/#${tool.id}`,
        codeRepository: tool.sourceUrl,
        programmingLanguage: tool.programmingLanguage || tool.tags,
        applicationCategory: tool.applicationCategory || 'AutonomousSystems',
      })
    );

    const collectionItems = allTools.map((tool) => ({
      name: tool.title,
      description: tool.description,
      url: tool.canonicalPath || tool.externalUrl || `https://arii.github.io/research/#${tool.id}`,
      image: tool.image,
    }));

    const collectionSchema = getCollectionPageSchema({
      name: 'Robotics & Autonomous Systems Research',
      description: 'Planning under uncertainty, conformant belief-state manipulation, multi-robot coordination, and hardware automation systems.',
      canonicalPath: '/research',
      items: collectionItems,
    });

    return [getPersonAndProfileSchema('/research'), getPageBreadcrumbSchema('Research', '/research/'), collectionSchema, ...softwareSchemas];
  }, [thesisTools, autonomousTools]);

  return (
    <>
      <SEO
        title="Robotics & Autonomous Research"
        description="Discover robotics software research in conformant planning, belief-state manipulation, and autonomous systems by Ariel Anders, PhD (MIT CSAIL)."
        canonicalUrl="/research/"
        ogImage="/assets/research/bwsi-racecar/racecar_main.webp"
        jsonLd={researchSchemas}
      />

      <div className="space-y-8 sm:space-y-14">
        <header className="space-y-2.5 border-b border-line/20 pb-5 sm:pb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-text-main leading-tight">Robotics &amp; Algorithmic Research</h1>
          <p className="text-text-dim text-sm sm:text-base leading-relaxed">Planning under uncertainty, conformant belief-state manipulation, multi-robot coordination, and hardware automation systems.</p>
        </header>

        <section className="space-y-5 sm:space-y-8" id="thesis">
          <div className="border-b border-line pb-3 flex items-center justify-between gap-2">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-text-main flex items-center space-x-2 font-display"><Layers className="h-5 w-5 text-accent shrink-0" /><span>Graduate Theses</span></h2>
            <span className="text-sm font-semibold text-text-dim shrink-0">MIT CSAIL</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 max-w-5xl">
            {thesisTools.map((tool) => (<FlagshipCard key={tool.id} tool={tool} onNavigate={onNavigate} />))}
          </div>
        </section>

        <section className="space-y-5 sm:space-y-8" id="autonomous">
          <div className="border-b border-line pb-3 flex items-center justify-between">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-text-main flex items-center space-x-2 font-display"><Wrench className="h-5 w-5 text-accent shrink-0" /><span>Robotics and Academic Projects</span></h2>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {autonomousTools.map((tool) => (<ToolCard key={tool.id} tool={tool} onNavigate={onNavigate} />))}
          </div>
        </section>
        <ConsultingCallout />
      </div>
    </>
  );
};

export default ResearchListPage;
