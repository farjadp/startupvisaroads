import { describe, expect, it } from 'vitest';
import { definedBusinessNames } from '../fc-parser';
import { findPii } from '../anonymise';

// Made-up names in the shapes real decisions use (2026 FC 1533, 1449, 1488).
describe('definedBusinessNames: businesses the reasons introduce as a defined term', () => {
  it('picks up "Name (ABBR)" and "Name [ABBR]" with the short form', () => {
    const p = {
      5: 'The Applicant founded Willowmere Facilities Management (WFM) in January 2024 with the aim of providing services.',
      6: 'He is the CEO of Quarrytown Mechanical Services Company [QMSC], an Iranian business.',
      7: 'The company the Applicant intended to expand, Larkspur Trading Co. (LTC), lacked operations abroad.',
    };
    expect(definedBusinessNames(p).sort()).toEqual(
      ['Larkspur Trading Co', 'LTC', 'QMSC', 'Quarrytown Mechanical Services Company', 'WFM', 'Willowmere Facilities Management'].sort(),
    );
  });

  it('ignores public bodies, laws, programmes, documents, places, case-law tags and generic acronyms', () => {
    const p = {
      1: 'a decision of an officer of Immigration, Refugees and Citizenship Canada [IRCC]',
      2: 'the Immigration and Refugee Protection Act, SC 2001, c 27 [IRPA] and the Global Case Management System [GCMS] notes',
      3: 'a Labour Market Impact Assessment (LMIA) and the York Entrepreneurship Development Institute (YEDI) commitment certificate',
      4: 'Canada (Minister of Citizenship and Immigration) v Vavilov [Vavilov] 2019 SCC 65 at para 86',
      5: 'he lives in the United Arab Emirates (UAE); the product is an Artificial Intelligence (AI) assisted application',
      6: 'the Start-Up Business Class (SUV) and the Principal Applicant [PA]',
    };
    expect(definedBusinessNames(p)).toEqual([]);
  });

  it('a short form that does not abbreviate the name is not taken', () => {
    expect(definedBusinessNames({ 1: 'Meadowbank Bakery (XYZ) was mentioned.' })).toEqual([]);
  });
});

describe('anonymise: business names block a claim as a whole phrase', () => {
  const terms = ['Willowmere Facilities Management', 'WFM'];
  it('blocks the full name and the short form', () => {
    expect(findPii('The Applicant founded Willowmere Facilities Management in 2024.', { mode: 'A', names: [], terms }).some((f) => f.kind === 'term' && f.severity === 'block')).toBe(true);
    expect(findPii("what the Applicant offers as WFM's competitive advantage", { mode: 'A', names: [], terms }).some((f) => f.kind === 'term')).toBe(true);
  });
  it('does not block the ordinary words on their own', () => {
    expect(findPii('expert childcare facility management services', { mode: 'A', names: [], terms })).toEqual([]);
  });
});
