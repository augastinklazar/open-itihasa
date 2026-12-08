VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
1919 CE, at the Bhandarkar Oriental Research Institute in Pune. Sanskritist V.S. Sukthankar and a team of textual scholars spread out dozens of Mahabharata manuscripts written in Sharada, Bengali, Devanagari, Telugu, and Malayalam scripts. Over 1,259 manuscripts await collation into a Critical Edition.

Two regional manuscripts diverge sharply on a verse about marriage customs and Draupadi's polyandry. How should your editorial desk handle regional variants?

* [Record common core verses in the main text while printing every regional divergence faithfully in the critical footnotes]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> kinship_and_gotra
* [Delete all southern and eastern variants silently to force one tidy story]
  ~ trust = trust - 15
  -> kinship_and_gotra

=== kinship_and_gotra ===
Across c. 600 BCE–600 CE, Sanskrit Dharmasutras and Dharmashastras (such as the Manusmriti) codify patriliny, eight marriage forms, and gotra exogamy—requiring women to adopt their husband's lineage upon marriage.

Yet Nasik cave inscriptions of Satavahana rulers reveal kings named Gotamiputa Satakani and Vasithiputa Pulumavi, and queens who retained their natal father's gotra! How do you interpret normative texts against inscriptions?

* [Cross-check Brahmanical norms against Satavahana inscriptions and non-Brahmanical Pali sources to show lived diversity]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> caste_and_access
* [Assume every kingdom strictly obeyed Manusmriti rules without local exceptions]
  ~ trust = trust - 15
  -> caste_and_access

=== caste_and_access ===
Textual ideals defined four varnas while expanding jatis—occupational groups often organised into shrenis like the silk weavers of Lata who migrated to Mandasor (Dashapura) and funded a Sun temple in the 5th century CE. Meanwhile, normative texts relegated chandalas outside the village, though Chinese pilgrims Faxian and Xuanzang documented lived conditions centuries later.

* [Analyse Mandasor guild inscriptions, Buddhist critiques of birth-based status, and archaeological Hastinapur strata side by side]
  ~ trust = trust + 15
  ~ ecology = ecology + 5
  -> dynamic_epic
* [Treat caste rules as unchanged across all centuries and regions]
  ~ trust = trust - 10
  -> dynamic_epic

=== dynamic_epic ===
By 1966, the BORI Critical Edition spans 19 volumes and over 13,000 pages—demonstrating that the Mahabharata grew from around 10,000 verses to over 100,000 across roughly a millennium (c. 500 BCE–400 CE) in narrative and didactic layers.

* [Present the Mahabharata as a dynamic text whose Hastinapur archaeology (B.B. Lal) and critical footnotes reveal shifting social norms]
  ~ trust = trust + 10
  ~ cohesion = cohesion + 10
  -> END
* [Present every late didactic interpolation as an eyewitness photograph of 1000 BCE]
  ~ trust = trust - 10
  -> END
