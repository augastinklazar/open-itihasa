VAR diplomacy = 60
VAR civic = 60
VAR craft = 60
VAR evidence = 60

-> start

=== start ===
It is 635 CE along the Narmada river frontier. Northern emperor Harshavardhana of Kannauj—whose court poet Banabhatta wrote the Harshacharita and whose guest Xuanzang studied at Nalanda—faces Chalukya King Pulakeshin II of Badami.

How do historians know Pulakeshin II halted Harsha's southward advance?

* [Cross-check Ravikirti's 634 CE Aihole Prashasti at Badami against Xuanzang's Chinese travelogue]
  ~ evidence = evidence + 15
  ~ diplomacy = diplomacy + 10
  -> pallava_coast
* [Rely solely on Harsha's court poetry without checking Deccan inscriptions]
  ~ evidence = evidence - 15
  -> pallava_coast

=== pallava_coast ===
South of Badami along the Coromandel coast, Pallava kings Mahendravarman I and Narasimhavarman I carve monolithic rock shrines and the seaside Shore Temple at Mamallapuram, while trade fleets link Kanchipuram to Southeast Asia.

Meanwhile, further north, why did three great dynasties—Palas, Gurjara-Pratiharas, and Rashtrakutas—clash for over a century?

* [To control Kannauj, the fertile Ganga trade crossroads and symbol of imperial prestige]
  ~ diplomacy = diplomacy + 15
  ~ craft = craft + 10
  -> ellora_vikramashila
* [To close all overland roads between Bengal and Gujarat]
  ~ diplomacy = diplomacy - 10
  -> ellora_vikramashila

=== ellora_vikramashila ===
Even amidst rivalry, art and learning surged: Rashtrakuta King Krishna I carved the monolithic Kailasanatha Temple top-down out of solid basalt at Ellora, while Pala ruler Dharmapala founded Vikramashila University alongside Nalanda.

Then, in 919 CE at Uttaramerur in Tamil Nadu, you watch a Chola village Sabha run local elections using a pot-ticket lottery called Kudavolai.

* [Check candidate qualifications—tax-paying land, age, clean accounts—and draw palm-leaf slips fairly from the pot]
  ~ civic = civic + 15
  ~ evidence = evidence + 15
  -> chronicle_close
* [Let one hereditary noble appoint every tank and garden committee without accounts]
  ~ civic = civic - 15
  -> chronicle_close

=== chronicle_close ===
Your 6th-to-10th-century survey is archived. Between Kannauj, Ellora, Vikramashila, Mamallapuram, and Uttaramerur's local sabhas, early medieval India built enduring civic institutions and monumental stone art.

-> END
