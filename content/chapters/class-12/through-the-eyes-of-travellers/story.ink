VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
1030 CE in Ghazni. Scholar Al-Biruni—born in Khwarizm in 973 CE and brought eastward after Mahmud's 1017 campaign—spreads Sanskrit manuscripts of Patanjali and the Puranas beside his Arabic notes for Kitab-ul-Hind. He notes three barriers separating outside observers from local scholarship: Sanskrit's vast vocabulary, religious difference, and insular pride.

How should Al-Biruni explain India's varna order to Arabic-speaking readers without exoticising it?

* [Compare India's four varnas with ancient Persia's four social classes while critiquing rigid notions of ritual pollution as contrary to nature]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> ibn_battuta_1333
* [Ignore Sanskrit treatises completely and invent fanciful travellers' tales]
  ~ trust = trust - 15
  -> ibn_battuta_1333

=== ibn_battuta_1333 ===
1333 CE: Moroccan jurist Ibn Battuta reaches Sind and enters Delhi, where Sultan Muhammad bin Tughlaq appoints him Qazi. Later sent on an imperial embassy to China via Malabar, he marvels at unfamiliar coconuts and betel-leaf paan, busy bazaars like Daulatabad's Tarababad, and postal relays where foot runners (dawa) outpace horse couriers (uluq).

In his Rihla, why must historians cross-check Ibn Battuta's awe at urban wealth and palace splendour against other Sultanate sources?

* [Recognise that as a cosmopolitan qazi and court guest, Ibn Battuta noticed urban markets, postal efficiency, and elite slavery more than everyday village peasants]
  ~ trust = trust + 15
  ~ treasury = treasury + 5
  -> bernier_1660s
* [Assume Ibn Battuta toured every rural hamlet in southern India and recorded unbiased tax ledgers]
  ~ trust = trust - 10
  -> bernier_1660s

=== bernier_1660s ===
1660s CE: French physician Francois Bernier serves Prince Dara Shikoh and Mughal noble Daneshmand Khan before publishing Travels in the Mogul Empire in Paris for King Louis XIV's circle. Bernier argues crown ownership of all land ruined Mughal farming and left "no middle state"—a thesis later echoed by Montesquieu and Karl Marx.

Yet inside the very same pages, Bernier praises bustling Agra markets, craft karkhanas, and booming textile exports! How do modern historians evaluate this contradiction?

* [Read Bernier against the grain: expose his French political agenda while contrasting it with Abu'l Fazl's Ain-i-Akbari showing peasant occupancy rights]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> comparative_synthesis
* [Accept Bernier's "crown ownership" claim literally without checking Mughal agrarian records]
  ~ trust = trust - 15
  -> comparative_synthesis

=== comparative_synthesis ===
Across six centuries, Arabic and European accounts—plus local travellers like Shaikh Ali Hazin or Abu Taleb travelling westward—illuminate coconuts, postal networks, karkhanas, and women's labour, yet every observer viewed India through the mirror of home.

* [Triangulate Al-Biruni's Sanskrit philology, Ibn Battuta's urban Rihla, and Bernier's European lens against internal Indian records]
  ~ trust = trust + 10
  ~ ecology = ecology + 5
  -> END
* [Treat foreign travelogues as neutral mirrors free of cultural comparison or political agenda]
  ~ trust = trust - 10
  -> END
