VAR urban = 60
VAR surplus = 60
VAR governance = 60
VAR trade = 60

-> start

=== start ===
It is 550 BCE in the middle Ganga plain. Over a thousand years after Harappan cities faded in the northwest, new walled cities—Kaushambi, Kashi, Rajagriha, and Vaishali—are rising across northern India. Archaeologists call this the Second Urbanisation.

A village council asks what changed in the soil and smithies to spark towns all over again.

* [Point to forged iron axes clearing dense forest and iron ploughshares turning deep Ganga clay]
  ~ surplus = surplus + 15
  ~ urban = urban + 10
  -> assembly_choice
* [Claim Harappan steatite unicorn seals returned overnight to build every brick wall]
  ~ surplus = surplus - 15
  -> assembly_choice

=== assembly_choice ===
Across the sixteen Mahajanapadas listed in Buddhist texts, two distinct ways of governing emerge. In Kosala and Magadha, hereditary kings levy regular grain taxes and guard river ports. Across the Ganga at Vaishali, the Vajji confederacy meets in an assembly hall as a Gana-Sangha.

How do decisions happen inside a Gana-Sangha like Vaishali?

* [Elected clan elders debate policy and vote collectively rather than obeying one absolute monarch]
  ~ governance = governance + 15
  ~ urban = urban + 10
  -> silver_bazaar
* [One emperor rules without consulting any assembly]
  ~ governance = governance - 10
  -> silver_bazaar

=== silver_bazaar ===
Down at the Kashi river market, merchants unload glossy black NBPW bowls, timber, and copper. Barter slows down caravans travelling along the Uttarapatha and Dakshinapatha trunk roads.

What new invention speeds up long-distance commerce across all sixteen states?

* [Standardized silver punch-marked coins (karshapanas) stamped with geometric symbols]
  ~ trade = trade + 15
  ~ surplus = surplus + 10
  -> southern_links
* [Giant stone boulders hauled on every bullock cart]
  ~ trade = trade - 10
  -> southern_links

=== southern_links ===
Caravans crossing the Vindhyas along the Dakshinapatha bring news of early Chola, Chera, and Pandya chiefdoms thriving around southern river valleys and pearl coasts.

How should you summarize India's Second Urbanisation in the chronicle?

* [Record how iron farming, monetized punch-marked trade, varied monarchies and republics, and north-south roads reshaped the subcontinent]
  ~ urban = urban + 15
  ~ trade = trade + 10
  -> chronicle_close
* [Describe the 6th century BCE as an isolated village age without cities or coins]
  ~ urban = urban - 15
  -> chronicle_close

=== chronicle_close ===
Your chronicle is complete. From Painted Grey Ware villages to fortified NBPW cities, the 16 Mahajanapadas laid the economic and political foundations for India's first empires.

-> END
