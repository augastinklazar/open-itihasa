VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
Calcutta and Surat, 1770. Before steam chimneys rose over Manchester or Bombay, rural households across Bengal, Coromandel, and England spun yarn in cottage workshops under merchant advances—what historians call proto-industrialisation.

Yet by the 1760s, two forces collide: British Parliament's 1700 and 1721 Calico Acts restrict dyed Indian cloth, while East India Company gomasthas tighten advances over Bengal weavers just as James Hargreaves's 1764 Spinning Jenny transforms Lancashire spinning.

* [Investigate Lancashire's transition from cottage wheels to James Watt's steam engines] -> britain_factories
* [Inspect a Masulipatnam and Bengal pit-loom workshop facing Company gomasthas] -> indian_weavers

=== britain_factories ===
In 1733, John Kay's flying shuttle speeds up weaving, creating an acute yarn shortage solved by Hargreaves's Spinning Jenny (1764) and Richard Arkwright's water-powered cotton mill. James Watt improves the steam engine in the 1770s–1780s, allowing factories to leave riverside valleys for coal towns.

Even so, hand-labour remains vital in Victorian Britain: seasonal dock work, bespoke tailoring, and delicate metal crafts rely on cheap seasonal workers rather than expensive machines.

* [Document why hand-labour coexisted with steam engines rather than vanishing overnight]
    ~ trust = trust + 10
    ~ cohesion = cohesion + 5
    ~ treasury = treasury + 5
    Your ledger avoids technological myth: in 1840s Britain, steam still powered only part of manufacturing while thousands of artisans worked by hand.
    -> indian_weavers
* [Report that steam machines replaced every human craft instantly by 1780]
    ~ trust = trust - 10
    ~ cohesion = cohesion - 5
    Claiming instant total mechanisation contradicts Victorian employment records showing persistent seasonal hand-labour and worker protests against the Spinning Jenny.
    -> indian_weavers

=== indian_weavers ===
In Bengal after 1765, the East India Company gains Diwani revenue rights and deploys paid gomasthas to supervise weavers, inspect cloth quality, and punish late deliveries—replacing older merchant brokers who had lived inside weaving villages.

By the 1850s, Lancashire machine-made cloth floods Indian ports while raw cotton prices spike during the 1861 American Civil War. Yet weavers adapt: in 1854, Cowasjee Nanabhoy Davar opens Bombay's first cotton mill, and handloom artisans pivot to coarse cloth and intricate bordered sarees with fly shuttles.

* [Support handloom fly-shuttle cooperatives alongside Bombay and Ahmedabad swadeshi mills]
    ~ treasury = treasury + 10
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    By 1900–1940, handloom output actually grows again alongside Indian-owned mills in Bombay, Kanpur, and Jamshedpur, while Wartime 1914–1918 shifts mills to army cloth and jute bags.
    -> advertisements_swadeshi
* [Dismiss handloom weavers as obsolete and back only imported British piece-goods]
    ~ treasury = treasury + 5
    ~ trust = trust - 15
    ~ cohesion = cohesion - 10
    Ignoring Indian handlooms misses how weavers survived well into the twentieth century by crafting borders, saris, and coarse everyday fabric.
    -> advertisements_swadeshi

=== advertisements_swadeshi ===
To sell soap, yarn, and cloth across diverse regions, manufacturers stamp Manchester labels reading "Made in Manchester" alongside bright calendar chromolithographs of deities, monarchs, and national leaders—turning advertisements into visual persuasion.

Indian mills such as Dwarkanath Tagore's early ventures, Davar's 1854 Bombay mill, and Jamsetjee Nusserwanjee Tata's 1912 steelworks employ jobbers to recruit rural workers from Ratnagiri and the United Provinces.

* [Archive both swadeshi mill labels and worker testimonies about jobber recruitment]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    ~ ecology = ecology + 5
    Your collection pairs commercial calendar art with factory labour records, showing how industrialisation reshaped cities, advertising, and village migration together.
    -> reflection_close
* [Collect only glossy company posters without recording factory hours or migrant dormitories]
    ~ treasury = treasury + 5
    ~ trust = trust - 10
    ~ cohesion = cohesion - 5
    Company posters reveal marketing strategy, yet omitting worker records hides long shifts, seasonal layoffs, and jobber commissions.
    -> reflection_close

=== reflection_close ===
Industrialisation never unfolded as a single straight line from cottage wheel to giant factory. Proto-industrial guilds, seasonal hand-labour, Company gomasthas, resilient Indian pit-loom weavers, Bombay spinning mills, and calendar advertisements all shaped the modern industrial world.

Review your final archive meters: Treasury {treasury}, Trust {trust}, Ecology {ecology}, Cohesion {cohesion}. Note one reason Indian handloom weavers survived alongside twentieth-century mills.
-> END
