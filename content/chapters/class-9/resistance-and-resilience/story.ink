VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
Across seven centuries from 1000 to 1700 CE, regional polities across the Indian subcontinent endured ecological shocks, shifting trade currents, and imperial invasions not by strength of stone walls alone, but through water engineering, local councils, and cultural solidarity.

You begin in the 11th-century Kaveri delta, where Chola bronze foundries gleam beside irrigation channels and merchant guild halls at Nagapattinam.

* [Empower village sabha water committees and guild ports across the Bay of Bengal]
    ~ treasury = treasury + 15
    ~ ecology = ecology + 15
    ~ trust = trust + 10
    Village committees clear silt from Kaveri anicuts before the northeast monsoon, while Ainnurruvar merchant fleets link Nagapattinam peacefully with Southeast Asian ports.
    -> kakatiya_tanks
* [Centralize all village tank repairs under royal tax agents alone]
    ~ treasury = treasury + 5
    ~ ecology = ecology - 10
    ~ trust = trust - 10
    Royal levies flow quickly, yet distant clerks delay seasonal desilting until dry-season reservoirs crack.
    -> kakatiya_tanks

=== kakatiya_tanks ===
By 1262 CE on the semi-arid Deccan plateau, Queen Rani Rudrama Devi governs the Kakatiya realm from the concentric mud-and-stone rings of Orugallu (Warangal). Without perennial snow-fed rivers, Telangana depends on capturing sudden monsoon runoff.

Engineers propose linking valley bunds into cascading chain-tanks (like Ramappa and Pakhal) while broadening service tenures.

* [Invest in cascading tank chains and reward multi-caste service nayakas]
    ~ ecology = ecology + 15
    ~ treasury = treasury + 10
    ~ cohesion = cohesion + 10
    Overflow from upper reservoirs fills lower tanks across dry granite ridges, stabilizing harvests and anchoring Rani Rudrama Devi's authority against sceptics.
    -> vijayanagara_hampi
* [Restrict irrigation grants exclusively to inner court lineages]
    ~ trust = trust - 10
    ~ cohesion = cohesion - 15
    ~ ecology = ecology - 5
    Factional resentment brews among regional chiefs, leaving frontier tanks poorly maintained during drought years.
    -> vijayanagara_hampi

=== vijayanagara_hampi ===
Two centuries later on the rocky Tungabhadra basin, the Vijayanagara capital at Hampi weaves seven concentric fortification walls around stone temples, Indo-Islamic pavilions like the Lotus Mahal, the Hiriya Canal, and the Kamalapuram tank. Foreign envoys marvel at bustling diamond and horse markets.

How should Hampi balance urban defence with agrarian resilience?

* [Protect the irrigated agricultural belt inside the outer fort rings]
    ~ treasury = treasury + 15
    ~ ecology = ecology + 10
    ~ trust = trust + 10
    By enclosing farmland and canal headworks inside the first fortification perimeter, the city withstands prolonged blockades without starving its artisans.
    -> ahom_mewar
* [Fortify only the royal palace citadel and leave canal fields exposed]
    ~ treasury = treasury - 5
    ~ trust = trust - 15
    ~ cohesion = cohesion - 10
    The palace core glitters, yet any raid along the Tungabhadra channels disrupts food supplies to the urban bazaars.
    -> ahom_mewar

=== ahom_mewar ===
In the 16th and 17th centuries, regional resilience takes distinct forms in forests, hills, and rivers. In Assam, the Ahom state mobilizes the rotational Paik system to maintain Brahmaputra flood embankments and assemble river fleets; in 1671 CE at Saraighat, Lachit Borphukan uses narrow river bottlenecks and agile war-boats to halt a massive Mughal advance. Simultaneously in Mewar's Aravalli hills, Maharana Pratap partners with Bhil guides at Chavand, sustaining autonomy through mountain terrain and local alliances.

In 1699 CE at Anandpur Sahib, Guru Gobind Singh convenes the Vaisakhi gathering to found the Khalsa—binding ethical discipline, caste-free community langar, and spiritual courage into collective resilience.

* [Pair local ecological and community institutions with ethical accountability]
    ~ cohesion = cohesion + 20
    ~ trust = trust + 15
    ~ ecology = ecology + 5
    From Buranji chronicles and Ahom embankments to Mewar hill shelters and the Khalsa Panj Pyare covenant, social solidarity becomes harder to break than any single citadel.
    -> reflection_end
* [Treat resilience purely as temporary military tactics without civic reform]
    ~ cohesion = cohesion - 10
    ~ trust = trust - 10
    Armies win isolated skirmishes, yet peace-time social divisions resurface once immediate danger passes.
    -> reflection_end

=== reflection_end ===
Between 1000 and 1700 CE, India's regional states survived not through one uniform formula, but through locally rooted adaptations—Kaveri sabhas, Kakatiya tank chains, Hampi's fortified canals, Ahom Paik fleets, Aravalli alliances, and the egalitarian Khalsa.

Historical Synthesis Check:
Compare two distant regions from this chapter—such as Kakatiya Telangana and Ahom Assam. How did contrasting landscapes (semi-arid granite plateau vs. monsoon floodplains) produce different institutions for resilience?

Final Resilience Readout — Treasury: {treasury}, Public Trust: {trust}, Ecology: {ecology}, Cohesion: {cohesion}

-> END
