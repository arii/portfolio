// Smaller DevAI tools shown as a compact row on the DevAI page.
// `href` is optional; entries without one render as plain text.
export interface SmallerTool {
  id: string;
  name: string;
  description: string;
  status: string;
  href?: string;
}

export const DEVAI_SMALLER_TOOLS: SmallerTool[] = [
  {
    id: 'localform-ai',
    name: 'LocalForm AI',
    description:
      "a Chrome extension that drafts form answers from a profile you control, using Chrome's built-in AI.",
    status: 'In development',
    href: 'https://github.com/arii/localform-ai',
  },
  {
    id: 'wcs-weekend-packer',
    name: 'WCS Weekend Packer',
    description:
      'a chat agent that helps West Coast Swing dancers plan event weekends, built from my BoomTick travel guides. Public on Santai Explore; submitted to Santai Hackathon #1 on Dec 2, 2026.',
    status: 'Live',
    href: 'https://hub.sant.ai/agents/472',
  },
  {
    id: 'tokenswithtaste',
    name: 'TokensWithTaste',
    description:
      'a token-spend gateway, queue, and ledger across my repos. It routes each task to the model class the task needs and records a reconciled cost receipt per run. In progress.',
    status: 'In development',
  },
];
