// ============================================================================
// components/guide/visual/ru.tsx
// The visual kit for the Russian guided routes (31 Dec 2026): everything from
// ./index unchanged, with Detail's fold labels in Russian. The translated
// copies (SpainEn.ru.tsx) import this module in place of the kit through a
// manifest-ru rename, so the English page keeps its labels byte for byte.
// ============================================================================
import React from 'react';
import BaseDetail from './Detail';
import BaseStepLine from './StepLine';

export * from './index';

/** StepLine with the screen-reader step word in Russian. */
export function StepLine(props: Omit<React.ComponentProps<typeof BaseStepLine>, 'stepWord'>) {
  return <BaseStepLine {...props} stepWord="Шаг" />;
}

export function Detail({ minutes, label, closeLabel, children }: Omit<React.ComponentProps<typeof BaseDetail>, 'lang'>) {
  const meta = minutes ? ` · около ${Math.max(1, Math.round(minutes))} мин` : '';
  return (
    <BaseDetail lang="en" label={`${label ?? 'Подробнее'}${meta}`} closeLabel={closeLabel ?? 'Свернуть'}>
      {children}
    </BaseDetail>
  );
}
