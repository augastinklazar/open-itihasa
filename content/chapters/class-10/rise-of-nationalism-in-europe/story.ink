VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
Spring 1848, Frankfurt am Main. Across Europe, dynastic empires face barricades from Paris and Vienna to Milan and Budapest. Behind you, 831 elected deputies file into St. Paul's Church (Paulskirche) to draft a constitution for a unified German nation-state.

Three decades earlier, the 1815 Treaty of Vienna restored conservative monarchies across Europe. As a chronicler following both liberal parliaments and state chanceries, your dispatches weigh constitutional trust, customs revenue, civic cohesion, and imperial stability.

* [Trace the 1789 French Declaration and Napoleonic legal codes that inspired European liberals] -> french_legacy_1815
* [Inspect the 1834 Zollverein customs union that linked German merchant cities first] -> zollverein_1834

=== french_legacy_1815 ===
In August 1789, the French Declaration of the Rights of Man proclaimed that sovereignty resides in the nation of citizens rather than a hereditary monarch. Later, the Napoleonic Code of 1804 abolished feudal privileges and established uniform weights and laws across conquered German and Italian territories—even as French armies levied heavy taxes and conscription.

After 1815, Prince Metternich's Vienna settlement restores absolutist rulers and censors political clubs. In exile, Giuseppe Mazzini founds Young Italy in 1831 to campaign for a democratic republic.

* [Distribute Mazzini's clandestine republican letters among artisan and student societies]
    ~ trust = trust + 10
    ~ cohesion = cohesion + 10
    ~ treasury = treasury - 5
    Secret reading circles spread national solidarity across Piedmont, Lombardy, and German university towns, though Metternich's police tighten border surveillance.
    -> zollverein_1834
* [Publish cautious municipal petitions asking monarchs for gradual legal reform]
    ~ trust = trust + 5
    ~ treasury = treasury + 5
    ~ cohesion = cohesion - 5
    Modest municipal councils survive censorship, yet impatient youth complain that petitions leave the Vienna order intact.
    -> zollverein_1834

=== zollverein_1834 ===
In 1834, Prussia initiates the Zollverein—a customs union dismantling over thirty regional tariff barriers and reducing dozens of currencies across German states. Railway lines soon knit Rhineland workshops to Berlin grain markets, showing merchants that economic unity generates practical prosperity.

When poor harvests and unemployment spark the 1848 revolutions, deputies at Frankfurt's Paulskirche draft fundamental rights and offer a constitutional crown to King Friedrich Wilhelm IV of Prussia in March 1849. Women activists who formed political clubs watch from the church gallery—denied formal suffrage.

* [Advocate accepting the Frankfurt Constitution with broad male and female civic representation]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    ~ treasury = treasury - 5
    Your editorial wins support among urban artisans and women's associations, though conservative Prussian aristocrats condemn parliamentary limits on royal authority.
    -> unification_top_down
* [Urge compromise with conservative monarchs to keep the army behind unification]
    ~ treasury = treasury + 10
    ~ trust = trust - 10
    ~ cohesion = cohesion - 5
    Prussian generals welcome moderation, yet Friedrich Wilhelm IV still refuses an elected crown and dissolves the assembly by military force in 1849.
    -> unification_top_down

=== unification_top_down ===
After 1848 fails, unification shifts from citizen parliaments to state diplomacy and war. In Italy, Count Cavour pairs Piedmont's alliances with Giuseppe Garibaldi's volunteer Red Shirts to proclaim Victor Emmanuel II king of unified Italy in March 1861.

In Germany, Otto von Bismarck relies on Prussian iron, railways, and three wars—against Denmark (1864), Austria (1866), and France (1870–71)—culminating in the proclamation of the German Empire at Versailles in January 1871. By 1914, rival nationalisms in the Balkans interlock with Great Power alliances.

* [Document how state-led unification delivered uniform laws yet fuelled imperial rivalries toward 1914]
    ~ trust = trust + 10
    ~ cohesion = cohesion + 5
    ~ ecology = ecology + 5
    Your chronicle distinguishes civic liberty from militarised nationalism, tracing how Balkan ethnic tensions turned local disputes into continental war.
    -> reflection_close
* [Celebrate territorial borders alone while ignoring minority voices in Alsace and the Balkans]
    ~ treasury = treasury + 10
    ~ trust = trust - 15
    ~ cohesion = cohesion - 10
    Official parades cheer new borders, while unaddressed minority grievances deepen suspicion across Europe's contested frontiers.
    -> reflection_close

=== reflection_close ===
Between 1789 and 1914, European nationalism shifted from liberal citizen charters—like the 1789 French Declaration and the 1849 Frankfurt Paulskirche Constitution—to state-directed unification under Cavour and Bismarck, and finally into explosive Balkan rivalries.

Review your archive meters: Treasury {treasury}, Trust {trust}, Ecology {ecology}, Cohesion {cohesion}. Note one contrast between the 1848 liberal vision at Frankfurt and the 1871 proclamation at Versailles.
-> END
