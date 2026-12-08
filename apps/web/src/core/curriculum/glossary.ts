/**
 * Plain-English historical glossary covering all 46 Open Itihasa NCERT chapters (Classes 6–12 & World History).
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

  // Class 6, 7, 9 & 12 — Prehistory, Early Historic, Gupta & Epigraphy
  {
    term: 'Microlith',
    aliases: ['Microliths'],
    plainEnglish: 'Tiny, sharp stone blades crafted by Mesolithic hunter-gatherers and fixed into bone or wood handles.',
    examContext: 'Found in Mesolithic strata at Bhimbetka (Madhya Pradesh) and Bagor (Rajasthan) alongside hematite rock art.',
    eraTag: 'c. 10,000–4000 BCE',
  },
  {
    term: 'Epigraphy',
    aliases: ['Epigraphic', 'Inscriptions', 'Inscription'],
    plainEnglish: 'The study of ancient words carved onto stone pillars, temple walls, and copper plates.',
    examContext: 'James Prinsep deciphered Ashokan Brahmi and Kharoshthi inscriptions in 1837–1838.',
    eraTag: 'Ancient–Medieval',
  },
  {
    term: 'Numismatics',
    plainEnglish: 'Studying old coins to reconstruct kingdoms, trade routes, script changes, and metal purity.',
    examContext: 'Indo-Greek portrait coins, Kushan and Gupta gold dinars, and Roman aurei found in South India.',
    eraTag: 'c. 600 BCE–600 CE',
  },
  {
    term: 'Painted Grey Ware',
    aliases: ['PGW'],
    plainEnglish: 'Fine, wheel-turned grey pottery painted with black geometric patterns from early Iron Age settlements.',
    examContext: 'Dated c. 1200–600 BCE at Hastinapur (Period II) and Atranjikhera across the Upper Ganga-Yamuna Doab.',
    eraTag: 'c. 1200–600 BCE',
  },
  {
    term: 'NBPW',
    aliases: ['Northern Black Polished Ware'],
    plainEnglish: 'Shiny, mirror-black luxury pottery made during the rise of cities and kingdoms across northern India.',
    examContext: 'Marks the Second Urbanisation (c. 600–200 BCE) across Kashi, Magadha, and Mauryan trade centres.',
    eraTag: 'c. 600–200 BCE',
  },
  {
    term: 'Janapada',
    aliases: ['Janapadas'],
    plainEnglish: 'A territory where a clan or people settled down and built their first shared towns and farms.',
    examContext: 'Literally "where the people (jana) set foot (pada)"; sixteen Mahajanapadas grew out of earlier janapadas.',
    eraTag: 'c. 1000–600 BCE',
  },
  {
    term: 'Gana-Sangha',
    aliases: ['Gana', 'Sangha'],
    plainEnglish: 'An ancient Indian oligarchic republic ruled by an assembly of clan leaders instead of a single king.',
    examContext: 'The Vajji confederacy at Vaishali and the Shakya clan operated through collective assemblies.',
    eraTag: 'c. 600–400 BCE',
  },
  {
    term: 'Prashasti',
    aliases: ['Prashastis'],
    plainEnglish: 'A poetic praise inscription carved to celebrate a ruler’s victories, genealogy, and royal gifts.',
    examContext: 'Harishena’s Sanskrit Prayaga Prashasti on the Allahabad Pillar celebrates Samudragupta.',
    eraTag: 'c. 2nd–12th Century CE',
  },
  {
    term: 'Dinar',
    aliases: ['Dinars', 'Suvarna'],
    plainEnglish: 'High-purity gold coins issued by Gupta and Kushan emperors featuring royal portraits and deities.',
    examContext: 'Samudragupta and Kumaragupta I issued diverse gold dinar types (Lyrist, Ashvamedha, Archer).',
    eraTag: 'c. 320–550 CE',
  },
  {
    term: 'Agrahara',
    aliases: ['Brahmadeya'],
    plainEnglish: 'Tax-free village land granted by a ruler to scholars, priests, or temples through an inscribed copper plate.',
    examContext: 'Recorded from Gupta and Pallava-Chola copper-plate charters, reshaping rural revenue and literacy.',
    eraTag: 'c. 4th–13th Century CE',
  },
  {
    term: 'Samanta',
    aliases: ['Samantas'],
    plainEnglish: 'A regional lord who owed military troops and tribute to a higher king while governing local lands.',
    examContext: 'Between the 6th and 12th centuries, powerful samantas like the Rashtrakutas founded their own dynasties.',
    eraTag: 'c. 500–1200 CE',
  },
  {
    term: 'Nalanda',
    plainEnglish: 'A renowned monastic university in Bihar that drew scholars from across India, Tibet, China, and Southeast Asia.',
    examContext: 'Endowed in the 5th century CE under Kumaragupta I; documented by Xuanzang and Yijing (UNESCO WHC #1502).',
    eraTag: 'c. 427–1200 CE',
  },
  {
    term: 'Sangam',
    plainEnglish: 'Ancient Tamil poet-academies in Madurai whose anthologies describe Chera, Chola, and Pandya kingdoms and sea ports.',
    examContext: 'Composed c. 300 BCE–300 CE; records ports like Muziris, Puhar, and Korkai trading with Rome.',
    eraTag: 'c. 300 BCE–300 CE',
  },
  {
    term: 'Gotra',
    plainEnglish: 'A lineage name tracing a family’s descent from an ancient Vedic sage.',
    examContext: 'Dharmashastra texts discussed gotra exogamy, though Satavahana queens often kept their natal gotras.',
    eraTag: 'c. 600 BCE–500 CE',
  },
  {
    term: 'Tirthankara',
    aliases: ['Tirthankaras'],
    plainEnglish: 'One of twenty-four spiritual teachers in Jainism who show the path across the ocean of rebirth.',
    examContext: 'Vardhamana Mahavira (24th Tirthankara, 6th c. BCE) taught ahimsa, truthfulness, and non-possession.',
    eraTag: 'c. 6th Century BCE',
  },

  // Class 7, 8 & 12 — Medieval Society, Travellers, Bhakti-Sufi & Mughals
  {
    term: 'Bhakti',
    plainEnglish: 'Personal, loving devotion to the divine open to everyone regardless of caste, wealth, or gender.',
    examContext: 'Spanned Alvars and Nayanars in Tamilakam, Virashaivas in Karnataka, and Kabir, Mirabai, and Guru Nanak.',
    eraTag: 'c. 6th–17th Century CE',
  },
  {
    term: 'Sufi',
    aliases: ['Sufism', 'Silsila', 'Khanqah'],
    plainEnglish: 'Islamic mystics who gathered in hospices (khanqahs) to teach devotion, music (sama), and service to the poor.',
    examContext: 'Chishti masters like Nizamuddin Auliya and Muinuddin Chishti fostered vernacular poetry and community kitchens.',
    eraTag: 'c. 11th–17th Century CE',
  },
  {
    term: 'Amara-Nayaka',
    aliases: ['Amara-Nayakas', 'Nayaka'],
    plainEnglish: 'Military governors in the Vijayanagara Empire granted revenue districts in return for troops and tank upkeep.',
    examContext: 'Collected agrarian taxes, maintained cavalry and elephants, and patronised temple architecture.',
    eraTag: 'c. 14th–16th Century CE',
  },
  {
    term: 'Mansabdar',
    aliases: ['Mansabdari', 'Zat', 'Sawar'],
    plainEnglish: 'A Mughal imperial rank system measuring an officer’s personal status (zat) and cavalry quota (sawar).',
    examContext: 'Introduced under Akbar to grade civil and military nobles in a single transferable hierarchy.',
    eraTag: '1570s–1707 CE',
  },
  {
    term: 'Ain-i-Akbari',
    plainEnglish: 'The detailed third volume of Abu’l Fazl’s Akbarnama recording Akbar’s administration, crops, and taxes.',
    examContext: 'Compiled in the 1590s; classifies arable land into Polaj, Parauti, Chachar, and Banjar.',
    eraTag: 'c. 1590–1598 CE',
  },
  {
    term: 'Zabt',
    aliases: ['Dahsala'],
    plainEnglish: 'A Mughal land-tax method using measured fields and ten-year crop price averages to fix cash revenue rates.',
    examContext: 'Developed under Raja Todar Mal in 1580 using bamboo measuring rods (jarib) linked with iron rings.',
    eraTag: '1580 CE',
  },
  {
    term: 'Zamindar',
    aliases: ['Zamindars'],
    plainEnglish: 'Landholders who collected taxes from peasants for the state and held hereditary rights over local estates.',
    examContext: 'Under the 1793 Permanent Settlement in Bengal, zamindars faced strict Sunset Law estate auctions if taxes lapsed.',
    eraTag: '16th–19th Century CE',
  },
  {
    term: 'Rihla',
    plainEnglish: 'The Arabic travel book dictated by Moroccan scholar Ibn Battuta describing 14th-century Delhi, ports, and postal relays.',
    examContext: 'Records India’s uluq (horse) and dawa (foot) postal systems and thriving coastal trade under Muhammad bin Tughlaq.',
    eraTag: '1333–1355 CE',
  },

  // Class 8, 10 & 12 — Colonial Economy, 1857 & Constitution
  {
    term: 'Permanent Settlement',
    plainEnglish: 'A 1793 British revenue law in Bengal that locked zamindar tax payments forever and sold defaulting estates.',
    examContext: 'Introduced by Lord Cornwallis; documented in the 1813 Fifth Report to the British Parliament.',
    eraTag: '1793 CE',
  },
  {
    term: 'Ryotwari',
    plainEnglish: 'A colonial tax system in Bombay and Madras where officials assessed and collected revenue directly from peasants (ryots).',
    examContext: 'High revenue demands and cotton-price crashes triggered the 1875 Deccan Riots against moneylender debt bonds.',
    eraTag: '19th Century CE',
  },
  {
    term: 'Damin-i-Koh',
    plainEnglish: 'Foothill lands of the Rajmahal Hills demarcated by the British in 1832 for Santhal agricultural settlement.',
    examContext: 'Rising rents, forest loss, and moneylender abuse sparked the Santhal Hul uprising of 1855–56.',
    eraTag: '1832–1856 CE',
  },
  {
    term: 'Calico Acts',
    aliases: ['Calico', 'Chintz'],
    plainEnglish: 'British laws of 1700 and 1721 banning painted and dyed Indian cotton cloth to shield English wool and silk mills.',
    examContext: 'Spurred European import-substitution mechanisation, later reversing textile flows against Indian pit-loom weavers.',
    eraTag: '1700–1721 CE',
  },
  {
    term: 'Azamgarh Proclamation',
    plainEnglish: 'An August 1857 rebel manifesto promising fair taxes, trade rights, and jobs to unite Hindus and Muslims.',
    examContext: 'Dated 25 August 1857 and preserved via an English translation in the Delhi Gazette (29 September 1857).',
    eraTag: '1857 CE',
  },
  {
    term: 'Constituent Assembly',
    plainEnglish: 'The elected Indian assembly that met from 1946 to 1949 to debate and write the Constitution of India.',
    examContext: 'Held 11 sessions over 165 days under President Dr. Rajendra Prasad and Drafting Committee Chair Dr. B.R. Ambedkar.',
    eraTag: '1946–1950 CE',
  },
  {
    term: 'Objectives Resolution',
    plainEnglish: 'The December 1946 pledge moved by Jawaharlal Nehru declaring India an independent republic guaranteeing justice and equality.',
    examContext: 'Moved on 13 December 1946 and adopted unanimously on 22 January 1947; became the core of the Preamble.',
    eraTag: '1946–1947 CE',
  },

  // Class 10 & 11 — World History (Rome, Mongols, Europe, Indigenous, East Asia)
  {
    term: 'Amphora',
    aliases: ['Amphorae'],
    plainEnglish: 'Tall two-handled clay jars used by Roman merchants to ship wine and olive oil across the Mediterranean and Indian Ocean.',
    examContext: 'Dressel 2–4 amphora sherds excavated at Arikamedu (Puducherry) prove Indo-Roman monsoon trade.',
    eraTag: '1st c. BCE–2nd c. CE',
  },
  {
    term: 'Denarius',
    aliases: ['Aureus', 'Solidus'],
    plainEnglish: 'Standard Roman silver (denarius) and gold (aureus, later solidus) coins used across Europe, North Africa, and West Asia.',
    examContext: 'Hoards of Roman silver denarii and gold aurei found in South India attest to the spice-and-textile trade balance.',
    eraTag: 'c. 1st–5th Century CE',
  },
  {
    term: 'Yasa',
    plainEnglish: 'The legal and military code attributed to Genghis Khan that governed Mongol clans, scouts, and relay stations.',
    examContext: 'Paired with the Yam horse-courier network to connect Karakorum with China, Iran, and Eastern Europe.',
    eraTag: '13th Century CE',
  },
  {
    term: 'Three Orders',
    plainEnglish: 'Medieval European society’s division into clergy who prayed, nobles who fought, and peasants who farmed.',
    examContext: 'Supported feudal manors through tithes, labour service, and fiefs until 14th-century plagues and towns weakened serfdom.',
    eraTag: 'c. 9th–14th Century CE',
  },
  {
    term: 'Humanism',
    aliases: ['Renaissance'],
    plainEnglish: 'A 14th–16th century European movement reviving classical Greek, Roman, and Arab scholarship to study human arts and reason.',
    examContext: 'Grew in Italian city-states like Florence and Venice; spread rapidly through Gutenberg’s Mainz printing press.',
    eraTag: 'c. 1350–1600 CE',
  },
  {
    term: 'Zollverein',
    plainEnglish: 'An 1834 customs union led by Prussia that abolished internal tariffs and standardised currencies across German states.',
    examContext: 'Cut over 30 currencies down to two and built a unified railway market ahead of German political unification.',
    eraTag: '1834 CE',
  },
  {
    term: 'Frankfurt Parliament',
    aliases: ['Paulskirche'],
    plainEnglish: 'An all-German elected assembly that met in St. Paul’s Church in 1848 to draft a liberal national constitution.',
    examContext: 'Offered the imperial crown to Friedrich Wilhelm IV of Prussia in March 1849, who rejected a crown from an elected body.',
    eraTag: '1848–1849 CE',
  },
  {
    term: 'Terra Nullius',
    plainEnglish: 'A colonial legal fiction claiming land "belonged to nobody" in order to deny Indigenous peoples’ prior ownership.',
    examContext: 'Used in Australia until overturned by the High Court’s 1992 Mabo judgment recognising native title.',
    eraTag: '18th–20th Century CE',
  },
  {
    term: 'Meiji Restoration',
    plainEnglish: 'Japan’s 1868 political transformation that ended shogunate rule and rapidly built railways, schools, and modern industry.',
    examContext: 'Guided by Fukoku Kyohei ("Enrich the country, strengthen the army"); opened the Shimbashi–Yokohama railway in 1872.',
    eraTag: '1868–1912 CE',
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
