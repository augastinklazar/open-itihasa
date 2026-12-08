VAR inquiry = 60
VAR compassion = 60
VAR dialogue = 60
VAR evidence = 60

-> start

=== start ===
You walk into a riverside debating grove in the middle Ganga plain around the sixth century BCE. Teachers from Vedic schools, Upanishadic seekers, Buddhist monks, Jain ascetics, and village storytellers gather under old banyan trees.

A young student asks how so many distinct philosophical paths grew side by side without erasing one another.

* [Begin with the Rigvedic insight that truth is one though sages express it in many ways]
  ~ dialogue = dialogue + 15
  ~ inquiry = inquiry + 10
  -> upanishad_circle
* [Claim that ancient India allowed only a single uniform belief across all regions]
  ~ dialogue = dialogue - 15
  -> upanishad_circle

=== upanishad_circle ===
Inside a shaded courtyard, scholar Gargi questions a senior sage while father Uddalaka Aruni asks his son Shvetaketu to dissolve salt in water—proving an unseen essence pervades all life.

What shift did Upanishadic thinkers introduce beyond elaborate external rituals?

* [They turned inward toward dialogue, self-knowledge, and ethical reflection on Atman and Brahman]
  ~ inquiry = inquiry + 15
  ~ evidence = evidence + 10
  -> shramana_debate
* [They banned every question from students during lessons]
  ~ inquiry = inquiry - 10
  -> shramana_debate

=== shramana_debate ===
Down the road near Vaishali and Bodh Gaya, Shramana thinkers—Siddhartha Gautama (the Buddha) and Vardhamana Mahavira—teach in everyday Prakrit and Pali so farmers, merchants, and artisans can join the search for liberation.

Which shared ethical principles unite both the Buddha's Middle Path and Mahavira's teachings?

* [Compassion, non-violence (ahimsa), truthfulness, and inner discipline open to every person]
  ~ compassion = compassion + 15
  ~ evidence = evidence + 10
  -> folk_synthesis
* [Expanding animal sacrifices and hoarding royal luxuries]
  ~ compassion = compassion - 15
  -> folk_synthesis

=== folk_synthesis ===
Near the edge of the grove, village elders tend sacred trees and share oral tales linking forest spirits, rivers, and seasonal harvests with monastic shrines like Sanchi.

How should you record India's cultural roots in the chronicle?

* [Record an evolving tapestry where Vedic, Upanishadic, Buddhist, Jain, and tribal-folk traditions cross-fertilized over centuries]
  ~ dialogue = dialogue + 15
  ~ compassion = compassion + 10
  -> chronicle_close
* [Separate village traditions completely from philosophical heritage]
  ~ dialogue = dialogue - 10
  -> chronicle_close

=== chronicle_close ===
Your chronicle closes beneath the banyan shade. From Rigvedic oral precision and Upanishadic questioning to Buddhist compassion, Jain ahimsa, and living folk ecology, India's roots grew through open dialogue.

-> END
