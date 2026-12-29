import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Box, Stack } from '@/components/layout';
import { FAQItem } from '@/utils/schema';

export interface FAQSectionProps {
  faqs: FAQItem[];
  /** Render without the surrounding panel. */
  flat?: boolean;
}

export const FAQSection: React.FC<FAQSectionProps> = ({ faqs, flat }) => {
  const [openIndexes, setOpenIndexes] = useState<number[]>([]);

  const toggleItem = (index: number) => {
    setOpenIndexes((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  return (
    <Box as="section" className={flat ? undefined : 'editorial-panel'} p={flat ? undefined : 6}>
      <h2 className="section-title pb-3">
        Frequently Asked Questions
      </h2>
      <Stack className="divide-y divide-line border-y border-line">
        {faqs.map((faq, index) => {
          const isOpen = openIndexes.includes(index);
          const headerId = `faq-header-${index}`;
          const panelId = `faq-panel-${index}`;

          return (
            <Box key={index}>
              <button
                type="button"
                id={headerId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleItem(index)}
                className="w-full text-left font-bold text-text-main text-sm sm:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md transition-colors cursor-pointer"
              >
                <span className="tap-target flex items-center justify-between gap-4 py-3">
                  <span>{faq.question}</span>
                  <ChevronDown
                    width={20}
                    height={20}
                    className={`text-text-dim shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              {/* Always in the served HTML so search engines and AI crawlers can read the answer. */}
              <Box
                id={panelId}
                role="region"
                aria-labelledby={headerId}
                hidden={!isOpen}
                pb={4}
              >
                <p className="text-sm sm:text-base text-text-body leading-relaxed max-w-2xl">
                  {faq.answer}
                </p>
              </Box>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
};
