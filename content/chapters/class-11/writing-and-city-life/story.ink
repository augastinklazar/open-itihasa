VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
Dawn breaks over the mudbrick walls of Uruk around 3100 BCE. Between the braided channels of the lower Euphrates, barley barges unload sacks beneath the white limestone steps of the Eanna temple precinct. Bronze tools, lapis lazuli from Badakhshan, and cedar timber from the Levant must be traded for surplus grain and wool—none of which southern Iraq's floodplains naturally hold in stone or metal.

As a senior scribe-steward in Uruk, every ledger entry and irrigation decree shapes temple surplus, civic trust, soil salinity along the Euphrates canals, and urban cohesion.

* [Inspect the wet clay rationing tablets and reed-stylus accounting bench] -> clay_tablet_ledger
* [Survey the Euphrates feeder canals and upstream flood-diversion sluices] -> canal_ecology

=== clay_tablet_ledger ===
A junior scribe smooths palm-sized river clay into a cushion tablet and trims a marsh reed into a triangular bevel. Each press of the wedge-shaped tip leaves crisp cuneiform strokes that harden permanently once sun-baked or kiln-fired.

Before you sits a backlog of 5,000 barley, beer, and sheep rations owed to stonecutters, weavers, and canal diggers. How should the temple archive record complex transactions?

* [Standardise sexagesimal ration tallies and roll a carved lapis cylinder seal over every jar and ledger]
    ~ treasury = treasury + 10
    ~ trust = trust + 15
    ~ cohesion = cohesion + 5
    Continuous cylinder-seal impressions create tamper-evident ownership trails across storerooms and barges, reducing disputes between temple overseers and caravan merchants.
    -> canal_ecology
* [Keep brief pictographic scratch notes only for elite palace gifts]
    ~ treasury = treasury - 10
    ~ trust = trust - 10
    ~ cohesion = cohesion - 5
    Workers and copper importers challenge undocumented deductions, forcing elders to settle grain shortages by oral memory alone.
    -> canal_ecology

=== canal_ecology ===
Summer floodwaters drop silt rapidly inside Uruk's irrigation ditches, while upstream settlements threaten to divert main Euphrates branches during dry months. At the same time, repeated basin flooding without drainage leaves white salt crusts across lower fields.

How will Uruk's civic council manage water and regional diplomacy?

* [Mobilise seasonal corvee gangs to dredge silt and coordinate canal-sharing treaties with Ur and Mari]
    ~ treasury = treasury - 5
    ~ trust = trust + 10
    ~ ecology = ecology + 15
    ~ cohesion = cohesion + 10
    Scheduled silt clearance restores gentle flow and limits salinisation, while mutual water-sharing keeps riverine grain barges moving safely past Mari.
    -> bronze_age_trade
* [Cut a unilateral embankment upstream to flood only Uruk's temple estates]
    ~ treasury = treasury + 10
    ~ trust = trust - 15
    ~ ecology = ecology - 15
    ~ cohesion = cohesion - 15
    Short-term harvests surge, yet salt accumulates in poorly drained basins and angry downstream towns raid river boats carrying copper ore.
    -> bronze_age_trade

=== bronze_age_trade ===
Down at the river quay, a Mesopotamian factor examines two very different imports and crafts: carved stone sculptures such as the Warka Head alongside square steatite seals arriving via Dilmun from Meluhha, the Harappan cities of the Indus valley.

Your ledger compares urban life in Uruk and Ur with planned Harappan towns like Mohenjo-daro. While both Bronze Age networks depended on river alluvium, craft specialisation, and long-distance trade, their urban footprints diverged sharply. Where do you invest next season's trade surplus?

* [Commission long-distance Dilmun voyages for Meluhhan carnelian, timber, and copper while training bilingual scribes]
    ~ treasury = treasury + 15
    ~ trust = trust + 10
    ~ ecology = ecology + 5
    ~ cohesion = cohesion + 5
    Multi-lingual clay lexicons bridge Sumerian, Akkadian, and Gulf merchants, turning Uruk's surplus woollen textiles into bronze tools and monumental art.
    -> reflection_close
* [Halt maritime expeditions and concentrate solely on inner-city monument construction]
    ~ treasury = treasury - 10
    ~ trust = trust - 5
    ~ ecology = ecology - 5
    ~ cohesion = cohesion + 5
    Local workshops run short of tin and copper for sickles and chisels, slowing canal repair and textile exports.
    -> reflection_close

=== reflection_close ===
In southern Mesopotamia, writing did not begin as poetry; it began as practical clay bookkeeping for grain, livestock, labour, and river trade. Yet within centuries, the same wedge-shaped script preserved bilingual dictionaries, royal hymns, legal codes, and astronomical logs, while narrow winding lanes in Ur contrasted strikingly with the baked-brick grid streets and covered drains of Harappan cities.

Review your final archive meters: Treasury {treasury}, Trust {trust}, Ecology {ecology}, Cohesion {cohesion}. Record one physical feature that distinguishes Mesopotamian cuneiform clay records from Harappan steatite seal culture.
-> END
