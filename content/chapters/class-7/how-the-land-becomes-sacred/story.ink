VAR ecology = 60
VAR unity = 60
VAR respect = 60
VAR evidence = 60

-> start

=== start ===
You join a heritage mapping survey tracing why millions of travellers walked across mountain passes, river confluences, and coastal shrines long before modern highways or trains existed.

Looking at the ancient Nadistuti Sukta hymn praising Ganga, Yamuna, Sarasvati, and Sindhu, a companion asks why rivers stood at the heart of sacred geography.

* [Explain that rivers sustained harvests, trade ferries, and purification rituals—connecting upland mountains directly to coastal plains]
  ~ ecology = ecology + 15
  ~ evidence = evidence + 10
  -> tirtha_crossings
* [Claim rivers were revered only in one single town without pilgrimage travel]
  ~ unity = unity - 10
  -> tirtha_crossings

=== tirtha_crossings ===
At Sanchi, Bodh Gaya, Shatrunjaya, and coastal Rameswaram, pilgrims of Buddhist, Jain, Hindu, and later Sikh traditions travel across linguistic borders—carrying home stories, recipes, and architectural ideas.

How did long-distance pilgrimage (tirtha yatra) reshape people's mental map of India?

* [Walking from Badrinath to Rameswaram or Bodh Gaya to Sanchi turned distant landscapes into one shared cultural home]
  ~ unity = unity + 15
  ~ respect = respect + 10
  -> sacred_groves
* [Pilgrimages locked communities permanently inside their birth villages]
  ~ unity = unity - 15
  -> sacred_groves

=== sacred_groves ===
In the Western Ghats of Maharashtra and coastal Kerala, village elders protect untouched patches of ancient forest—called Devrai and Kavu—alongside Rajasthan's Oran grasslands and Jharkhand's Sarna groves. Nobody cuts timber or hunts inside them.

What dual role do these sacred groves serve even today?

* [Community reverence protects old-growth biodiversity, medicinal herbs, and perennial water springs through voluntary stewardship]
  ~ ecology = ecology + 15
  ~ respect = respect + 15
  -> chronicle_close
* [Sacred groves exist only as empty paved plazas without trees]
  ~ ecology = ecology - 15
  -> chronicle_close

=== chronicle_close ===
Your mapping journal closes. Across rivers, hills, monastic shrines, and living village forests, treating the land as sacred bound diverse communities together while safeguarding fragile ecosystems.

-> END
