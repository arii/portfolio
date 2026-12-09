import type React from 'react';
import { Navigate, useParams } from 'react-router-dom';
import Layout from '@/components/Layout';
import Home from '@/pages/Home';
import About from '@/pages/About';
import Consulting from '@/pages/Consulting';
import ConsultingPrototype from '@/pages/ConsultingPrototype';
import DevAI from '@/pages/DevAI';
import Research from '@/pages/Research';
import Resume from '@/pages/Resume';
import NotFound from '@/pages/NotFound';

const DevAIDoubleRedirect: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  return <Navigate to={slug ? `/devai/${slug}` : '/devai'} replace />;
};

const ResearchDoubleRedirect: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  return <Navigate to={slug ? `/research/${slug}` : '/research'} replace />;
};

export const routes = [
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: 'portfolio',
        element: <Navigate to="/devai/" replace />,
      },
      {
        path: 'projects',
        element: <Navigate to="/devai/" replace />,
      },
      {
        path: 'about',
        element: <About />,
      },
      {
        path: 'consulting',
        element: <Consulting />,
      },
      {
        path: 'consulting-prototype',
        element: <ConsultingPrototype />,
      },
      {
        path: 'devai',
        element: <DevAI />,
      },
      {
        path: 'devai/:slug',
        element: <DevAI />,
      },
      {
        path: 'devai/devai/:slug',
        element: <DevAIDoubleRedirect />,
      },
      {
        path: 'research',
        element: <Research />,
      },
      {
        path: 'research/:slug',
        element: <Research />,
      },
      {
        path: 'research/research/:slug',
        element: <ResearchDoubleRedirect />,
      },
      {
        path: 'resume',
        element: <Resume />,
      },
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
];
