/**
 * Plain-English historical glossary covering all 9 Open Itihasa NCERT chapters (Classes 6–12).
 * Provides safe, crash-proof tokenization for InlineGlossary.svelte.
 */

import type { GlossaryTerm } from './schemas';

export const GLOSSARY_TERMS: readonly GlossaryTerm[] = [
  // Class 6 & 12 — Harappan Civilisation
  {
    term: 'Citadel',
    aliases: ['Citadels'],
    plainEnglish: 'A raised, walled upper part of a Harappan city where public halls and granaries stood.',
    examContext: 'Built on mud-brick platforms in Mohenjo-daro, Harappa, and Kalibangan to stand above river floods.',
    eraTag: 'c. 2600–1900 BCE',
  },
  {
    term: 'Lower Town',
    plainEnglish: 'The larger, residential part of a Harappan city laid out in neat streets below the citadel.',
    examContext: 'Housed brick homes with private wells, bathing platforms, and drains linked to covered street sewers.',
    eraTag: 'c. 2600–1900 BCE',
  },
  {
    term: 'Steatite',
    plainEnglish: 'A soft soapstone that Harappan craftspeople carved into square seals and hardened by firing.',
    examContext: 'Coated with an alkaline paste and fired to turn white and durable; often carried a perforated rear boss.',
    eraTag: 'c. 2600–1900 BCE',
  },
  {
    term: 'Great Bath',
    plainEnglish: 'A large, watertight brick pool in Mohenjo-daro likely used for shared ritual bathing.',
    examContext: 'Lined with gypsum mortar and a layer of bitumen (natural tar) to stop water leakage.',
    eraTag: 'c. 2500 BCE',
  },
  {
    term: 'Lothal',
    plainEnglish: 'A Harappan port town in Gujarat with a giant brick dockyard for sea-going boats.',
    examContext: 'Located near the Gulf of Khambhat on a Sabarmati-Bhogavo channel; famous for carnelian beads and clay sealings.',
    eraTag: 'c. 2400–1900 BCE',
  },
  {
    term: 'Dholavira',
    plainEnglish: 'A stone-built Harappan city on a dry Gujarat island that stored rainwater in sixteen reservoirs.',
    examContext: 'Built on Khadir Bet in the Rann of Kachchh with three zones (Citadel, Middle Town, Lower Town) and a 10-sign signboard.',
    eraTag: 'c. 2500–2000 BCE',
  },
  {
    term: 'Meluhha',
    plainEnglish: 'The ancient Mesopotamian name for the Harappan region along the Indus and Gujarat coast.',
    examContext: 'Akkadian cuneiform tablets list carnelian, ivory, lapis lazuli, and timber arriving by ship from Meluhha.',
    eraTag: 'c. 2350–2000 BCE',
  },
  {
    term: 'Magan',
    plainEnglish: 'An ancient copper-rich region on the coast of Oman that traded by sea with Harappan ports.',
    examContext: 'Chemical traces of nickel in Harappan copper artefacts match Omani copper ores from Magan.',
    eraTag: 'c. 2400–1900 BCE',
  },
  {
    term: 'Dilmun',
    plainEnglish: 'An ancient island trading stop in the Persian Gulf (modern Bahrain) between Gujarat and Iraq.',
    examContext: 'Served as an entrepot where Harappan weights and seals met Mesopotamian merchants.',
    eraTag: 'c. 2400–1900 BCE',
  },
  {
    term: 'Chert',
    plainEnglish: 'A very hard, flint-like stone shaped into sharp blades and cubical market weights.',
    examContext: 'Harappan binary-decimal weights (1, 2, 4, 8, 16, 32...) were cut from banded Rohri chert in Sindh.',
    eraTag: 'c. 2600–1900 BCE',
  },
  {
    term: 'Stratigraphy',
    aliases: ['Stratigraphic'],
    plainEnglish: 'Reading buried soil layers from bottom to top to tell which objects are older or newer.',
    examContext: 'Each horizontal stratum marks an occupation phase; deeper layers are earlier unless disturbed.',
    eraTag: 'Archaeology',
  },
  {
    term: 'Faience',
    plainEnglish: 'A shiny, man-made glazed material produced by heating ground quartz with sand and gum.',
    examContext: 'Used across Harappan sites for small luxury pots, bangles, and beads rather than everyday jars.',
    eraTag: 'c. 2500–1900 BCE',
  },
  {
    term: 'Carnelian',
    plainEnglish: 'A deep-red stone bead prized across India and Mesopotamia, made by heating pale agate pebbles.',
    examContext: 'Chanhudaro and Lothal housed specialised kilns and tiny stone drills to perforate long carnelian beads.',
    eraTag: 'c. 2500–1900 BCE',
  },
  {
    term: 'Fired Brick',
    aliases: ['Baked Brick', 'Baked Bricks', 'Fired Bricks'],
    plainEnglish: 'Clay bricks baked hard in kilns in a strict 1:2:4 shape so walls and drains stayed watertight.',
    examContext: 'Standardised thickness:width:length ratio (1:2:4) enabled alternating header-stretcher bonding.',
    eraTag: 'c. 2600–1900 BCE',
  },

  // Class 11 — Writing and City Life (Mesopotamia)
  {
    term: 'Cuneiform',
    plainEnglish: 'Early wedge-shaped writing pressed onto wet clay tablets with a cut reed stylus.',
    examContext: 'Developed in southern Mesopotamia (c. 3200 BCE) from temple grain and livestock tallies.',
    eraTag: 'c. 3200–1700 BCE',
  },
  {
    term: 'Ziggurat',
    aliases: ['Ziggurats'],
    plainEnglish: 'A stepped mud-brick temple tower rising at the heart of a Mesopotamian city.',
    examContext: 'Acted as both shrine and administrative storehouse coordinating canal irrigation and rations.',
    eraTag: 'c. 3000–1800 BCE',
  },
  {
    term: 'Uruk',
    plainEnglish: 'One of the world’s earliest giant cities in southern Iraq, where writing first took shape.',
    examContext: 'Grew around 3500–3000 BCE with monumental temple precincts, wheel-made pottery, and cylinder seals.',
    eraTag: 'c. 3500–2800 BCE',
  },
  {
    term: 'Cylinder Seal',
    aliases: ['Cylinder Seals'],
    plainEnglish: 'A small carved stone tube rolled over wet clay to leave a continuous picture-band signature.',
    examContext: 'Unlike flat Harappan stamp seals, Mesopotamian cylinder seals rolled continuous scenes onto jar stoppers.',
    eraTag: 'c. 3200–1700 BCE',
  },

  // Class 7 — The Rise of Empires
  {
    term: 'Mahajanapada',
    aliases: ['Mahajanapadas'],
    plainEnglish: 'One of sixteen large, walled kingdoms and republics that emerged across northern India.',
    examContext: 'Sixth-century BCE states such as Magadha, Kosala, and Vajji used iron tools and regular taxation.',
    eraTag: 'c. 600–400 BCE',
  },
  {
    term: 'Alluvium',
    aliases: ['Alluvial'],
    plainEnglish: 'Rich, fine river soil dropped by floods that makes farmland grow heavy crops every year.',
    examContext: 'Fertile Ganga-Son alluvium gave Magadha agricultural surpluses to feed standing armies and towns.',
    eraTag: 'c. 600–185 BCE',
  },
  {
    term: 'Karshapana',
    aliases: ['Karshapanas', 'Punch-Marked Coin', 'Punch-Marked Coins'],
    plainEnglish: 'Early silver or copper coins stamped with tiny metal punches instead of moulded portraits.',
    examContext: 'Standardised 32-ratti silver karshapanas facilitated long-distance trade and state salaries under Magadha and the Mauryas.',
    eraTag: 'c. 500–185 BCE',
  },
  {
    term: 'Dhamma',
    plainEnglish: 'Emperor Ashoka’s shared moral code urging kindness, tolerance, and respect across all communities.',
    examContext: 'Spread via Prakrit rock and pillar edicts and special officers called Dhamma Mahamattas.',
    eraTag: 'c. 268–232 BCE',
  },
  {
    term: 'Kalinga',
    plainEnglish: 'A coastal kingdom in modern Odisha whose bloody conquest led Ashoka to renounce war.',
    examContext: 'Recorded in Major Rock Edict XIII (c. 261 BCE) as the turning point toward Dhamma-vijaya.',
    eraTag: 'c. 261 BCE',
  },
  {
    term: 'Magadha',
    plainEnglish: 'The fertile river kingdom in Bihar that grew into India’s first subcontinental empire.',
    examContext: 'Backed by Rajagriha/Pataliputra river hubs, nearby iron ore, and forest elephants.',
    eraTag: 'c. 600–185 BCE',
  },
  {
    term: 'Pataliputra',
    plainEnglish: 'The river-fort capital of Magadha and the Mauryan Empire at modern Patna.',
    examContext: 'Situated at the confluence of the Ganga, Son, and Gandak rivers, controlling riverine trade.',
    eraTag: 'c. 450–185 BCE',
  },
  {
    term: 'Prakrit',
    plainEnglish: 'Everyday spoken languages of ancient India in which Ashoka carved his public edicts.',
    examContext: 'Written mostly in Brahmi script across India so ordinary passers-by could hear officials read edicts aloud.',
    eraTag: 'c. 300 BCE',
  },
  {
    term: 'Stupa',
    aliases: ['Stupas'],
    plainEnglish: 'A dome-shaped stone and brick mound built over sacred Buddhist relics.',
    examContext: 'Sanchi Stupa’s gateways (toranas) record collective donations from ivory carvers, merchants, and monks.',
    eraTag: 'c. 250 BCE–100 CE',
  },
  {
    term: 'Arthashastra',
    plainEnglish: 'A famous Sanskrit handbook on statecraft, taxes, spies, and trade linked to Kautilya.',
    examContext: 'Details Mauryan-era revenue departments, mining monopolies, and frontier management.',
    eraTag: 'c. 300 BCE–200 CE',
  },

  // Class 8 & 9 — Rise of the Marathas & Resistance and Resilience
  {
    term: 'Ashta Pradhan',
    aliases: ['Ashtapradhan'],
    plainEnglish: 'Shivaji’s eight-minister cabinet where each minister held a clear job instead of ruling by birth.',
    examContext: 'Included the Peshwa (prime minister), Amatya (finance), Senapati (army), and Sumant (foreign affairs).',
    eraTag: '1674 CE',
  },
  {
    term: 'Swarajya',
    plainEnglish: 'Self-rule anchored in local forts, fair peasant taxes, and a coastal navy built by the Marathas.',
    examContext: 'Distinguished core home territories directly taxed by Maratha officers from outer tribute zones.',
    eraTag: '1645–1761 CE',
  },
  {
    term: 'Chauth',
    plainEnglish: 'A one-fourth (25%) tax collected by the Marathas from neighbouring regions in return for non-raiding.',
    examContext: 'Levied outside core Swarajya lands to fund cavalry and fort garrisons.',
    eraTag: '17th–18th Century',
  },
  {
    term: 'Sardeshmukhi',
    plainEnglish: 'An extra 10% tribute claimed by the Maratha ruler as chief hereditary headman of the Deccan.',
    examContext: 'Collected alongside Chauth to assert supreme regional revenue rights.',
    eraTag: '17th–18th Century',
  },
  {
    term: 'Ajnapatra',
    plainEnglish: 'A 1715 Maratha manual on guarding hill forts, protecting timber forests, and encouraging traders.',
    examContext: 'Written by Ramachandra Pant Amatya, codifying Shivaji’s statecraft and naval-fort logistics.',
    eraTag: '1715 CE',
  },
  {
    term: 'Bargir',
    aliases: ['Bargirs'],
    plainEnglish: 'State-equipped cavalry soldiers whose horses and weapons were supplied by the Maratha treasury.',
    examContext: 'Contrasted with Silahdars, who brought their own horses and gear in exchange for higher pay.',
    eraTag: '17th–18th Century',
  },
  {
    term: 'Paik',
    aliases: ['Paiks'],
    plainEnglish: 'Assam’s rotating village militia and public-works system under the Ahom kingdom.',
    examContext: 'Able-bodied men served the state in shifts (gots) for embankment repair, farming, or river defence.',
    eraTag: '13th–19th Century',
  },
  {
    term: 'Buranji',
    aliases: ['Buranjis'],
    plainEnglish: 'Detailed historical chronicles written in Assam on bark strips to record Ahom governance and battles.',
    examContext: 'Documented diplomacy, river campaigns like Saraighat (1671), and Paik administration.',
    eraTag: '16th–18th Century',
  },
  {
    term: 'Khalsa',
    plainEnglish: 'The disciplined, casteless community of Sikh soldier-saints founded by Guru Gobind Singh in 1699.',
    examContext: 'United followers under shared symbols and collective defence against Mughal persecution.',
    eraTag: '1699 CE',
  },
  {
    term: 'Hundi',
    aliases: ['Hundis'],
    plainEnglish: 'A trusted paper credit note that let Indian merchants transfer money safely across cities without carrying coins.',
    examContext: 'Honoured by banking houses (sarrafs) from Surat to Bengal and Central Asia.',
    eraTag: 'Medieval–Early Modern',
  },
  {
    term: 'Vijayanagara',
    plainEnglish: 'A wealthy South Indian empire centred at Hampi that built granite canals and temple towns.',
    examContext: 'Visited by Persian envoy Abdur Razzaq (1443), who praised its seven concentric fort rings and bazaars.',
    eraTag: '1336–1565 CE',
  },
  {
    term: 'Tank Committee',
    aliases: ['Eri Variyam', 'Sabha'],
    plainEnglish: 'An elected village council in Chola South India that kept irrigation tanks and sluices in repair.',
    examContext: 'Recorded in the 10th-century Uttaramerur inscriptions using palm-leaf lotteries (kudavolai).',
    eraTag: 'c. 900–1200 CE',
  },

  // Class 10 — Print Culture and the Modern World
  {
    term: 'Woodblock',
    aliases: ['Woodblock Printing'],
    plainEnglish: 'Printing by carving reversed words and pictures onto a wooden block, inking it, and pressing paper onto it.',
    examContext: 'Originated in East Asia by c. 594 CE; used to print the 868 CE Diamond Sutra scroll.',
    eraTag: 'c. 594–1800 CE',
  },
  {
    term: 'Movable Type',
    plainEnglish: 'Loose, reusable metal or clay letter blocks arranged into lines so pages can be printed fast.',
    examContext: 'Pioneered with clay/metal in East Asia and mechanised in Europe by Johannes Gutenberg (c. 1448).',
    eraTag: 'c. 1040–1500 CE',
  },
  {
    term: 'Vernacular Press',
    aliases: ['Vernacular Press Act'],
    plainEnglish: 'Newspapers printed in Indian regional languages, targeted by an 1878 British censorship law.',
    examContext: 'Lord Lytton’s Vernacular Press Act (1878) allowed confiscating presses that published critical reports.',
    eraTag: '1878 CE',
  },
  {
    term: 'Broadsheet',
    aliases: ['Broadsheets'],
    plainEnglish: 'A large, single-sheet printed paper used to spread news, debates, and protest calls fast.',
    examContext: 'Carried reformist debates in 1820s Calcutta and nationalist appeals during 1920–1942.',
    eraTag: '19th–20th Century',
  },
  {
    term: 'Lithography',
    aliases: ['Lithographs'],
    plainEnglish: 'A flat-stone printing method that let artists reproduce handwritten Urdu, Hindi, and picture pages cheaply.',
    examContext: 'Naval Kishore Press and Battala printers used lithography to reach wide Indian-language readerships.',
    eraTag: '19th Century',
  },
  {
    term: 'Chapbook',
    aliases: ['Chapbooks'],
    plainEnglish: 'Pocket-sized, cheap paper booklets sold by travelling pedlars to working families.',
    examContext: 'Known as Bibliotheque Bleue in France and penny chapbooks in England.',
    eraTag: '17th–19th Century',
  },

  // Class 10 & 12 — Nationalism in India & Mahatma Gandhi
  {
    term: 'Satyagraha',
    plainEnglish: 'Holding firmly to truth through peaceful, non-violent protest without hating your opponent.',
    examContext: 'Developed by Mahatma Gandhi in South Africa and applied at Champaran (1917), Kheda, and Ahmedabad (1918).',
    eraTag: '1915–1948 CE',
  },
  {
    term: 'Tinkathia',
    plainEnglish: 'An unfair colonial rule forcing Champaran farmers to grow indigo on three-twentieths of their land.',
    examContext: 'Abolished after Gandhi’s 1917 Champaran Satyagraha and official inquiry committee.',
    eraTag: '1917 CE',
  },
  {
    term: 'Hartal',
    aliases: ['Hartals'],
    plainEnglish: 'A peaceful shutdown of shops, schools, and streets to protest an unjust law.',
    examContext: 'Nationwide hartal on 6 April 1919 opposed the Rowlatt Act.',
    eraTag: '1919–1934 CE',
  },
  {
    term: 'Rowlatt Act',
    plainEnglish: 'A 1919 British law that allowed jailing political suspects for two years without a trial.',
    examContext: 'Passed hurriedly through the Imperial Legislative Council despite united Indian member opposition.',
    eraTag: '1919 CE',
  },
  {
    term: 'Salt Act',
    aliases: ['1882 Salt Act', 'Salt Tax'],
    plainEnglish: 'A British law banning Indians from collecting or making natural sea salt without paying a tax.',
    examContext: 'Targeted by Gandhi’s 240-mile Sabarmati-to-Dandi march (12 March – 6 April 1930) to launch Civil Disobedience.',
    eraTag: '1882–1930 CE',
  },
  {
    term: 'Civil Disobedience',
    plainEnglish: 'Openly and peacefully breaking an unfair colonial law, rather than just boycotting schools or offices.',
    examContext: 'Launched in April 1930 at Dandi; differed from Non-Cooperation (1920–22) by directly defying laws.',
    eraTag: '1930–1934 CE',
  },
  {
    term: 'Non-Cooperation',
    plainEnglish: 'Refusing to run British courts, schools, titles, and foreign cloth shops so colonial rule could not function.',
    examContext: 'Adopted at the Nagpur Congress session (Dec 1920) alongside Khilafat; withdrawn after Chauri Chaura (Feb 1922).',
    eraTag: '1920–1922 CE',
  },
  {
    term: 'Khilafat',
    plainEnglish: 'A movement by Indian Muslims defending the Ottoman Caliph that joined forces with Gandhi’s Non-Cooperation.',
    examContext: 'Led by Muhammad Ali and Shaukat Ali (1919–1922) to forge Hindu-Muslim unity against British rule.',
    eraTag: '1919–1922 CE',
  },
  {
    term: 'Purna Swaraj',
    plainEnglish: 'Complete independence from British rule, declared as the Congress goal in December 1929.',
    examContext: 'Passed at the Lahore Congress session under Jawaharlal Nehru; 26 January 1930 marked as Independence Day.',
    eraTag: '1929–1930 CE',
  },
  {
    term: 'Poona Pact',
    plainEnglish: 'A 1932 agreement between Mahatma Gandhi and Dr. B.R. Ambedkar reserving seats for Depressed Classes inside general electorates.',
    examContext: 'Signed at Yerwada Jail (Sept 1932), replacing separate electorates under the Communal Award.',
    eraTag: '1932 CE',
  },
  {
    term: 'Chauri Chaura',
    plainEnglish: 'A 1922 clash in Uttar Pradesh where protesters burned a police station, prompting Gandhi to halt Non-Cooperation.',
    examContext: 'Occurred in February 1922 in Gorakhpur district; showed Gandhi’s commitment to strict non-violence.',
    eraTag: '1922 CE',
  },
  {
    term: 'Prati Sarkar',
    plainEnglish: 'Parallel citizen-run local governments formed in districts like Satara during the 1942 Quit India uprising.',
    examContext: 'Organised village courts (nyayadan mandals) and grain distribution after colonial authority collapsed.',
    eraTag: '1942–1945 CE',
  },
  {
    term: 'Quit India',
    plainEnglish: 'The 1942 mass uprising calling on Britain to leave India immediately under the slogan “Do or Die”.',
    examContext: 'Launched on 8 August 1942 at Gowalia Tank, Bombay; sparked nationwide strikes and underground networks.',
    eraTag: '1942 CE',
  },
  {
    term: 'Gandhi-Irwin Pact',
    plainEnglish: 'A 1931 truce where Gandhi paused Civil Disobedience to join London talks and the Viceroy freed peaceful prisoners.',
    examContext: 'Signed on 5 March 1931 before the Second Round Table Conference; coastal families regained local salt rights.',
    eraTag: '1931 CE',
  },
];

