VAR clarity = 60
VAR perspective = 60
VAR evidence = 60
VAR unity = 60

-> start

=== start ===
You stand inside a historical cartography workshop in 1949, preparing an exhibition on why Article 1 of India's draft Constitution pairs two names together: "India, that is Bharat." Visitors keep asking where both names came from.

Which clue do you place at the entrance to trace the earliest indigenous name?

* [Display early Vedic verses praising Sapta Sindhu alongside Upper Ganga Painted Grey Ware bowls]
  ~ evidence = evidence + 15
  ~ clarity = clarity + 10
  -> jambudvipa_room
* [Claim the name Bharata was invented by European sea captains in 1600 CE]
  ~ evidence = evidence - 15
  -> jambudvipa_room

=== jambudvipa_room ===
In the next gallery, an Ashokan Minor Rock Edict rubbing from Karnataka uses the Prakrit word "Jambudvipa," while a Sanskrit verse from the Vishnu Purana defines the land north of the ocean and south of the snowy mountains as Bharata.

How do you explain these twin geographical visions to visitors?

* [Show that indigenous traditions saw natural borders—the Himalayas and surrounding seas—uniting diverse regions under Jambudvipa and Bharata]
  ~ unity = unity + 15
  ~ perspective = perspective + 15
  -> sindhu_crossing
* [Insist that Jambudvipa referred only to one small village in Gujarat]
  ~ clarity = clarity - 10
  -> sindhu_crossing

=== sindhu_crossing ===
Across the corridor lies the "Travellers' Map." An inscription of Persian Emperor Darius I (c. 518 BCE) writes "Hindush," Greek accounts write "Indoi," and seventh-century Chinese monk Xuanzang standardizes "Yindu."

What single geographical feature sparked all three foreign pronunciations?

* [The great northwestern river Sindhu (Indus), whose initial 's' shifted to 'h' in Old Persian and dropped in Greek]
  ~ clarity = clarity + 15
  ~ evidence = evidence + 15
  -> chronicle_close
* [A small mountain pass in southern Tamil Nadu]
  ~ evidence = evidence - 10
  -> chronicle_close

=== chronicle_close ===
Your exhibition opens to applause. Visitors trace how rivers, mountains, ancient hymns, royal edicts, Persian and Chinese travelogues, and constitutional debate wove "India" and "Bharat" into one shared geographic heritage.

-> END
