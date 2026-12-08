VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
This Field Journal examines colonial economic extraction, agrarian distress, and anti-colonial resistance between 1700 and 1858 through historical records and ethical inquiry rather than combat scoring.

In 1700 and 1721 CE, the British Parliament passes the Calico Acts banning dyed Indian cotton textiles to shield English wool and silk mills. By 1765 CE, after Plassey (1757) and Buxar (1764), the East India Company secures the Diwani—revenue collection rights—over Bengal, Bihar, and Odisha.

As a Bengal district chronicler in 1769–1770, monsoon rains fail while Company collectors demand full cash taxes.

* [Document grain hoarding and petition Fort William for tax remission and public relief]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    Your archival ledger records both monsoon scarcity and rigid tax extraction—evidence later historians use to show how colonial policy deepened the 1770 Bengal famine.
    -> weaver_shift
* [Record only total revenue receipts without noting village grain shortages]
    ~ trust = trust - 15
    ~ treasury = treasury + 5
    Official spreadsheets mask severe rural distress, leaving future policymakers blind to how rigid cash taxes broke agrarian resilience.
    -> weaver_shift

=== weaver_shift ===
By the early 1800s, mechanised Lancashire cotton mills flood Indian ports under unequal colonial tariffs while Company agents enforce one-sided advances (dadan) on Bengali muslin weavers and Madras chintz dyers. Meanwhile, the 1793 Permanent Settlement in Bengal and Ryotwari assessments in Madras and Bombay turn land defaults into forced auctions and peasant debt.

How do Indian artisan communities respond to collapsing European export orders?

* [Record how weavers shift toward regional handloom niches, coarse domestic cloth, and mixed livelihoods]
    ~ cohesion = cohesion + 10
    ~ ecology = ecology + 5
    Field surveys preserve the agency of artisan families who adapted pit looms to local borders and regional markets despite severe income loss.
    -> tribal_uprisings
* [Assume Indian crafts vanished overnight without adaptation or protest]
    ~ cohesion = cohesion - 10
    Reducing complex artisan survival to sudden disappearance overlooks petitions, migrations, and regional craft resilience.
    -> tribal_uprisings

=== tribal_uprisings ===
In 1832 CE, colonial officials demarcate Damin-i-Koh in the Rajmahal Hills for settled farming, yet moneylenders (mahajans), rising rents, and forest restrictions squeeze Santhal families. On 30 June 1855, Sidhu and Kanhu Murmu lead tens of thousands in the Santhal Hul—one of many 19th-century Adivasi and peasant movements alongside Indigo protests and Kol uprisings.

Two years later, in May 1857, sepoys, peasants, taluqdars, and artisans rise across Meerut, Delhi, Kanpur, Lucknow, and Jhansi. On 25 August 1857, the Azamgarh Proclamation outlines grievances across five civic groups.

* [Examine the Azamgarh Proclamation's five sections alongside British Gazette reports for source corroboration]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 15
    Comparing rebel manifestos with colonial translations reveals how land auctions, textile ruin, and racial bars united diverse Indian communities in 1857.
    -> reflection_journal
* [Rely exclusively on single-sided imperial dispatches to summarise 1857]
    ~ trust = trust - 10
    ~ cohesion = cohesion - 10
    Reading only official military reports obscures the economic and civic motives articulated by Indians across towns and villages.
    -> reflection_journal

=== reflection_journal ===
In 1858 CE, the British Crown formally replaces East India Company rule through the Government of India Act, promising non-interference in custom while preserving imperial supremacy and heavy tax burdens.

Field Journal Reflection:
Looking across the 1770 Bengal famine, weaver deindustrialisation, the 1855 Santhal Hul, and the 1857 Azamgarh Proclamation, how did turning land and craft livelihoods into rigid revenue instruments provoke broad social resistance?

Archival Synthesis Recorded — Historical Context: {trust}, Community Voice: {cohesion}

-> END
