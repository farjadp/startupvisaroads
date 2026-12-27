'use client';

// ============================================================================
// Component: components/silk-road/idea/SrIdeaMore.tsx
// A drawer with its button underneath: the content slides open above the
// button. The content is in the server HTML; closed, it is inert. Without
// JavaScript it is simply open. Closing brings the reader back to the section.
// ============================================================================
import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { outlinePill } from '../buttons';

export default function SrIdeaMore({ more, less, anchor, children }: { more: string; less: string; anchor: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const toggle = () => {
    if (open) document.getElementById(anchor)?.scrollIntoView({ block: 'start' });
    setOpen(!open);
  };
  return (
    <>
      <noscript>
        <style>{'[data-idea-more]{grid-template-rows:1fr!important;visibility:visible!important}[data-idea-more-button]{display:none!important}'}</style>
      </noscript>
      <div
        id={id}
        data-idea-more
        inert={!open}
        className={`grid transition-[grid-template-rows,visibility] duration-500 ease-out motion-reduce:transition-none print:visible print:grid-rows-[1fr] ${open ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'}`}
      >
        {/* clip, not hidden: the table's head stays sticky */}
        <div className="min-h-0 overflow-y-clip">{children}</div>
      </div>
      <div data-idea-more-button className="mt-6 flex justify-center print:hidden">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={toggle} className={`${outlinePill} min-h-[52px]`}>
          {open ? less : more}
          <ChevronDown aria-hidden="true" className={`h-5 w-5 transition-transform duration-300 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>
    </>
  );
}
