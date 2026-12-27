// The Persian tools hub: every tool is one link, the idea assessment included,
// and every route checker is listed once.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { TOOL_CHECKS, IDEA_TOOL_PATH } from '@/lib/fa/tool-paths';
import { allCheckRoutes } from '@/lib/fa/tools-data';
import { toolsHub } from '@/content/fa/tools';
import { IDEA_ROADMAP_URL } from '@/content/fa/idea-assessment';

describe('/fa/tools hub', () => {
  it('lists every checker once', () => {
    const slugs = allCheckRoutes().map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs.length).toBe(Object.keys(TOOL_CHECKS).length);
  });
  it('links the idea assessment and says it needs an invitation', () => {
    expect(IDEA_TOOL_PATH).toBe('/idea-assessment');
    expect(readFileSync('components/silk-road/tools/SrToolsHub.tsx', 'utf8')).toContain('href={IDEA_TOOL_PATH}');
    expect(toolsHub.cards.idea.time).toContain('دعوت‌نامه');
    expect(IDEA_ROADMAP_URL).toBe('https://idea.visaroads.com/roadmap');
  });
});
