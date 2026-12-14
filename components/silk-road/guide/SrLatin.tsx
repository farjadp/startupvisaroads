// ============================================================================
// Component: components/silk-road/guide/SrLatin.tsx
// Persian text with its Latin runs (programme codes, agency names: «O-1A»,
// «Business Finland») isolated in <bdi dir="ltr">, so punctuation and digits
// around them keep their places in a right-to-left line (spec 03 §3).
// The text itself is unchanged.
// ============================================================================
import React from 'react';
import { latinRuns } from '@/lib/silk-road/guide';

export default function SrLatin({ text }: { text: string }) {
  return (
    <>
      {latinRuns(text).map((r, i) =>
        r.latin ? (
          // Short runs (codes such as «O-1A», «CLB 5», names such as «Start-up Denmark») never break across lines.
          <bdi key={i} dir="ltr" className={r.text.length <= 20 ? 'whitespace-nowrap' : undefined}>
            {r.text}
          </bdi>
        ) : (
          <React.Fragment key={i}>{r.text}</React.Fragment>
        ),
      )}
    </>
  );
}
