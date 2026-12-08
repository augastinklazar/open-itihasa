VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
You open an oceanic merchant's logbook spanning five centuries of transcontinental exchange. Long before steamships or cables, Maldivian cowrie shells circulated from the Indian Ocean to China and West Africa, while Chinese silk, Indian textiles, and Central Asian spices travelled Silk Road oases toward the Mediterranean.

As an economic archivist tracking global integration, your choices weigh trade volume, human dignity, ecological shock, and social stability across four decisive thresholds.

* [Inspect the 16th-century Columbian Exchange and Potosi silver corridors] -> columbian_silver_1540s
* [Jump ahead to 1846 Britain and the Indian Ocean indentured-labour docks] -> nineteenth_century_flows

=== columbian_silver_1540s ===
After 1492, voyages across the Atlantic link the Americas with Afro-Eurasia for the first time in millennia. Potatoes, maize, tomatoes, chillies, and groundnuts transform Old World diets, while smallpox germs—against which Indigenous Americans lack prior immunity—decimate whole communities ahead of Spanish armies.

From the 1540s, silver mined at Potosi in the Andes flows across the Atlantic and Pacific via Acapulco and Manila, paying for Asian silks and Indian cotton calicos.

* [Document how Asian cotton, Andean silver, and New World crops knit together a single world market]
    ~ treasury = treasury + 10
    ~ trust = trust + 10
    ~ ecology = ecology - 5
    Your ledger shows Europe was not the sole centre of early modern trade; Indian Ocean workshops and Ming silver demand drove global routes.
    -> nineteenth_century_flows
* [Treat 1492 solely as a European maritime triumph without recording biological or coerced-labour costs]
    ~ treasury = treasury + 5
    ~ trust = trust - 15
    ~ cohesion = cohesion - 10
    Erasing Indigenous demographic collapse and enslaved African plantation labour leaves the true economic engine of Atlantic trade unexplained.
    -> nineteenth_century_flows

=== nineteenth_century_flows ===
By 1846, Britain repeals its Corn Laws to import cheap grain from prairies across North America, Russia, and Australia. Refrigerated ships carry beef and mutton across oceans, while colonial powers carve Africa in the 1880s—where the 1890s rinderpest cattle plague destroys 90 percent of East African herds and pushes pastoralists into mine labour.

Meanwhile, between 1834 and 1917, over a million Indian indentured labourers board ships from Calcutta and Madras to sugar plantations in Mauritius, Trinidad, Guyana, and Fiji.

* [Record both colonial contract coercion and the cultural resilience of indentured diaspora communities]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    ~ treasury = treasury + 5
    You preserve recruitment contracts alongside the survival of Hosay processions, Bhojpuri folk songs, and Chutney music across Trinidad and Mauritius.
    -> depression_bretton_woods
* [Copy plantation owners' wage tables uncritically without worker testimonies]
    ~ treasury = treasury + 10
    ~ trust = trust - 15
    ~ cohesion = cohesion - 5
    Official shipping logs hide debt traps, misleading promises, and strict penal penalties that bound workers for five-year terms.
    -> depression_bretton_woods

=== depression_bretton_woods ===
In October 1929, Wall Street crashes, triggering the Great Depression. Between 1928 and 1934, Indian wheat and jute prices plunge by roughly half while colonial land revenue stays rigid—forcing indebted peasants to sell family gold.

In July 1944, delegates from 44 nations meet at Bretton Woods to found the IMF and World Bank, aiming for stable exchange rates and full employment—yet newly decolonised nations soon demand fairer trade rules through the G-77.

* [Contrast industrial recovery in Western economies with rural gold drain and G-77 reform demands]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    ~ treasury = treasury + 5
    Your synthesis explains why global integration brought uneven rewards, prompting developing nations to campaign for a New International Economic Order.
    -> reflection_close
* [Describe Bretton Woods institutions without examining post-colonial debt or agricultural price crashes]
    ~ treasury = treasury + 5
    ~ trust = trust - 10
    ~ cohesion = cohesion - 5
    Without peasant revenue archives from 1930s India or G-77 debates, post-war globalisation looks far smoother than ordinary producers experienced.
    -> reflection_close

=== reflection_close ===
From Silk Road caravans and 16th-century Columbian crops to 19th-century indentured voyages and the 1944 Bretton Woods conference, globalisation was shaped by technology, ecological shocks, unequal power, and cultural survival.

Inspect your final archive meters: Treasury {treasury}, Trust {trust}, Ecology {ecology}, Cohesion {cohesion}. Note one way Subtopics 1–1.3 (pre-modern corridors and 1492 biological exchange) reshaped daily life in India.
-> END
