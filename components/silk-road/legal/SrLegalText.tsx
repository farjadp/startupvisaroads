// ============================================================================
// Component: components/silk-road/legal/SrLegalText.tsx
// SrLatin for legal text, plus two runs it splits wrongly in a right-to-left
// line: e-mail addresses (latinRuns stops at «@», so «privacy@visaroads.com»
// showed as «visaroads.com@privacy») and company names ending in «Inc.»
// (latinRuns drops the final dot, which then jumped to the far side of the
// name). Both are kept whole inside one <bdi dir="ltr">. Text is unchanged.
// ============================================================================
import React from 'react';
import SrLatin from '../guide/SrLatin';

const WHOLE = /[\p{Script=Latin}0-9._%+-]+@[\p{Script=Latin}0-9-]+(?:\.[\p{Script=Latin}0-9-]+)*\.\p{Script=Latin}{2,}|(?:\p{Script=Latin}[\p{Script=Latin}0-9&'’-]*\s+)+Inc\./gu;

export default function SrLegalText({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(WHOLE)) {
    const i = m.index ?? 0;
    if (i > last) parts.push(<SrLatin key={`t${last}`} text={text.slice(last, i)} />);
    parts.push(
      <bdi key={`l${i}`} dir="ltr" className="whitespace-nowrap">
        {m[0]}
      </bdi>,
    );
    last = i + m[0].length;
  }
  if (last < text.length) parts.push(<SrLatin key={`t${last}`} text={text.slice(last)} />);
  return <>{parts}</>;
}
