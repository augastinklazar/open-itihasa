VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
Antioch and Ostia, 117 CE. Across Europe, North Africa, and West Asia, stone milestones, papyrus contracts, and millions of terracotta amphorae bind the Mediterranean Sea into a single Roman imperial highway—Mare Nostrum.

In 27 BCE, Octavian took the title Augustus and built the Principate, ruling as "first citizen" (Princeps) alongside the Senate and provincial governors. As an imperial auditor comparing Alexandria's papyri, Vindolanda's wooden tablets, and Rome's amphora docks, every policy balances tax revenues, civic trust, agricultural fertility, and border cohesion.

* [Inspect Augustus's Principate and Roman silver coinage alongside provincial cities] -> principate_cities
* [Examine Mediterranean olive-oil shipping at Ostia and Red Sea monsoon routes to India] -> amphora_economy

=== principate_cities ===
Unlike its Iranian Sasanian rival—where Persian kings ruled openly as autocrats—the early Roman Empire governed an astonishingly diverse population through urban magistrates in Carthage, Alexandria, and Antioch. In 212 CE, Emperor Caracalla's Constitutio Antoniniana extends Roman citizenship to almost all free inhabitants across the provinces.

Yet behind civic monuments stand sharp social hierarchies: senatorial landlords, equestrian financiers, modest free peasants, and enslaved labourers working Sicilian estates and Spanish silver mines.

* [Audit Vindolanda ink tablets and Pliny's natural histories to expose both urban splendour and slave coercion]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    ~ treasury = treasury + 5
    Your archive captures ordinary soldiers' letters, female literacy at frontier forts, and the brutal conditions inside Spanish hydraulic mines.
    -> amphora_economy
* [Preserve only marble triumphal arches celebrating emperors' victories]
    ~ treasury = treasury + 10
    ~ trust = trust - 15
    ~ cohesion = cohesion - 5
    Official inscriptions project unbroken harmony while erasing rural debt, enslaved labour, and the looming third-century currency debasement.
    -> amphora_economy

=== amphora_economy ===
Across Campania, Baetica (southern Spain), and North Africa, estates press vast harvests of wine and olive oil into Dressel 2-4 and spherical terracotta amphorae—whose broken shards pile up into Rome's artificial Mount Testaccio. Meanwhile, Roman ships sail from Berenike on the Red Sea to Muziris and Arikamedu on India's coast for black pepper and textiles.

During the Crisis of the Third Century (235–284 CE), civil wars, Persian invasions, and silver denarius debasement strain frontiers. Emperor Diocletian divides administration and fortifies borders, before Constantine mints the stable gold solidus around 312 CE and founds Constantinople.

* [Adopt Constantine's pure gold solidus and reorganise frontier supply corridors]
    ~ treasury = treasury + 15
    ~ trust = trust + 10
    ~ cohesion = cohesion + 10
    The 4.5-gram gold solidus restores international commercial confidence across the eastern Mediterranean long after Rome's western provinces fragment in the fifth century.
    -> late_antiquity
* [Keep diluting silver denarii to pay rebellious legionaries quickly]
    ~ treasury = treasury - 15
    ~ trust = trust - 15
    ~ cohesion = cohesion - 10
    Merchants reject debased silver coins, prices surge, and military mutinies accelerate frontier collapse.
    -> late_antiquity

=== late_antiquity ===
In Late Antiquity (4th–7th centuries CE), Emperor Justinian codifies Roman civil law and rebuilds Hagia Sophia in Constantinople, even as the western provinces transition into Germanic kingdoms and East-West trade adapts around plague and long wars with Sasanian Iran.

* [Document how Roman law, Christianity, and gold coinage endured in the East across Late Antiquity]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    ~ ecology = ecology + 5
    Your chronicle shows Rome did not simply vanish in 476 CE; eastern Roman (Byzantine) administration, Roman law, and urban life evolved until the seventh century.
    -> reflection_close
* [Treat Rome's history as ending abruptly with zero institutional continuity after 476 CE]
    ~ trust = trust - 10
    ~ cohesion = cohesion - 5
    Overlooking Constantinople, Justinian's legal corpus, and Mediterranean trade strips Late Antiquity of its vibrant cultural transformation.
    -> reflection_close

=== reflection_close ===
From Augustus's 27 BCE Principate and Caracalla's 212 CE citizenship edict to Dressel 2-4 amphorae, Vindolanda wooden letters, and Constantine's gold solidus, Rome governed three continents through cities, law, coerced labour, and maritime trade.

Review your final archive meters: Treasury {treasury}, Trust {trust}, Ecology {ecology}, Cohesion {cohesion}. Record one primary source—papyrus, wooden tablet, or amphora mound—that reveals everyday Roman life outside marble palaces.
-> END
