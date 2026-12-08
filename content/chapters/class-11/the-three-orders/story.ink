VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
Burgundy, France, 1080 CE. Across rolling oak woods and river valleys, medieval European jurists and bishops describe society as three divinely ordered pillars: Clergy (those who pray), Nobility (those who fight), and Peasantry (those who work).

Guided by historian Marc Bloch's insight that geography, ploughs, and village custom matter as much as royal crowns, your chronicle tracks a manorial estate through warm medieval growth, growing towns, and the fourteenth-century crisis.

* [Inspect the Abbey of Cluny and manorial lord-vassal obligations] -> clergy_nobility
* [Walk the village fields to check iron ploughs, three-field rotation, and peasant dues] -> peasantry_technology

=== clergy_nobility ===
Founded in 910 CE, the Benedictine Abbey of Cluny sparks monastic discipline while accumulating tithe revenues—one-tenth of peasant harvests—and building grand stone churches. Meanwhile, knights hold fiefs from lords in exchange for military service and castle upkeep, binding lord and vassal through formal homage.

Yet bishops and barons pay few direct royal taxes, leaving the king's taille levy falling heavily upon villagers.

* [Record abbey charters alongside peasant tithe and taille receipts for balanced evidence]
    ~ trust = trust + 10
    ~ cohesion = cohesion + 10
    ~ treasury = treasury + 5
    By comparing abbey donations with village tax rolls, you see how the first two orders sustained cathedrals and castles through rural labour.
    -> peasantry_technology
* [Copy only noble chivalric romances and abbey chronicles]
    ~ treasury = treasury + 5
    ~ trust = trust - 15
    ~ cohesion = cohesion - 5
    Chivalric poems celebrate tournaments while erasing the unfree serfs whose weekly labour tilled the lord's demesne.
    -> peasantry_technology

=== peasantry_technology ===
Between 1000 and 1300 CE, warmer temperatures thaw heavy soils across northern Europe. Villages adopt heavy iron-tipped ploughs, shoulder harnesses that let horses pull cleanly without choking, watermills, and three-field crop rotation—lifting grain yields and population.

As harvests rise, surplus goods revive cathedral towns and merchant guilds. Many towns claim civic charters, giving birth to a "fourth order" of burghers and craftspeople outside old feudal bonds ("town air makes free").

* [Encourage three-field rotation, watermills, and town guild charters]
    ~ treasury = treasury + 15
    ~ ecology = ecology + 10
    ~ cohesion = cohesion + 10
    Leaving one-third of fields fallow each year preserves soil fertility while growing towns mint silver coins and replace labour dues with cash rents.
    -> crisis_1347
* [Block guild charters and force serfs back to two-field wooden ploughs]
    ~ treasury = treasury - 10
    ~ ecology = ecology - 10
    ~ cohesion = cohesion - 15
    Soil yields stagnate and escaping peasants flee toward neighbouring chartered cities anyway.
    -> crisis_1347

=== crisis_1347 ===
After 1300, the tide reverses brutally. Cold rains of the Little Ice Age spoil harvests (1315–1317), silver mines run short, and in 1347–1350 ship rats along Mediterranean trade routes bring the Black Death, wiping out roughly one-fifth to one-third of Europe's population.

Surviving peasants demand higher cash wages and resist lords trying to reimpose old unpaid serfdom, sparking revolts like the 1358 Jacquerie and 1381 English Peasants' Revolt, while monarchs like France's Philip IV convene the 1302 Estates General to centralise power.

* [Document how labour shortages empowered surviving villagers while strengthening centralised monarchies]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    ~ treasury = treasury + 5
    Your chronicle explains why feudal serfdom eroded in Western Europe even as kings built salaried armies and permanent tax systems.
    -> reflection_close
* [Portray 14th-century peasant demands as senseless disorder without noting plague demographics]
    ~ trust = trust - 15
    ~ cohesion = cohesion - 10
    Ignoring the post-1347 labour shortage obscures why lords could no longer force cash-paid villagers back into old manorial bondage.
    -> reflection_close

=== reflection_close ===
The "Three Orders" was never a frozen pyramid. Heavy iron ploughs, three-field crop rotation, growing merchant towns, the 1347 Black Death, peasant revolts, and rising royal monarchies transformed medieval Europe from local manors into early modern states.

Review your final archive meters: Treasury {treasury}, Trust {trust}, Ecology {ecology}, Cohesion {cohesion}. Note one technological or demographic shift that loosened feudal bonds between 1000 and 1400 CE.
-> END
