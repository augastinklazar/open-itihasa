VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
1797 CE, at the collector's auction yard in Burdwan, Bengal. Four years after Lord Cornwallis enacted the 1793 Permanent Settlement—fixing revenue permanently and seizing defaulting estates at sunset under the Sunset Law—mahals belonging to the Raja of Burdwan go under the hammer.

Yet mysterious bidders step forward and repurchase almost every lot on the Raja's behalf! As an East India Company revenue auditor reading auction ledgers, what has happened?

* [Uncover benami fictitious purchases by the Raja's agents alongside rising jotedar power inside villages]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> fifth_report_1813
* [Assume every auctioned estate passed cleanly into European planters' hands without checking buyer identities]
  ~ trust = trust - 15
  -> fifth_report_1813

=== fifth_report_1813 ===
1813 CE in Westminster, London. Parliament receives the Fifth Report—1,002 pages including over 800 pages of collector reports, statistical tables, and zamindar petitions—scrutinising East India Company monopoly and Bengal administration. Later historians realise the Report exaggerated traditional zamindar collapse to attack Company misrule.

How should a historian read the 1813 Fifth Report rather than quoting its gloom uncritically?

* [Cross-check Parliamentary criticism against district rent rolls showing jotedars withholding taxes and benami zamindars adapting]
  ~ trust = trust + 15
  ~ treasury = treasury + 5
  -> rajmahal_damin
* [Accept every dramatic claim of zamindar ruin in the Fifth Report at face value]
  ~ trust = trust - 10
  -> rajmahal_damin

=== rajmahal_damin ===
Meanwhile in the Rajmahal Hills (1810–1856), Company officials celebrate the "plough" over the "hoe": surveyor Francis Buchanan-Hamilton observes Paharia shifting cultivators distrusting British intrusion, while officials demarcate Damin-i-Koh in 1832 for Santhal settlers clearing forests.

By 1855, soaring colonial land taxes, diku moneylenders' extortion, and zamindar grabs push Santhals under Sidhu and Kanhu Murmu into the Santhal Hul—forcing the Raj to carve out Santhal Pargana with special protective laws.

* [Contrast Paharia hoe-cultivation, colonial forest clearance, and Santhal grievances documented across official and oral records]
  ~ ecology = ecology + 10
  ~ trust = trust + 15
  -> deccan_riots_1875
* [Accept Buchanan-Hamilton's Company-sponsored view that forest hills remained unproductive waste]
  ~ ecology = ecology - 15
  -> deccan_riots_1875

=== deccan_riots_1875 ===
May 1875 in Supa, Poona district (Bombay Deccan): under the Ryotwari system, an 1861–65 American Civil War cotton boom turns into a crushing bust when US cotton returns and colonial taxes rise—leaving ryots trapped by sahukar moneylenders' Limitation Law tricks. Ryots seize and burn debt bonds (bahi khatas), prompting the 1878 Deccan Riots Commission Report.

* [Trace how the 1878 Report protected colonial revenue dogma by blaming moneylenders alone rather than rigid Ryotwari tax demands]
  ~ trust = trust + 10
  ~ cohesion = cohesion + 10
  -> END
* [Blame cotton peasants solely without examining Ryotwari revenue hikes and the 1859 Limitation Law]
  ~ trust = trust - 10
  -> END
