VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
It is 2350 BCE on the island of Khadir Bet in the Rann of Kachchh. Seasonal monsoon channels around the walled settlement of Dholavira have swelled overnight, and the town council has summoned you as Chief Civic Surveyor.

Across the Upper Town, Middle Town, and Lower Town, bricklayers await instructions on flood protection, standardized bricks, and outbound carnelian consignments.

* [Inspect the stepped stone reservoirs between the Manhar and Mansar streams]
  ~ ecology = ecology + 15
  ~ trust = trust + 10
  -> reservoir_audit
* [Prioritize paving the Lower Town bazaar before the rains peak]
  ~ treasury = treasury + 10
  ~ ecology = ecology - 15
  -> reservoir_audit

=== reservoir_audit ===
Your team clears silt from the stone sluice channels that divert seasonal runoff from the Manhar stream into sixteen interconnected rock-cut basins. Unlike river-floodplain cities along the Indus, an island settlement survives dry summers only when every drop of monsoon rain is stored behind dressed sandstone walls.

Next, a brick-kiln supervisor brings two batches of bricks for the eastern fortification rampart. One batch follows the strict 1:2:4 thickness-to-width-to-length ratio; the other uses irregular local sizes to finish faster.

* [Reject the irregular batch and enforce the standard 1:2:4 fired-brick ratio]
  ~ cohesion = cohesion + 15
  ~ treasury = treasury - 10
  ~ trust = trust + 10
  -> trade_dispatch
* [Accept irregular sun-dried bricks to save timber fuel and speed up wall repairs]
  ~ treasury = treasury + 10
  ~ trust = trust - 10
  ~ cohesion = cohesion - 5
  -> trade_dispatch

=== trade_dispatch ===
Three weeks later, a river-and-sea convoy reaches the baked-brick tidal dockyard at Lothal near the Gulf of Khambhat. Artisans have polished red carnelian beads, etched shell bangles, and weighed cargo against polished cubical chert stones.

Before loading onto reed-and-plank sea craft bound for Magan (Oman) across the Arabian Sea, the harbour master asks how each clay-sealed bale should be authenticated.

* [Stamp damp clay tags with fired steatite unicorn seals and verify weights on an equal-arm balance]
  ~ trust = trust + 15
  ~ treasury = treasury + 15
  -> urban_transition
* [Skip sealing and rely on verbal tallies so the tide window is not missed]
  ~ treasury = treasury - 10
  ~ trust = trust - 15
  -> urban_transition

=== urban_transition ===
Around 1900 BCE, long-term shifts weaken monsoon reliability across the northwest plains and several Ghaggar-Hakra channels dry or shift course. Large public drains go uncleaned, long-distance seal stamps become scarce, and households adapt in smaller rural clusters across Gujarat and the upper Ganga plains.

How do you document this transformation for the civic archive?

* [Record it as a gradual ecological and urban reorganisation where farming and craft traditions continued in smaller settlements]
  ~ ecology = ecology + 10
  ~ cohesion = cohesion + 10
  -> chronicle_close
* [Report that every city vanished overnight in a single catastrophic battle]
  ~ trust = trust - 10
  -> chronicle_close

=== chronicle_close ===
Your field synthesis is sealed in the civic record. Archaeological layers confirm that Harappan strength rested not on monumental royal palaces, but on shared brick ratios, covered street drains, stone reservoirs, calibrated chert weights, and resilient village-to-town networks.

-> END
