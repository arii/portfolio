import React from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import DevAIListPage from './DevAIListPage';
import ResearchDetailPage from './ResearchDetailPage';

export interface DevAIProps {
  subtitle?: string;
}

const DevAI: React.FC<DevAIProps> = () => {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();

  const handleNavigate = (targetSlug: string) => {
    const cleanSlug = targetSlug.replace(/^\/?(devai|research)\//, '').replace(/^\//, '').replace(/\/+$/, '');
    navigate(`/devai/${cleanSlug}/`);
  };

  const handleBack = () => {
    navigate('/devai');
  };

  if (slug) {
    const targetMap = new Map<string, string>([
      ['leac-monitoring-software', 'leac-monitoring-software'],
      ['leac-monitoring', 'leac-monitoring-software'],
      ['leac', 'leac-monitoring-software'],
      ['light-therapy-mit', 'light-therapy-mit'],
      ['light-therapy', 'light-therapy-mit'],
      ['boop-light-detector', 'boop-light-detector'],
      ['boop', 'boop-light-detector'],
    ]);

    const redirectTarget = targetMap.get(slug);
    if (redirectTarget) {
      return <Navigate to={`/research/${redirectTarget}`} replace />;
    }

    return <ResearchDetailPage slug={slug} onBack={handleBack} />;
  }

  return <DevAIListPage onNavigate={handleNavigate} />;
};

export default DevAI;
