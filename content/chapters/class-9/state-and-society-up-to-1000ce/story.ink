VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
Across sixteen centuries from 600 BCE to 1000 CE, Indian society transformed from clan territories (janapadas) into subcontinental empires, maritime merchant kingdoms, monastic universities, and self-governing village assemblies.

You begin in c. 260 BCE along the Mauryan royal highway linking Pataliputra to Girnar and Dhauli. Emperor Ashoka's scribes carve Prakrit proclamations in Brahmi and Kharoshthi onto granite boulders—addressing subjects as "Devanampiya Piyadasi" after the Kalinga campaign.

* [Publish edicts in everyday spoken Prakrit and appoint Dhamma Mahamattas across border provinces]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 15
    Public stone proclamations in local languages turn royal morality into shared civic communication along caravan corridors.
    -> sangam_networks
* [Seal imperial rules exclusively inside closed palace archives]
    ~ trust = trust - 15
    ~ cohesion = cohesion - 10
    Without public inscriptions, distant frontier provinces lose visible reminders of imperial restraint and welfare.
    -> sangam_networks

=== sangam_networks ===
Between 200 BCE and 300 CE, political power decentralises across Kushan northern trade cities, Satavahana Deccan guilds, and Tamilakam's Chera, Chola, and Pandya chiefdoms celebrated in Sangam poetry. At western Muziris and eastern Arikamedu, merchants load black pepper, ivory, and textiles onto monsoon ships in exchange for Roman gold aurei and Dressel 2-4 wine amphorae.

* [Support guild charters (shrenis) and port customs across inland highways and monsoon seas]
    ~ treasury = treasury + 20
    ~ trust = trust + 10
    Guild inscriptions at Karle, Nasik, and Puhar prove artisans and merchants invested directly in water tanks, monasteries, and ports.
    -> gupta_nalanda
* [Tax guild caravans unpredictably at every provincial river crossing]
    ~ treasury = treasury - 10
    ~ cohesion = cohesion - 10
    Arbitrary transit tolls push coastal shippers and caravans toward rival ports.
    -> gupta_nalanda

=== gupta_nalanda ===
From c. 320 to 650 CE, the Gupta Empire mints high-purity gold dinars, Harishena carves the Sanskrit Prayaga Prashasti on the Allahabad Pillar, and Kumaragupta I endows Nalanda Mahavihara in Bihar. Centuries later, Chinese scholars Xuanzang (637–642 CE) and Yijing (673 CE) document thousands of monks and scholars debating logic, astronomy, and medicine across Nalanda's eleven brick monastery quadrangles.

Meanwhile, tax-free agrahara copper-plate grants expand agriculture and transform local lords into regional samantas—culminating in early Chola village sabhas (Uttaramerur, 919–921 CE).

* [Pair scholarship endowments like Nalanda with audited village sabha water committees]
    ~ trust = trust + 15
    ~ ecology = ecology + 10
    ~ cohesion = cohesion + 10
    Balancing intellectual centres with local village water audits sustains society even as imperial borders shift.
    -> reflection_end
* [Let hereditary samantas seize village tank commons without accountability]
    ~ trust = trust - 15
    ~ ecology = ecology - 10
    Unchecked feudal claims fracture rural irrigation maintenance and central legitimacy.
    -> reflection_end

=== reflection_end ===
From Mauryan Prakrit boulders and Indo-Roman ports to Gupta gold dinars, Nalanda's lecture halls, and Uttaramerur's village lotteries, state and society up to 1000 CE balanced centralised reach with vibrant local institutions.

Historical Synthesis Check:
How did epigraphic records—from Ashokan rock edicts and Satavahana guild donations to Harishena's Prayaga Prashasti and Uttaramerur temple walls—change across these 1,600 years?

Final Synthesis Readout — Treasury: {treasury}, Public Trust: {trust}, Ecology: {ecology}, Cohesion: {cohesion}

-> END
