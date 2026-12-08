VAR hospitality = 60
VAR trade = 60
VAR synthesis = 60
VAR evidence = 60

-> start

=== start ===
It is 849 CE at the busy spice harbour of Quilon (Kollam) on the Malabar coast. Arab dhows, Chinese junks, and local pepper barges ride the tide. Chera ruler Sthanu Ravi Varman and local chief Ayyanadikal prepare copper-plate charters—the Tharisapalli Plates—for Syrian Christian merchant leader Mar Sapir Iso.

Who signs as witnesses at the end of this Christian church and guild grant?

* [Merchants signing together in Kufic Arabic, Middle Persian Pahlavi, and Hebrew/Judeo-Persian scripts alongside local Malayalam/Vatteluttu]
  ~ evidence = evidence + 15
  ~ hospitality = hospitality + 15
  -> cochin_plates
* [Only armed soldiers from northern inland mountains]
  ~ evidence = evidence - 15
  -> cochin_plates

=== cochin_plates ===
About a century and a half later, around 1000 CE, Chera king Bhaskara Ravi Varman issues the Cochin Jewish Copper Plates to merchant leader Joseph Rabban—granting leadership of the Anjuvannam guild and seventy-two civic privileges.

What does issuing permanent copper-plate charters to minority trading guilds demonstrate?

* [Indian coastal states formally protected diverse faiths and integrated foreign merchants into civic and commercial life]
  ~ trade = trade + 15
  ~ hospitality = hospitality + 15
  -> sanjan_coast
* [Local rulers banned minority guilds from owning warehouses or ships]
  ~ trade = trade - 15
  -> sanjan_coast

=== sanjan_coast ===
Sailing northward to Sanjan on the Gujarat coast, the Persian chronicle Qissa-i Sanjan remembers Zoroastrian refugees—the Parsis—seeking shelter after the fall of Sasanian Iran. Local ruler Jadi Rana welcomed them, and they enriched Gujarati speech, craft, and trade like sugar dissolving smoothly into milk.

Meanwhile, across ports from Malabar to Konkan and Gujarat, Arab traders, Sufi hospices, Siddi sailors, and later Tibetan scholars became part of India's fabric. What sustained this long hospitality?

* [Shared Indian Ocean trade, legal protections via copper charters, and mutual respect for local customs and languages]
  ~ synthesis = synthesis + 15
  ~ evidence = evidence + 15
  -> chronicle_close
* [Strict closure of every harbour to overseas ships]
  ~ synthesis = synthesis - 10
  -> chronicle_close

=== chronicle_close ===
Your coastal archive is sealed. From the multilingual Tharisapalli and Cochin copper plates to Sanjan's Parsi asylum and vernacular Bhakti-Sufi manuscripts, India became home to many through everyday coexistence.

-> END