const NORMALIZED_MAP = new Map<string, GlossaryTerm>();
for (const entry of GLOSSARY_TERMS) {
  NORMALIZED_MAP.set(entry.term.toLowerCase(), entry);
  for (const alias of entry.aliases ?? []) {
    NORMALIZED_MAP.set(alias.toLowerCase(), entry);
  }
}

export function getAllGlossaryTerms(): readonly GlossaryTerm[] {
  return GLOSSARY_TERMS;
}

/**
 * Looks up a glossary term or alias case-insensitively.
 */
export function lookupGlossaryTerm(word: string): GlossaryTerm | undefined {
  const clean = word.trim().replace(/[.,!?;:'"()\[\]]+$/g, '').toLowerCase();
  if (!clean) return undefined;
  const direct = NORMALIZED_MAP.get(clean);
  if (direct) return direct;
  if (clean.endsWith('s') && clean.length > 3) {
    return NORMALIZED_MAP.get(clean.slice(0, -1));
  }
  return undefined;
}

function escapeRegex(literal: string): string {
  return literal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export interface GlossaryToken {
  text: string;
  term?: GlossaryTerm;
}

/**
 * Splits prose into plain text and matched GlossaryTerm tokens without regex crashes.
 * When `explicitTerms` is supplied and resolves to known terms, prioritizes/restricts matching
 * to those curated terms so beats stay visually calm.
 */
export function tokenizeGlossaryText(
  text: string,
  explicitTerms?: string[],
): GlossaryToken[] {
  if (!text) return [];

  let candidateTerms: GlossaryTerm[];
  if (explicitTerms && explicitTerms.length > 0) {
    const resolved: GlossaryTerm[] = [];
    const seen = new Set<string>();
    for (const raw of explicitTerms) {
      const found = lookupGlossaryTerm(raw);
      if (found && !seen.has(found.term)) {
        seen.add(found.term);
        resolved.push(found);
      }
    }
    candidateTerms = resolved.length > 0 ? resolved : [...GLOSSARY_TERMS];
  } else {
    candidateTerms = [...GLOSSARY_TERMS];
  }

  const phrasePairs: Array<{ phrase: string; entry: GlossaryTerm }> = [];
  for (const entry of candidateTerms) {
    phrasePairs.push({ phrase: entry.term, entry });
    for (const alias of entry.aliases ?? []) {
      phrasePairs.push({ phrase: alias, entry });
    }
  }

  phrasePairs.sort((a, b) => b.phrase.length - a.phrase.length);

  const uniquePatterns: string[] = [];
  const phraseLookup = new Map<string, GlossaryTerm>();
  for (const { phrase, entry } of phrasePairs) {
    const lower = phrase.toLowerCase();
    if (!phraseLookup.has(lower)) {
      phraseLookup.set(lower, entry);
      uniquePatterns.push(escapeRegex(phrase));
    }
  }

  if (uniquePatterns.length === 0) {
    return [{ text }];
  }

  let regex: RegExp;
  try {
    regex = new RegExp(
      `(?<![\\p{L}\\p{N}])(${uniquePatterns.join('|')})(?![\\p{L}\\p{N}])`,
      'giu',
    );
  } catch {
    // Safe ASCII fallback if Unicode property escapes are unavailable.
    regex = new RegExp(`\\b(${uniquePatterns.join('|')})\\b`, 'gi');
  }

  const tokens: GlossaryToken[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match[0].length === 0) {
      regex.lastIndex += 1;
      continue;
    }
    if (match.index > lastIndex) {
      tokens.push({ text: text.slice(lastIndex, match.index) });
    }
    const matchedText = match[0];
    const term = phraseLookup.get(matchedText.toLowerCase()) ?? lookupGlossaryTerm(matchedText);
    tokens.push(term ? { text: matchedText, term } : { text: matchedText });
    lastIndex = match.index + matchedText.length;
  }

  if (lastIndex < text.length) {
    tokens.push({ text: text.slice(lastIndex) });
  }

  return tokens.length > 0 ? tokens : [{ text }];
}
