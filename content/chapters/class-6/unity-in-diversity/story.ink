VAR craft = 60
VAR harmony = 60
VAR heritage = 60
VAR inquiry = 60

-> start

=== start ===
You curate a pan-Indian cultural exhibition inside a national craft museum. Four tables sit ready—grains, handloom textiles, mid-January harvest calendars, and regional epic manuscripts—but visitors wonder how regions so distant share hidden threads.

Which display do you open first at the spice and grain table?

* [Show how black pepper, turmeric, millets, pulses, and rice travel across diverse regional cuisines]
  ~ heritage = heritage + 15
  ~ harmony = harmony + 10
  -> textile_loom
* [Claim every Indian state grows and eats only one identical grain]
  ~ heritage = heritage - 15
  -> textile_loom

=== textile_loom ===
At the textile gallery, a Coromandel weaver demonstrates a ground pit loom beside Banarasi brocade, Assam golden muga silk, Gujarat bandhani, and Pochampally ikat. Even a single unstitched cloth like the sari or dhoti takes dozens of regional weaves and drapes.

How do you explain India's textile tradition to visiting students?

* [Explain that shared cotton and silk spinning knowledge produced dazzling local patterns, dyes, and regional weaves]
  ~ craft = craft + 15
  ~ inquiry = inquiry + 10
  -> harvest_calendar
* [Suggest all handlooms stopped functioning once the first steam ship sailed]
  ~ craft = craft - 15
  -> harvest_calendar

=== harvest_calendar ===
Next, visitors spin a seasonal wheel pointing to mid-January: Makara Sankranti, Pongal in Tamil Nadu, Lohri in Punjab, Magh Bihu in Assam, and Uttarayan in Gujarat. Different foods, songs, and kites celebrate the very same solar harvest turn.

What pattern connects these festivals across mountains, coasts, and plains?

* [A shared astronomical and agrarian calendar expressed through diverse regional languages, sweets, and dances]
  ~ harmony = harmony + 15
  ~ inquiry = inquiry + 15
  -> epic_retellings
* [Assume each festival occurs in a completely unrelated month]
  ~ harmony = harmony - 10
  -> epic_retellings

=== epic_retellings ===
At the final manuscript table lie Kamba's Tamil Ramayanam, Krittivas's Bengali Ramayana, Tulsidas's Awadhi Ramcharitmanas, Jataka story panels at Sanchi, and the Panchatantra animal fables.

What does the survival of hundreds of regional epic versions prove?

* [Common stories united regions precisely because each language and folk community retold them with its own voice]
  ~ heritage = heritage + 15
  ~ harmony = harmony + 15
  -> chronicle_close
* [Argue that translating an epic into Tamil or Bengali destroyed its cultural value]
  ~ harmony = harmony - 15
  -> chronicle_close

=== chronicle_close ===
The museum lights dim on a vibrant exhibition. Visitors leave seeing clearly how diversity is not a wall separating India's regions—it is the colourful weave that holds unity together.

-> END
