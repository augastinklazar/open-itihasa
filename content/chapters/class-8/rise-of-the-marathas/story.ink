VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
Monsoon mist blankets the Sahyadri escarpment in 1656 CE. You inspect the stone ramparts rising above the Maval valleys, where hill ridges drop steeply toward the Arabian Sea. Heavy Bijapuri and Mughal cavalry columns struggle on these narrow ghat passes, yet holding Swarajya demands steady grain stores and village loyalty.

Your fort commander awaits instructions on local administration and revenue in newly secured Maval talukas.

* [Survey fields with standard kathi rods and pay garrison wages in regular cash]
    ~ treasury = treasury - 5
    ~ trust = trust + 20
    ~ cohesion = cohesion + 10
    Abolishing arbitrary middleman dues wins over peasant cultivators. Soldiers draw fixed salaries from central accounts rather than plundering nearby hamlets.
    -> konkan_coast
* [Assign hereditary village revenue rights to local commanders in lieu of pay]
    ~ treasury = treasury + 10
    ~ trust = trust - 15
    ~ cohesion = cohesion - 10
    Immediate outlay drops, yet hereditary grantees begin squeezing cultivators and fort commanders grow dangerously independent of Raigad.
    -> konkan_coast

=== konkan_coast ===
By 1664 CE, European trading companies, the Siddis of Janjira, and Bijapur contest the Konkan seaports. Timber from Western Ghat forests feeds shipyards at Kalyan, Bhivandi, and Malvan, while engineers survey the rocky island of Kurte off the coast to build Sindhudurg sea fort.

How should Swarajya secure the Konkan coastline?

* [Construct coastal sea forts and commission shallow-draft galbats and gurabs]
    ~ treasury = treasury - 10
    ~ cohesion = cohesion + 15
    ~ ecology = ecology - 5
    Twin-hulled and shallow-draft vessels outmanoeuvre heavy European square-riggers among coastal reefs. Sindhudurg's lime-and-lead foundations withstand crashing monsoon swells.
    -> raigad_coronation
* [Rely exclusively on mountain forts and leave sea lanes to foreign dastak passes]
    ~ treasury = treasury + 5
    ~ trust = trust - 10
    ~ cohesion = cohesion - 15
    Hill forts stay intact, yet coastal saltpans and rice ships remain exposed to naval blockades whenever inland grain runs thin.
    -> raigad_coronation

=== raigad_coronation ===
June 1674 CE, Raigad Fort. Following the Rajyabhisheka coronation of Chhatrapati Shivaji Maharaj, the state formalizes the Ashta Pradhan council of eight ministers: Peshwa, Amatya, Sachiv, Mantri, Senapati, Sumant, Nyayadhish, and Panditrao.

To protect Swarajya while funding distant campaigns, advisors debate external revenue and diplomatic treaties in the Deccan.

* [Enforce Chauth and Sardeshmukhi strictly outside core Swarajya while shielding local ryots]
    ~ treasury = treasury + 20
    ~ trust = trust + 10
    ~ cohesion = cohesion + 10
    Core Maval and Konkan districts enjoy regulated land surveys, while frontier treaties collect one-fourth Chauth revenue in exchange for security from raids.
    -> confed_expansion
* [Extract heavy emergency grain requisitions inside Swarajya villages too]
    ~ treasury = treasury + 10
    ~ trust = trust - 20
    ~ ecology = ecology - 10
    Granaries fill quickly, yet overworked villagers abandon terraced hillside plots before the next kharif sowing.
    -> confed_expansion

=== confed_expansion ===
In the decades after 1680, Maratha resilience survives a gruelling twenty-seven-year Deccan conflict through mobile command across Sahyadri forts, southern strongholds like Gingee, and Admiral Kanhoji Angre's coastal fleet. By the 1720s-1750s, a wider Maratha Confederacy spreads administration through Pune, Indore, Gwalior, Baroda, and Nagpur.

As an archivist reviewing this 110-year arc, how do you sustain cohesion across distant sardars?

* [Maintain shared postal runners, written Ajnapatra guidelines, and balanced council oversight]
    ~ cohesion = cohesion + 15
    ~ trust = trust + 10
    ~ ecology = ecology + 5
    Clear administrative norms keep hill-fort upkeep, teak forest protection, and naval patrols coordinated even across wide geographic zones.
    -> reflection_end
* [Allow regional sardars unrestricted autonomy without central audit]
    ~ treasury = treasury - 10
    ~ cohesion = cohesion - 15
    Regional captains expand rapidly north of the Narmada, yet competing court factions weaken unified strategic planning.
    -> reflection_end

=== reflection_end ===
The Maratha polity paired rugged Sahyadri terrain with disciplined administration: measured land surveys, naval engineering, and written ministerial accountability.

Historical Synthesis Check:
Why did combining hill forts, coastal sea forts, and regular non-hereditary salaries allow Swarajya to outlast the loss of individual capitals?

Final Swarajya Readout — Treasury: {treasury}, Public Trust: {trust}, Ecology: {ecology}, Cohesion: {cohesion}

-> END
