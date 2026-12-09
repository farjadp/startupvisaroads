// ============================================================================
// scripts/linkedin-dry-run.ts
// Write LinkedIn page posts from live VisaRoads pages and print them, with the
// validator's findings. Never posts anything and never touches the database:
// it reads the public page and calls the writer model, nothing else.
//
//   npx tsx scripts/linkedin-dry-run.ts <visaroads.com URL> [more URLs]
//
// Needs OPENAI_API_KEY (and AUTOPILOT_MODEL if the writer model differs).
// ============================================================================
import * as cheerio from 'cheerio';
import { chatJson } from '@/lib/autopilot/pipeline';
import { generatePost, pageText } from '@/lib/linkedin/generate';
import { classify } from '@/lib/linkedin/select';

async function main() {
  const urls = process.argv.slice(2);
  if (!urls.length) throw new Error('Give at least one visaroads.com page URL');
  for (const url of urls) {
    if (!/^https:\/\/(www\.)?visaroads\.com\/en\//.test(url)) throw new Error(`Not an English VisaRoads page: ${url}`);
    const html = await (await fetch(url, { redirect: 'follow' })).text();
    const $ = cheerio.load(html);
    const title = $('h1').first().text().trim();
    const main = $('main').html() ?? html;
    const sourceType = url.includes('/case-studies/') ? 'case-study' : 'article';
    const kind = classify({ sourceType, title });
    const g = await generatePost({ title, url, kind, text: pageText(main) }, (prompt) => chatJson<{ post?: string }>(prompt, 0.6));
    console.log(`\n════ ${title}\n${url}\nkind: ${kind} · ${g.body.length} characters · ${g.attempts} attempt(s)`);
    console.log(g.issues.length ? `ISSUES:\n- ${g.issues.join('\n- ')}` : 'Meets every rule.');
    console.log(`\n${g.body}\n\n— first comment: ${g.comment}`);
  }
}
main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
