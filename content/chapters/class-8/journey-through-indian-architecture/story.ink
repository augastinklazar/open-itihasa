VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
Indian architecture reads like an open textbook carved in sandstone, basalt, granite, brick, and marble. Every monument reflects local geology, climate engineering, and community patronage.

You begin your architectural survey at Sanchi Stupa No. 1 in Madhya Pradesh (c. 250 BCE – 50 CE). Around the hemispherical anda dome stand four richly carved stone gateways (toranas) bearing donor inscriptions.

* [Record the names of Vidisha ivory-carvers, merchants, and nuns carved on the torana pillars]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    Inscriptions prove Sanchi's gateways were funded by collective guild and lay donations—not solely royal treasuries.
    -> rock_and_granite
* [Attribute the entire gateway sculpture solely to Mauryan kings without checking inscriptions]
    ~ trust = trust - 10
    Skipping donor epigraphy misses how urban guilds (shrenis) financed monumental public art.
    -> rock_and_granite

=== rock_and_granite ===
Moving southward and forward in time, builders adapt to local stone. At Ellora Cave 16 (c. 760 CE) under Rashtrakuta king Krishna I, artisans excavate the monolithic Kailasa temple vertically top-downward from a single basalt cliff. At Thanjavur (c. 1010 CE), Chola engineers raise the 66-metre interlocking granite Brihadisvara vimana without mortar.

Meanwhile, in semi-arid Gujarat (11th century), Queen Udayamati commissions Rani ki Vav at Patan—a seven-storey subterranean stepwell cooling groundwater beneath monsoon heat.

* [Match construction style to local stone and climate—monolithic basalt, mortarless granite, and subterranean stepwells]
    ~ ecology = ecology + 15
    ~ treasury = treasury + 10
    Architectural genius lay in working with local geology and water hydrology rather than forcing one blueprint everywhere.
    -> indo_islamic_synthesis
* [Assume northern sandstone, Deccan basalt, and Tamil granite all required identical carving tools]
    ~ ecology = ecology - 10
    Ignoring stone hardness and monsoon hydrology hides why Nagara, Dravida, Vesara, and stepwell forms diverged.
    -> indo_islamic_synthesis

=== indo_islamic_synthesis ===
From the 13th to 17th centuries, true arches, domes, and Persianate charbagh gardens blend with Indian trabeate pillars, brackets, jali screens, and chhatri kiosks. At Hampi, Vijayanagara's Lotus Mahal pairs multi-lobed cusped arches with stepped Dravida roof tiers. In Agra and Delhi, Humayun's Tomb (1569–70) and the Taj Mahal (1632–48) refine double domes and inlaid pietra dura stonework.

* [Trace how trabeate brackets, lotus motifs, and arcuate domes fused across regional workshops]
    ~ cohesion = cohesion + 15
    ~ trust = trust + 10
    Guild artisans carried regional motifs—lotuses, brackets, and water channels—into shared Indo-Islamic spaces.
    -> reflection_end
* [Treat medieval Indian styles as watertight compartments with zero exchange]
    ~ cohesion = cohesion - 10
    Standing stone monuments from Fatehpur Sikri to Hampi disproves strict stylistic isolation.
    -> reflection_end

=== reflection_end ===
From Sanchi's carved toranas and Thanjavur's 66-metre granite vimana to Patan's subterranean stepwell and Hampi's Lotus Mahal, Indian architecture preserves collective craft skill and cultural dialogue.

Historical Synthesis Check:
How do building materials (sandstone, basalt, granite, marble), climate (monsoon stepwells vs. temple tanks), and guild inscriptions together explain India's architectural diversity?

Final Synthesis Readout — Treasury: {treasury}, Public Trust: {trust}, Ecology: {ecology}, Cohesion: {cohesion}

-> END
