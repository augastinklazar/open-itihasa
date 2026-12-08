VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
1800 CE, among the granite boulders of Hampi along the Tungabhadra river. Colonel Colin Mackenzie—engineer, cartographer, and later first Surveyor-General of India—spreads his surveying plane table while local Virupaksha and Pampadevi temple priests share memories of a vanished empire founded in 1336 CE by Harihara and Bukka.

Mackenzie must combine oral shrine traditions, copper-plate inscriptions, and granite ruins into Hampi's first modern map. Where does his team start?

* [Survey both stone walls and irrigation canals while recording temple legends, Sanskrit-Telugu literature, and foreign travellers' accounts]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> water_and_forts
* [Record only military fortifications and ignore local priests and irrigation channels]
  ~ trust = trust - 10
  -> water_and_forts

=== water_and_forts ===
Sitting in one of the peninsula's most arid granite zones, Vijayanagara solved water stress through the Kamalapuram tank, Hiriya canal fed by a Tungabhadra dam, and stepped masonry tanks. Persian ambassador Abdur Razzaq (1443 CE) marvelled at seven concentric lines of granite fortification—enclosing not merely palaces, but agricultural fields, gardens, and aqueducts!

Why did Vijayanagara's outer walls enclose whole farmland tracts inside the city perimeter?

* [To protect harvests and water supplies from prolonged sieges without starving the capital's population]
  ~ ecology = ecology + 15
  ~ cohesion = cohesion + 10
  -> krishnadevaraya_and_nayakas
* [Because medieval builders forgot where the urban market ended]
  ~ trust = trust - 15
  -> krishnadevaraya_and_nayakas

=== krishnadevaraya_and_nayakas ===
Under Tuluva ruler Krishnadevaraya (r. 1509–1529 CE), Vijayanagara imported warhorses via Portuguese Goa, honoured the Andhra-bhoja literary tradition in Amuktamalyada, built Nagalapuram, and constructed towering raya gopurams at Virupaksha and Vitthala temples. Meanwhile, military commanders—Amara-Nayakas—governed districts, collecting taxes to fund troops and maintain irrigation tanks.

Yet Amara-Nayakas gradually built independent regional power bases. After Krishnadevaraya's death, Rama Raya's risky diplomacy among Deccan Sultanates ends in the disastrous Battle of Talikota (Rakshasi-Tangadi) on 23 January 1565.

* [Document how Vijayanagara blended royal temple charisma, Indo-Islamic Lotus Mahal architecture, and Amara-Nayaka military federalism]
  ~ trust = trust + 15
  ~ treasury = treasury + 5
  -> archaeological_legacy
* [Attribute Vijayanagara's growth solely to isolation without Deccan or Arabian Sea trade]
  ~ trust = trust - 10
  -> archaeological_legacy

=== archaeological_legacy ===
From 1976 onward, ASI, Karnataka Archaeology, and international mapping teams surveyed Hampi's 25-square-kilometre granite grid, revealing that sacred and royal centres sat side-by-side—and that the Lotus Mahal fused Sultanate cusped arches with Dravida towers.

* [Synthesise Colin Mackenzie's 1800 survey, 1443–1520 travellers, and archaeological zoning to read Vijayanagara's cosmopolitan design]
  ~ trust = trust + 10
  ~ cohesion = cohesion + 10
  -> END
* [Treat 19th-century photographs as proof that nothing changed between 1336 and 1800 CE]
  ~ trust = trust - 10
  -> END
