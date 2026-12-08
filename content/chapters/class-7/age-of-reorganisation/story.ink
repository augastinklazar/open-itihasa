VAR trade = 60
VAR synthesis = 60
VAR engineering = 60
VAR evidence = 60

-> start

=== start ===
It is 110 BCE on the Malwa plateau near Vidisha. Following the end of the Mauryan Empire around 185 BCE, regional kingdoms—Shungas, Satavahanas, Chedis in Kalinga, and Indo-Greeks in the northwest—now share the subcontinent.

A merchant asks whether the end of one central empire meant trade and stone monument building collapsed.

* [Point to the carved gateways rising at Sanchi and Bharhut funded by ivory-carvers and merchant guilds]
  ~ evidence = evidence + 15
  ~ trade = trade + 10
  -> besnagar_meeting
* [Declare that all roads closed and artisans forgot how to carve stone]
  ~ trade = trade - 15
  -> besnagar_meeting

=== besnagar_meeting ===
Outside Vidisha stands a tall stone pillar erected by Heliodorus, an ambassador sent by the Indo-Greek king Antialcidas of Taxila, praising Vasudeva in Prakrit. Meanwhile, Kushan coins later blended Greek, Iranian, and Indian emblems along Silk Road passes.

What does Heliodorus's pillar prove about cultural exchange in this era?

* [Regional courts and foreign envoys actively exchanged ideas, languages, and religious devotion]
  ~ synthesis = synthesis + 15
  ~ evidence = evidence + 10
  -> junagadh_kaveri
* [Greek and Indian communities refused all diplomatic or artistic contact]
  ~ synthesis = synthesis - 15
  -> junagadh_kaveri

=== junagadh_kaveri ===
Two water-engineering landmarks catch your eye next: in 150 CE, Shaka ruler Rudradaman repaired the ancient Mauryan dam at Sudarshana Lake in Gujarat; far south, Sangam Chola king Karikala built the stone Kallanai weir across the Kaveri.

Why did rulers across Gujarat and Tamil Nadu invest heavily in hydraulic engineering?

* [Controlling river floods and storing irrigation water multiplied rice and cash-crop harvests for coastal trade]
  ~ engineering = engineering + 15
  ~ trade = trade + 10
  -> sangam_ports
* [Because dams were used only to block coastal trading ships]
  ~ engineering = engineering - 10
  -> sangam_ports

=== sangam_ports ===
At Muziris, Puhar, and Arikamedu, Sangam Tamil poets sing of pepper, pearls, and fine muslins traded for Roman gold coins and Mediterranean wine amphorae.

How do you summarize the Age of Reorganisation in your field ledger?

* [Show that political decentralisation sparked vibrant regional states, bilingual synthesis, guild art, and Indian Ocean commerce]
  ~ synthesis = synthesis + 15
  ~ evidence = evidence + 15
  -> chronicle_close
* [Dismiss every century between Mauryan and Gupta rule as an empty dark age]
  ~ synthesis = synthesis - 15
  -> chronicle_close

=== chronicle_close ===
Your ledger is archived. Far from being a "dark age," the centuries between 185 BCE and 300 CE saw Sanchi's gateways, Gandhara and Mathura sculpture, Sangam poetry, and monsoon sea trade flourish together.

-> END
