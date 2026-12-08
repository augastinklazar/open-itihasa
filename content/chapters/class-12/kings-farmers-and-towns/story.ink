VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
1837 CE, at the Asiatic Society office in Calcutta. Mint Assay Master James Prinsep spreads dozens of squeeze-impressions from stone pillars and stupa railings across his desk. Every short votive line ends with the same two characters: "danam" (gift).

Across north and central India, royal rock edicts carry the title "Devanampiya Piyadassi". Your epigraphic archive team must verify who issued them before publishing the decipherment.

* [Cross-match "Piyadassi" with Sri Lankan Pali chronicles (Dipavamsa and Mahavamsa) identifying Emperor Ashoka]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> mauryan_archive
* [Treat "Devanampiya" as a purely local title of an unknown Kushana governor without checking Buddhist chronicles]
  ~ trust = trust - 10
  -> mauryan_archive

=== mauryan_archive ===
By 260 BCE, Mauryan authority stretched from Kandahar to Karnataka, coordinated from Pataliputra alongside four provincial hubs: Taxila, Ujjayini, Tosali, and Suvarnagiri. Megasthenes's surviving fragments describe six military subcommittees, while Ashokan edicts appoint Dhamma Mahamattas to spread tolerance.

How does a senior historian evaluate Ashoka's Dhamma inscriptions alongside Kautilya's Arthashastra?

* [Read royal edicts as moral statecraft aimed at cohesion while noting officials' local limits and regional Prakrit-Greek adaptations]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> agrarian_and_guilds
* [Assume every village across the entire subcontinent obeyed identical imperial decrees without regional variation]
  ~ trust = trust - 10
  ~ treasury = treasury + 5
  -> agrarian_and_guilds

=== agrarian_and_guilds ===
By the early centuries CE, inscriptions shift from Mauryan Dhamma edicts to copper-plate land grants (agrahara) and Sanskrit eulogies like Harishena's Prayaga Prashasti on the Allahabad Pillar. Meanwhile, iron-tipped ploughshares in the Ganga valley, tank-repair grants like Rudradaman's at Girnar, and merchant guilds (shrenis) reshape towns and trade.

When Prabhavati Gupta—daughter of Chandragupta II and Vakataka regent—issues a copper-plate grant despite Dharmashastra rules restricting women's land ownership, what should your archive highlight?

* [Record the copper plate as proof that royal status sometimes overrode normative legal texts in practice]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> trade_limits_epigraphy
* [Dismiss the Vakataka copper plate because it contradicts idealised Brahmanical law books]
  ~ trust = trust - 15
  -> trade_limits_epigraphy

=== trade_limits_epigraphy ===
From c. 600 BCE to 600 CE, punch-marked silver karshapanas, Kushana gold dinars, and Roman coin hoards in Coimbatore link Indian guilds to Red Sea shipping. Yet weathered stone chips, faint ink, and unrecorded daily peasant voices limit what inscriptions alone can tell us.

* [Synthesise epigraphy with stratigraphy, coins, and Pali-Tamil anthologies while noting gaps where everyday labour goes unrecorded]
  ~ trust = trust + 10
  ~ ecology = ecology + 10
  -> END
* [Rely exclusively on Sanskrit royal prashastis as literal, unbiased history]
  ~ trust = trust - 10
  -> END
