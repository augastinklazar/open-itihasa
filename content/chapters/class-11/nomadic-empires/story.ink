VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
Onon River steppe, 1206 CE. Frost lifts off the grass as tribal elders gather for a great assembly—the quriltai. Born as Temujin around 1162 into fragmented clans after his father Yesugei's murder, he forged alliances and defeated rivals across the steppes to be acclaimed Genghis Khan, "Universal Ruler."

As a chronicle scribe weighing conflicting accounts—the Mongol-written Secret History of the Mongols alongside Persian histories by Juvaini and Rashid al-Din—your choices balance caravan commerce, relay trust, steppe pasture ecology, and multi-ethnic cohesion.

* [Reorganise steppe warriors into decimal regiments replacing old tribal loyalties] -> decimal_army
* [Inspect the emerging Yam postal relay stations and silver paiza merchant passes] -> yam_paiza

=== decimal_army ===
Traditional steppe armies split along blood clans, inviting vendettas. Genghis Khan breaks rival tribes into decimal units of ten, hundred, thousand, and ten-thousand (tuman), forbidding men to desert their assigned squadrons and placing loyal companions (anda and nokor) in command.

He also studies Chinese siege engineers and Central Asian artisans before striking Jin China, Khwarazm, and Khorasan.

* [Preserve skilled urban artisans, engineers, and scribes during campaigns while reorganising units]
    ~ treasury = treasury + 10
    ~ cohesion = cohesion + 10
    ~ trust = trust + 5
    Siege technicians and bilingual clerks later staff imperial offices in Karakorum and Iran, turning military mobility into durable governance.
    -> yam_paiza
* [Leave nomadic units organised solely by rival clan bloodlines]
    ~ cohesion = cohesion - 15
    ~ trust = trust - 10
    Old tribal feuds resurface during winter pastures, weakening coordination across long frontier campaigns.
    -> yam_paiza

=== yam_paiza ===
To link the Pacific coast to the Black Sea, Mongol khans construct the Yam—a high-speed postal relay system spaced every twenty-five miles with fresh horses, provisions, and stables funded by a small herd-tax (qubcur). Envoys and merchants carry metal tablets called paiza (gerege) stamped with the Khan's seal for safe passage.

Yet devastation of irrigated Persian qanats in the 1220s creates tension between steppe pastoralists who favour grazing pastures and settled administrators like Qubilai Khan and Ghazan Khan who value peasant taxes.

* [Protect peasant irrigation canals and issue silver paiza passes to Silk Road merchants]
    ~ treasury = treasury + 15
    ~ trust = trust + 15
    ~ ecology = ecology + 10
    Under the Pax Mongolica, Silk Road caravans, Marco Polo, and Ilkhanid physicians exchange paper, gunpowder, astronomy, and textiles across Eurasia.
    -> source_perspectives
* [Convert all irrigated river valleys into seasonal horse pastures and tax caravans harshly]
    ~ treasury = treasury - 15
    ~ ecology = ecology - 15
    ~ cohesion = cohesion - 10
    Tax revenues collapse as abandoned qanats dry up and merchants avoid Mongol roads—precisely the crisis Ilkhanid vizier Rashid al-Din later warned against.
    -> source_perspectives

=== source_perspectives ===
No single chronicle captures the Mongol century alone. City-dwelling chroniclers like Ibn al-Athir mourned urban destruction; Persian administrator Juvaini praised Mongol discipline even while grieving Khorasan's ruins; and Ilkhanid statesman Rashid al-Din recorded Ghazan Khan's agricultural reforms alongside the oral Secret History of the Mongols.

* [Corroborate Mongol oral epics, Persian state histories, and European travel accounts together]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    Your synthesis contrasts devastating early conquests with the later commercial, legal (yasa), and cross-cultural Pax Mongolica.
    -> reflection_close
* [Rely on a single hostile chronicler without checking archival paiza passes or Persian tax reforms]
    ~ trust = trust - 15
    ~ cohesion = cohesion - 5
    One-sided reports obscure how a pastoral confederation evolved into multi-lingual Eurasian courts in China, Persia, and Russia.
    -> reflection_close

=== reflection_close ===
Genghis Khan's 1206 confederation reshaped Eurasia not simply through cavalry speed, but through decimal military integration, the Yam relay network, paiza safe-conducts, and evolving legal norms (yasa) across settled empires.

Review your final archive meters: Treasury {treasury}, Trust {trust}, Ecology {ecology}, Cohesion {cohesion}. Note how reading Mongol and Persian sources together changes our view of steppe empires.
-> END
