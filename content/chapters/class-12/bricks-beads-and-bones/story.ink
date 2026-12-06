VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
1944 CE, along an excavated trench in Mohenjo-daro's DK-G quarter. You are an archaeological field supervisor reviewing twenty years of excavation notebooks alongside a newly arrived stratigraphic survey team.

Earlier horizontal clearances exposed whole brick lanes at uniform measured depths below the surface—yet grouped objects from different chronological occupation layers together. Your trench crew awaits your method order before cutting Section Trench IV.

* [Follow vertical stratigraphy of soil layers (strata) rather than arbitrary equal-depth benches]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> craft_procurement
* [Clear broad horizontal floors at fixed 30 cm levels to expose street plans faster]
  ~ treasury = treasury + 10
  ~ trust = trust - 15
  -> craft_procurement

=== craft_procurement ===
Your trench log separates Early, Mature, and Late Harappan horizons cleanly. In a Mature Harappan bead-maker's workshop comparable to Chanhudaro, your team catalogs unfinished agate roughouts, micro-drill waste flakes, and discarded shell cores alongside finished carnelian beads.

A visiting museum cataloguer wants to discard the chipped stone flakes and broken shell waste to save crate space, keeping only polished whole jewellery.

* [Preserve every flake, core, and unfinished reject—craft debitage is the primary proof of local manufacturing centres]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> long_distance_exchange
* [Discard workshop waste and catalog only museum-grade finished ornaments]
  ~ treasury = treasury + 5
  ~ trust = trust - 15
  -> long_distance_exchange

=== long_distance_exchange ===
Next, metallurgical assays arrive from copper ingots found near Harappan workshops: trace nickel signatures match ores from Oman (known in Akkadian cuneiform tablets as Magan), while Harappan-style black-slipped storage jars turn up at coastal Omani sites. Meanwhile, lapis lazuli beads trace back to Shortughai in northern Afghanistan, and calibrated cubical chert weights follow a 1, 2, 4, 8, 16, 32 binary sequence before scaling decimally.

To reconstruct the political authority behind this 1,500-kilometre supply chain—where palaces and royal tombs are conspicuously absent—which interpretation do you enter into the site report?

* [Document competing scholarly hypotheses honestly: shared guild/civic coordination vs. regional polities vs. a unified state, grounded in material standardisation]
  ~ trust = trust + 15
  ~ ecology = ecology + 5
  ~ cohesion = cohesion + 10
  -> site_conservation
* [Declare without epigraphic proof that a single emperor ruled every Harappan city from Mohenjo-daro]
  ~ trust = trust - 10
  -> site_conservation

=== site_conservation ===
As the season closes, rising saline groundwater threatens lower baked-brick drain courses, while Dholavira's stone reservoirs and Lothal's tidal dockyard demonstrate how different Harappan sub-regions balanced water stress and maritime logistics.

* [Recommend non-invasive desalination monitoring and archival open-access site plans for global researchers]
  ~ ecology = ecology + 15
  ~ trust = trust + 10
  -> END
* [Backfill trenches hastily without photogrammetric or stratigraphic section drawings]
  ~ ecology = ecology - 5
  ~ trust = trust - 10
  -> END
