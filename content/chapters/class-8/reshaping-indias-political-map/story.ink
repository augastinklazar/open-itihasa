VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
Between 1206 and 1707 CE, India's political map shifted repeatedly across the northern plains, the Deccan plateau, and the eastern river valleys. Sultans, emperors, and regional rulers built fort networks, silver coinages, and measured revenue surveys to govern vast, diverse populations.

In the 1330s CE at Delhi, courier riders arrive along the uluq horse-post and dawa foot-post. To fund frontier garrisons without exhausting rural grain stores, how should the Sultanate manage land revenue?

* [Assess fields according to measured crop yields and keep grain reserves in state granaries]
    ~ treasury = treasury + 10
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    Measured grain stocks stabilize urban markets during dry monsoons and protect peasant households from sudden hoarding.
    -> deccan_horizon
* [Demand fixed silver tribute even when monsoon rains fail in the Doab]
    ~ treasury = treasury + 5
    ~ trust = trust - 20
    ~ ecology = ecology - 10
    Peasants abandon overburdened villages along the Ganga-Yamuna Doab, leaving fields fallow and trade roads insecure.
    -> deccan_horizon

=== deccan_horizon ===
South of the Krishna and Tungabhadra rivers, Vijayanagara (founded 1336 CE) and the Bahmani Sultanate reshape the Deccan. Envoys like Abdur Razzaq (1443) and Domingo Paes (1520s) describe Hampi's seven concentric granite fort rings, Hiriya irrigation canals, and crowded bazaar streets.

How should Hampi balance cavalry defence with urban food security?

* [Enclose irrigated farmland and canal headworks inside outer city fortifications]
    ~ treasury = treasury + 15
    ~ ecology = ecology + 10
    ~ trust = trust + 10
    Canal-fed gardens inside the fortified perimeter feed urban craftspeople even when rival armies patrol the frontier.
    -> akbar_survey
* [Spend the entire treasury on imported horses while neglecting Tungabhadra canal repairs]
    ~ treasury = treasury - 15
    ~ ecology = ecology - 15
    ~ trust = trust - 10
    Cavalry parades dazzle visitors, yet silted canals cut rice harvests and drive up urban grain prices.
    -> akbar_survey

=== akbar_survey ===
In 1580 CE, Mughal Emperor Akbar and finance minister Raja Todar Mal introduce the Zabt and Dahsala system. Bamboo measuring rods (jarib) linked with iron rings measure cultivated plots, while Abu'l Fazl's Ain-i-Akbari records four soil classes—Polaj, Parauti, Chachar, and Banjar—and ten-year average crop prices.

Meanwhile, regional polities—Rana Pratap in Mewar's Aravalli hills, Rani Durgavati in Garha-Katanga, and the Ahom kingdom in Assam—defend local autonomy.

* [Keep ten-year price averages fair and allow fallow-recovery rebates on Chachar and Banjar land]
    ~ treasury = treasury + 15
    ~ trust = trust + 15
    ~ ecology = ecology + 10
    Graded tax relief encourages farmers to reclaim fallow plots, widening the cultivated base without exhausting soil fertility.
    -> regional_currents
* [Tax resting Parauti and Chachar fields at full Polaj rates]
    ~ treasury = treasury + 5
    ~ trust = trust - 15
    ~ ecology = ecology - 15
    Over-taxed villagers flee into hill forests, shrinking both cultivated acreage and state revenues within two seasons.
    -> regional_currents

=== regional_currents ===
By the late 17th century, central imperial expansion meets formidable regional resistance: Ahoms along the Brahmaputra, Rajputs in the Aravallis, Sikhs in Punjab, and Marathas in the Sahyadris. Trade credit flows across regions via sarraf bankers and paper hundis.

As an archival chronicler reviewing 500 years of political change (1206–1707 CE), what lesson stands out?

* [Enduring states relied on measured agrarian capacity, resilient logistics, and alliances with regional communities]
    ~ cohesion = cohesion + 15
    ~ trust = trust + 10
    From Delhi's postal relays and Hampi's canals to Todar Mal's Dahsala survey, administration mattered as deeply as battlefield strength.
    -> reflection_end
* [Border maps shifted solely because of individual royal titles without economic foundations]
    ~ cohesion = cohesion - 10
    Ignoring soil surveys, canals, and merchant networks misses why some polities endured while others fractured quickly.
    -> reflection_end

=== reflection_end ===
From the Delhi Sultanate and Vijayanagara to the Mughal Empire and regional kingdoms, reshaping India's political map required linking terrain, taxation, and trade networks.

Historical Synthesis Check:
Why did combining measured land surveys (like Zabt and Dahsala) with local alliances prove more durable than coercive extraction alone?

Final Synthesis Readout — Treasury: {treasury}, Public Trust: {trust}, Ecology: {ecology}, Cohesion: {cohesion}

-> END
