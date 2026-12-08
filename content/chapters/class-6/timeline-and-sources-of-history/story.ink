VAR evidence = 60
VAR precision = 60
VAR perspective = 60
VAR care = 60

-> start

=== start ===
You join an Archaeological Survey of India field team at the quartzite shelters of Bhimbetka in Madhya Pradesh. Beneath the overhanging cliff, layered soil holds stone blades while the shelter wall displays red hematite hunters painted millennia ago.

Your team leader asks how you will record the site before excavating a single trench.

* [Survey surface art, map every layer in a grid, and photograph each level before digging]
  ~ precision = precision + 15
  ~ care = care + 15
  -> trench_layers
* [Dig rapidly straight to bedrock to collect the finest arrowheads first]
  ~ precision = precision - 15
  ~ care = care - 15
  -> trench_layers

=== trench_layers ===
Down in Trench B, three distinct soil layers appear. The lowest stratum yields heavy Paleolithic stone choppers; the middle holds sharp Mesolithic microliths; the top layer contains wheel-thrown pottery and iron fragments.

A visitor asks why the sequence of layers matters more than any single blade.

* [Explain stratigraphy: deeper undisturbed strata are older, letting archaeologists sequence cultural change without written dates]
  ~ evidence = evidence + 15
  ~ precision = precision + 10
  -> calendar_desk
* [Claim all three layers belong to the exact same year because they lie under one roof]
  ~ precision = precision - 10
  -> calendar_desk

=== calendar_desk ===
Back at the field camp, a student places an event from 250 BCE after an event from 100 BCE because 250 is a bigger number. Meanwhile, two dates appear as 1837 CE and 260 BCE.

How do you clarify how BCE/CE timelines count across the dividing point?

* [Draw a number line showing BCE years count backward toward 1 CE, while CE years count forward—with no Year 0 between 1 BCE and 1 CE]
  ~ precision = precision + 15
  ~ evidence = evidence + 10
  -> epigraphy_cross_check
* [Tell the student to subtract 100 from 250 and treat both as modern centuries]
  ~ precision = precision - 10
  -> epigraphy_cross_check

=== epigraphy_cross_check ===
In the final archive check, you compare a Bhimbetka pigment painting with an Ashokan Brahmi rock edict at Girnar and an oral folk memory from the Vindhyan hills. Each source illuminates different people.

How should a careful historian combine archaeological, epigraphic, and oral clues?

* [Corroborate stone tools, dated inscriptions, and oral traditions while noting whose voices each source leaves out]
  ~ evidence = evidence + 15
  ~ perspective = perspective + 15
  -> chronicle_close
* [Discard oral and painted sources entirely and accept only royal inscriptions as history]
  ~ perspective = perspective - 15
  -> chronicle_close

=== chronicle_close ===
Your field notebook is archived for future students. By pairing careful stratigraphy, accurate BCE/CE reckoning, mineral pigment study, and epigraphic cross-checks, you preserved both silent prehistoric communities and voices carved in stone.

-> END
