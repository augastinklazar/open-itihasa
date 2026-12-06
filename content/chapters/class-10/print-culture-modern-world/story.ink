VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
You stand inside a wood-inked print workshop in 1820s Calcutta, surrounded by damp rag-paper sheets, lead type cases in Bengali and Persian, and wooden screw presses. Across ten centuries, print technology travelled from Tang-era woodblocks in East Asia to Rhine-valley metal alloys, before transforming public debate across colonial South Asia.

As an editor-chronicler tracking this shift, each decision balances production costs, popular trust, ecological paper supply, and social cohesion across competing readerships.

* [Trace the 868 CE woodblock scroll at Dunhuang to understand early print economics] -> east_asia_woodblock
* [Step forward to Mainz, 1450s: inspect Gutenberg's oil-ink and metal-type press] -> gutenberg_press

=== east_asia_woodblock ===
At Mogao Cave 17 near Dunhuang, you examine a 16-foot scroll of the Diamond Sutra stamped in 868 CE on mulberry-bark paper. A single hand-carved pearwood block can yield hundreds of crisp impressions, yet every page demands weeks of skilled reverse-cutting before a single sheet dries.

In Song and Ming urban centres, commercial guilds weigh how to expand print runs without exhausting local timber and paper mills.

* [Fund standardised woodblock manuals for civil examinations and calendars]
    ~ treasury = treasury + 10
    ~ trust = trust + 10
    ~ ecology = ecology - 5
    ~ cohesion = cohesion + 5
    Guild workshops standardise pocket almanacs and exam primers, widening urban literacy while demanding steady mulberry and bamboo pulp harvests.
    -> gutenberg_press
* [Restrict woodblocks to temple canons and official court gazettes]
    ~ treasury = treasury - 5
    ~ trust = trust - 5
    ~ ecology = ecology + 10
    ~ cohesion = cohesion - 5
    Monastic and court monopolies preserve fine calligraphy and conserve forest groves, yet merchants and artisans remain locked out of everyday print.
    -> gutenberg_press

=== gutenberg_press ===
In 1450s Mainz, goldsmith Johann Gutenberg adapts olive-and-wine screw presses to strike cast lead-tin-antimony punches onto linen-rag sheets. Unlike whole-page woodblocks, individual movable letters can be reassembled in hours for a new pamphlet, bible, or civic ordinance.

By 1517, broadside printing carries Luther's ninety-five Latin propositions across German towns within weeks, sparking fierce theological and political argument. Authorities debate how to respond to cheap unbound sheets.

* [Establish municipal licensing and Index lists to curb unauthorised broadsides]
    ~ treasury = treasury - 5
    ~ trust = trust - 15
    ~ cohesion = cohesion - 10
    Censors confiscate clandestine folios and inspect river barges, yet underground presses simply shift across town borders and fuel suspicion toward magistrates.
    -> indian_print_explosion
* [Sponsor rival vernacular pamphlets and public disputation broadsheets]
    ~ treasury = treasury + 5
    ~ trust = trust + 10
    ~ cohesion = cohesion + 5
    Competing presses lower prices and force both reformers and orthodox scholars to argue with evidence in plain local prose, permanently widening Europe's reading public.
    -> indian_print_explosion

=== indian_print_explosion ===
By the early nineteenth century, hand presses in Serampore, Calcutta, Bombay, and Poona pour out journals, tracts, and serialized memoirs. In 1821, Rammohun Roy launches the Bengali weekly Sambad Kaumudi to debate social reform, while orthodox critics launch the Samachar Chandrika to counter him.

Meanwhile, in a rural Bengal household, Rashsundari Debi secretly teaches herself to read by matching kitchen-chalk letters to pages of the Chaitanya Bhagavata, eventually publishing Amar Jiban in 1876. In Poona, Jyotiba Phule prints Gulamgiri in 1873 to challenge caste hierarchy in Marathi prose. You must allocate your small regional press's scarce paper and type for the coming quarter.

* [Print low-cost vernacular tracts by Phule and women's autobiographies alongside civic news]
    ~ treasury = treasury - 5
    ~ trust = trust + 15
    ~ ecology = ecology - 5
    ~ cohesion = cohesion + 10
    Affordable octavo booklets reach artisan quarters and women's courtyards, turning reading from a scribal privilege into an everyday civic habit.
    -> vernacular_press_crisis
* [Focus solely on government gazette notices and commercial shipping tables]
    ~ treasury = treasury + 15
    ~ trust = trust - 10
    ~ ecology = ecology + 5
    ~ cohesion = cohesion - 5
    Steady official contracts fill your ledger, yet public debates on reform, caste, and colonial taxation migrate to competing presses.
    -> vernacular_press_crisis

=== vernacular_press_crisis ===
March 1878: Viceroy Lytton's administration enacts the Vernacular Press Act, empowering magistrates to demand security bonds and seize printing equipment from Indian-language newspapers judged seditious—while exempting English-language dailies.

Your press receives a magistrate's warning over an editorial criticising grain-export taxes during famine scarcity. How does your editorial board respond?

* [Switch publication language overnight to English, following Amrita Bazar Patrika's precedent]
    ~ treasury = treasury - 10
    ~ trust = trust + 10
    ~ cohesion = cohesion + 10
    By resetting your columns in English type before dawn, your paper steps outside the Act's vernacular scope and keeps critical reporting alive, though rural readers lose direct access.
    -> reflection_close
* [Publish verified harvest and customs statistics in quiet factual columns to test press boundaries]
    ~ treasury = treasury - 5
    ~ trust = trust + 15
    ~ ecology = ecology + 5
    ~ cohesion = cohesion + 5
    Dry customs figures are harder for censors to prosecute than fiery slogans; careful readers learn to read between tabular lines and corroborate official claims.
    -> reflection_close
* [Accept the bond and print only vetted translations of official circulars]
    ~ treasury = treasury + 10
    ~ trust = trust - 15
    ~ cohesion = cohesion - 10
    Your machines remain unsealed, yet subscribers cancel in droves once they see independent inquiry replaced by state handouts.
    -> reflection_close

=== reflection_close ===
Across woodblock scrolls, movable metal type, and lithographic broadsheets, print never forced a single outcome. It amplified reform and orthodoxy alike, empowered marginalised writers like Rashsundari Debi and Jyotiba Phule, and provoked state censorship whenever cheap sheets travelled faster than official permission.

Before closing your Field Journal, weigh your final meters: Treasury {treasury}, Trust {trust}, Ecology {ecology}, Cohesion {cohesion}. Note how one shift in print access altered both who could speak and who tried to regulate the press.
-> END
