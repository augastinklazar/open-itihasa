VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
January 1915: Mohandas Karamchand Gandhi returns to Bombay after two decades in South Africa, stepping into a nationalist movement largely confined to urban professionals and provincial assemblies. Following Gopal Krishna Gokhale's counsel, he spends a year travelling third-class across British India before testing satyagraha in local agrarian and industrial disputes.

As a nationalist archivist and movement chronicler from 1917 to 1942, your decisions examine how mass non-cooperation, salt-law defiance, and constitutional diplomacy reshaped India's freedom struggle.

* [Begin in 1917–18: Investigate Champaran indigo cultivators, Kheda peasants, and Ahmedabad millworkers] -> champaran_kheda_1917
* [Examine the 1920–22 Non-Cooperation campaign and Khilafat alliance] -> non_cooperation_1920

=== champaran_kheda_1917 ===
Between April 1917 and March 1918, three local struggles anchor Gandhi's politics in peasant and artisan grievances: tinkathia indigo compulsion in Champaran (Bihar), crop-failure revenue remission in Kheda (Gujarat), and plague-bonus wage arbitration in Ahmedabad.

District magistrates order Gandhi to leave Champaran under Section 144. How does the local inquiry committee respond?

* [Submit calmly to court summons while compiling over 8,000 verified peasant depositions]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    Documented oral testimonies force the colonial administration to appoint an official agrarian committee and abolish the tinkathia compulsion, proving disciplined fact-finding wins broad rural confidence.
    -> non_cooperation_1920
* [Issue an immediate call for a nationwide tax strike before verifying village rent ledgers]
    ~ treasury = treasury - 10
    ~ trust = trust - 10
    ~ cohesion = cohesion - 10
    Without local cadre networks or verified evidence, provincial allies fracture and magistrates isolate the protest as reckless disorder.
    -> non_cooperation_1920

=== non_cooperation_1920 ===
By 1920–21, Non-Cooperation merges with the Khilafat movement: students leave government colleges, lawyers such as Motilal Nehru and C.R. Das relinquish courts, and hand-spun khadi challenges imported mill cloth.

In February 1922, following police firing on demonstrators at Chauri Chaura in Gorakhpur district, an angry crowd burns the local police station, killing twenty-two constables. The Working Committee meets in Bardoli to decide the movement's fate.

* [Suspend mass civil disobedience immediately to preserve non-violent discipline and constructive village work]
    ~ treasury = treasury + 5
    ~ trust = trust + 10
    ~ cohesion = cohesion - 5
    Subhas Chandra Bose and Jawaharlal Nehru express dismay at halting at peak momentum, yet constructive khadi, national schools, and anti-untouchability work consolidate grassroots cadres for the next decade.
    -> dandi_march_1930
* [Press forward with nationwide tax refusal despite the breakdown of non-violent restraint]
    ~ trust = trust - 15
    ~ cohesion = cohesion - 15
    Escalating clashes hand the colonial state justification for sweeping armed repression across rural districts while splitting Congress leadership.
    -> dandi_march_1930

=== dandi_march_1930 ===
March 1930: Rejecting Viceroy Irwin's silence on his Eleven Demands, Gandhi selects salt—an essential dietary mineral taxed under a colonial state monopoly—to unite every region, caste, and faith. On 12 March 1930, seventy-eight volunteers leave Sabarmati Ashram on a 240-mile coastal march toward Dandi.

As crowds swell along rural Gujarat roads and foreign correspondents follow every halt, how should regional Congress committees carry the Salt Satyagraha forward?

* [Coordinate parallel coastal salt manufacture, women's picketing of liquor shops, and vernacular dispatch bulletins]
    ~ treasury = treasury - 5
    ~ trust = trust + 15
    ~ ecology = ecology + 10
    ~ cohesion = cohesion + 15
    Kamaladevi Chattopadhyay and Sarojini Naidu bring unprecedented numbers of women into public picketing, while coastal salt pans turn an everyday necessity into peaceful mass defiance.
    -> dharasana_advisory
* [Restrict salt manufacture solely to one symbolic ceremony at Dandi without local outreach]
    ~ trust = trust - 5
    ~ cohesion = cohesion - 10
    Authorities quietly arrest coastal leaders after Dandi, preventing the campaign from reaching Bengal, Tamil Nadu, or the North-West Frontier Province.
    -> dharasana_advisory

=== dharasana_advisory ===
Content Advisory — Primary Testimony on State Repression (May 1930): Following Gandhi's arrest on 5 May 1930, Abbas Tyabji and then Sarojini Naidu lead 2,500 unarmed satyagrahis toward the government salt pans at Dharasana, Gujarat. United Press correspondent Webb Miller witnesses disciplined volunteers advance row by row without raising a hand to shield themselves as police strike with steel-tipped lathis, while colonial Home Department dispatches minimise the casualties as "minor dispersal of unlawful assemblies".

Pause here as a historian rather than a strategist: how should an archive present painful primary testimony alongside official colonial records?

* [Preserve Webb Miller's verbatim eyewitness testimony alongside the Home Department report to expose archival divergence]
    ~ trust = trust + 10
    ~ cohesion = cohesion + 5
    Side-by-side archival framing preserves the dignity of injured volunteers and allows readers to verify how global news dispatches undermined imperial claims of moral rule.
    -> pact_and_quit_india
* [Record only brief statistical arrests in the state ledger without eyewitness context]
    ~ trust = trust - 10
    Omitting eyewitness accounts leaves only official euphemisms in the record, obscuring the physical cost borne by ordinary satyagrahis.
    -> pact_and_quit_india

=== pact_and_quit_india ===
March 1931 to August 1942: The Gandhi–Irwin Pact releases political prisoners not charged with violence and invites Congress to the Second Round Table Conference in London, where debates over separate electorates and dominion status stall. After the failure of the 1942 Cripps Mission amid World War II, the All India Congress Committee meets at Gowalia Tank, Bombay, on 8 August 1942 and adopts the Quit India resolution with Gandhi's call: "Do or Die".

With senior leaders jailed before dawn on 9 August, how does the underground movement sustain momentum through 1942–43?

* [Organise secret Congress Radio broadcasts, parallel local prati sarkars in Satara and Midnapore, and non-violent hartals]
    ~ treasury = treasury - 5
    ~ trust = trust + 10
    ~ cohesion = cohesion + 10
    Usha Mehta's clandestine radio and rural parallel governments demonstrate that by 1942 the demand for immediate independence has outgrown reliance on a single central command.
    -> reflection_close
* [Wait passively inside urban committees for official talks with Viceroy Linlithgow]
    ~ trust = trust - 10
    ~ cohesion = cohesion - 10
    Without decentralised initiative from students, peasants, and women leaders, colonial ordinances silence provincial centres within weeks.
    -> reflection_close

=== reflection_close ===
From Champaran's peasant testimonies in 1917 to Dandi's coastal salt pans in 1930 and Quit India's decentralised resistance in 1942, Indian nationalism transformed from an elite petitioning circle into a multi-class mass movement—documented simultaneously in nationalist broadsheets, personal memoirs, and anxious colonial Fortnightly Reports.

Reflective Historical Synthesis Prompt: Review your Field Journal meters (Treasury {treasury}, Trust {trust}, Ecology {ecology}, Cohesion {cohesion}). Write two sentences reflecting on why historians reading 1930–42 must cross-check colonial Home Department reports against eyewitness dispatches like Webb Miller's at Dharasana without sensationalising human suffering.
-> END
