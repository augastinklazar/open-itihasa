VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
Human history stretches far deeper than kings and written annals. For more than ninety-nine per cent of our past, communities relied on chipped stone tools, shared fire, oral memory, and keen knowledge of seasonal plants and migrating herds.

You begin your archaeological expedition in Madhya Pradesh's Vindhya hills at Bhimbetka Shelter III F-23 (discovered by V.S. Wakankar in 1957). Beneath four metres of occupational soil lie Lower Palaeolithic choppers, Middle Palaeolithic scrapers, and Mesolithic chert microliths beneath hematite bison and hunter murals.

* [Log the exact soil depth of each microlith blade and mineral pigment layer before lifting]
    ~ trust = trust + 15
    ~ ecology = ecology + 10
    Recording stratigraphic position preserves relative chronology across ten thousand years of human shelter life.
    -> neolithic_shift
* [Collect only the sharpest flint blades into one mixed basket without noting depth]
    ~ trust = trust - 15
    Mixing soil layers destroys stratigraphic context, leaving future researchers unable to date tool transitions.
    -> neolithic_shift

=== neolithic_shift ===
After the last Ice Age warmed around 10,000 BCE, bands across the Fertile Crescent, Yangtze-Yellow River valleys, and South Asia's Kachi Plain (Mehrgarh, c. 7000 BCE) domesticated wild wheat, barley, rice, sheep, goats, and humped zebu cattle.

At Mehrgarh, mud-brick houses and multi-room granaries appear alongside early sickles set with bitumen-glued stone blades. What challenges does settled village life create compared with mobile foraging?

* [Build shared mud-brick grain storage, diversify crops, and trade turquoise or shell]
    ~ treasury = treasury + 15
    ~ cohesion = cohesion + 15
    ~ ecology = ecology + 5
    Stored barley buffers dry winters while craft specialisation in pottery and beadwork binds neighbouring villages.
    -> urban_writing
* [Depend solely on one unstored wild grass harvest each autumn]
    ~ treasury = treasury - 10
    ~ trust = trust - 10
    Sedentary populations without surplus storage face severe risk whenever seasonal rains shift.
    -> urban_writing

=== urban_writing ===
By 3500–2500 BCE, canal-irrigated river valleys—southern Mesopotamia (Uruk), the Nile, and the Indus-Sarasvati basin—support dense cities of tens of thousands. At Uruk, temple complexes manage wool, copper, and barley rations using bevelled-rim bowls and wedge-shaped proto-cuneiform clay tablets in base-60 numerals.

Meanwhile, Harappan ports like Lothal ship carnelian beads and timber to Dilmun and Mesopotamia ("Meluhha").

* [Adopt durable clay ration tallies and cylinder/stamp seals to verify warehouse accounts]
    ~ treasury = treasury + 20
    ~ trust = trust + 10
    Writing and standardised seals evolved directly out of practical accounting needs—tracking barley, copper, and long-distance cargo.
    -> reflection_end
* [Rely solely on verbal memory across a city of fifty thousand artisans and traders]
    ~ treasury = treasury - 15
    ~ cohesion = cohesion - 10
    Without permanent tallies and weights, disputes over rations and overseas shipments quickly stall urban trade.
    -> reflection_end

=== reflection_end ===
From Bhimbetka's quartzite rock shelters and Mehrgarh's first barley granaries to Uruk's cuneiform tablets and Indus ports, humanity transformed foraging bands into interconnected Bronze Age civilisations.

Historical Synthesis Check:
How did shifting from mobile foraging to Neolithic farming and surplus storage create the conditions for cities, craft specialisation, and early writing?

Final Synthesis Readout — Surplus: {treasury}, Stratigraphic Trust: {trust}, Ecology: {ecology}, Cohesion: {cohesion}

-> END
