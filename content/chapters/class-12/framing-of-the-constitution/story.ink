VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
13 December 1946, inside Constitution Hall (now Central Hall of Parliament), New Delhi. Four days after the Constituent Assembly's opening sitting on 9 December, Jawaharlal Nehru rises to move the historic Objectives Resolution—adopted unanimously on 22 January 1947.

Around the chamber sit President Dr. Rajendra Prasad, Vallabhbhai Patel, B.R. Ambedkar, Constitutional Advisor B.N. Rau, Chief Draftsman S.N. Mukherjee, Hansa Mehta, Dakshayani Velayudhan, Jaipal Singh Munda, and Communist member Somnath Lahiri. Lahiri warns of lingering British Cabinet Mission shadows. How does the Assembly respond?

* [Affirm sovereign democratic self-determination while welcoming sharp floor debate across 11 sessions and 165 sitting days]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> minority_and_social_justice
* [Silence minority and opposition speakers to rush through a brief unamended text in one week]
  ~ trust = trust - 20
  -> minority_and_social_justice

=== minority_and_social_justice ===
August 1947: Partition scars the subcontinent as B. Pocker Bahadur pleads for separate electorates, while Begum Aizaz Rasul, Sardar Patel, and Govind Ballabh Pant counter that separate electorates foster division—urging undivided citizenship instead.

Meanwhile, N.G. Ranga argues the real minorities are India's oppressed millions; Jaipal Singh Munda speaks for Adivasis ("I am proud to be a Jungli"); and Dakshayani Velayudhan alongside Ambedkar demands abolition of untouchability and moral safeguards over separate castes' silos.

* [Abolish separate electorates and untouchability (Article 17) while securing targeted legislative reservations and fundamental rights]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 15
  -> centre_state_and_language
* [Retain colonial-era separate electorates while omitting fundamental social-justice guarantees]
  ~ cohesion = cohesion - 15
  -> centre_state_and_language

=== centre_state_and_language ===
Next come fierce debates on federalism and national language. K. Santhanam warns an overly strong Centre could starve provinces of funds, whereas Ambedkar and Gopalaswami Ayyangar argue Partition and planning require a strong Union balanced across Union, State, and Concurrent Lists.

On language, R.V. Dhulekar insists aggressively on Hindi, prompting T.A. Ramalingam Chettiar and Durgabai Deshmukh to warn against coercion. How does the Language Committee forge consensus?

* [Designate Hindi in Devanagari script as official (not national) language while continuing English for fifteen years and empowering regional languages]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 15
  -> republic_close
* [Impose one single language immediately across every southern and eastern province without transition]
  ~ cohesion = cohesion - 20
  -> republic_close

=== republic_close ===
26 November 1949: The Assembly adopts the Constitution—calligraphed by Prem Behari Narain Raizada and illuminated by Nandalal Bose's Santiniketan artists—and enforces the Sovereign Democratic Republic on 26 January 1950 after 284 members sign.

* [Preserve the complete Constituent Assembly Debates to show how patient dialogue—not unanimity without dissent—built constitutional democracy]
  ~ trust = trust + 10
  ~ treasury = treasury + 5
  -> END
* [Present the Constitution as drafted in secret without public debate or amendment]
  ~ trust = trust - 10
  -> END
