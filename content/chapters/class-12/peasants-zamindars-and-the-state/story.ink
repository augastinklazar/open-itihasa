VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
1598 CE, at the imperial kitabkhana in Lahore and Agra. Chronicler Abu'l Fazl completes the fifth and final revision of the Ain-i-Akbari—Book III of the Akbarnama—combining imperial court regulations (Manzil-abadi, Sipah-abadi) with province-by-province crop yields, revenue dasturs, and land classifications (Mulk-abadi).

Before publishing the agrarian gazetteer, your archival team checks how peasants actually held land. Did Mughal emperors own every plot directly as French doctor Francois Bernier later claimed?

* [Document khud-kashta (resident) and pahi-kashta (non-resident) peasant cultivators holding customary rights to till and sell produce]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> irrigation_and_crops
* [Claim no peasants held land rights and all harvests stopped unless supervised by imperial soldiers]
  ~ trust = trust - 15
  -> irrigation_and_crops

=== irrigation_and_crops ===
Across two seasonal harvests—kharif (autumn) and rabi (spring)—villages cultivated staples alongside high-value cash crops (jins-i-kamil) like cotton, sugarcane, and indigo, plus newly arrived crops from the Americas such as maize, tomatoes, potatoes, chillies, and tobacco.

Watering fields relied on monsoons, wells, canals like Shah Nahr in Punjab, and the wooden Persian wheel (rahat/saqiya). How do village panchayats and headmen (muqaddam/mandal) keep the village community functioning?

* [Pool common funds via patwari accounts to repair bunds, assist during floods, and negotiate revenue assessments]
  ~ ecology = ecology + 10
  ~ cohesion = cohesion + 15
  -> zamindars_and_women
* [Leave embankment maintenance solely to distant court officials in Agra]
  ~ ecology = ecology - 15
  -> zamindars_and_women

=== zamindars_and_women ===
Rural society included not only village cultivators, caste artisans paid through jajmani/miras shares, and women working shoulder-to-shoulder in spinning, transplanting, and pottery—but also forest dwellers (jangli) supplying elephants, honey, and lac, and hereditary Zamindars commanding armed forts (qilachas) and milkiyat estates.

Meanwhile, Todar Mal's Dahsala system measures Polaj, Parauti, Chachar, and Banjar lands with bamboo jaribs linked by iron rings, assessing jama (demand) and collecting hasil (actual yield) in cash—powered by American and European silver bullion flowing into India for textiles!

* [Balance zamindar cavalry obligations, silver-rupee revenue collection, and peasant mobility to prevent flight into forests]
  ~ treasury = treasury + 10
  ~ trust = trust + 15
  -> ain_critique_close
* [Double cash revenue demands during drought years without checking Polaj vs. Banjar grades]
  ~ treasury = treasury - 10
  ~ cohesion = cohesion - 15
  -> ain_critique_close

=== ain_critique_close ===
Even Abu'l Fazl's monumental Ain-i-Akbari has limits: its arithmetic totals occasionally err, its data is densest near Agra and sparser in Bengal and Orissa, and it gazes downward from court rather than speaking from peasants' own words.

* [Synthesise the Ain-i-Akbari with Gujarati-Marathi village records and Dutch/English factory lists to hear rural voices clearly]
  ~ trust = trust + 10
  ~ ecology = ecology + 5
  -> END
* [Treat Abu'l Fazl's northern provincial tables as complete statistical coverage of every eastern forest hamlet]
  ~ trust = trust - 10
  -> END
