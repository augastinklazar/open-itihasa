VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
Spring 1919. As a young chronicler compiling district bulletins across northern and western India, you have watched three targeted Satyagrahas—among Champaran indigo cultivators (1917), Kheda peasants hit by crop failure (1918), and Ahmedabad textile workers (1918)—prove that peaceful non-cooperation can compel official concessions.

Now the Imperial Legislative Council has passed the Rowlatt Act despite unanimous opposition from elected Indian members, permitting detention without trial for up to two years.

* [Distribute bilingual handbills calling for a peaceful one-day hartal (work stoppage) and fast]
  ~ cohesion = cohesion + 10
  ~ trust = trust + 10
  -> amritsar_1919
* [Petition district magistrates individually while advising townspeople to wait for London's reply]
  ~ trust = trust - 5
  -> amritsar_1919

=== amritsar_1919 ===
On 13 April 1919, Baisakhi pilgrims and unarmed townspeople gather inside Jallianwala Bagh, an enclosed garden in Amritsar with narrow exits, unaware that martial law prohibitions have not been widely posted across villages. Troops under Brigadier-General Dyer seal the main passage and open fire without warning, killing hundreds and wounding over a thousand civilians.

In the stunned silence that follows, martial law censors tighten telegraphs across Punjab. How should your archive preserve the historical record of this tragedy?

* [Compile verified hospital lists, municipal depositions, and the Indian National Congress inquiry testimonies for ethical remembrance]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> non_cooperation_1920
* [Record only brief official press communiques to avoid censorship seizures]
  ~ trust = trust - 10
  -> non_cooperation_1920

=== non_cooperation_1920 ===
Reflective Pause: Reading survivor testimonies alongside official Hunter Committee minutes reveals how unchecked emergency powers destroy public legitimacy.

By September 1920 (Calcutta) and December 1920 (Nagpur), the Indian National Congress adopts Non-Cooperation—linking the Khilafat question with Swaraj, reorganising Provincial Congress Committees along linguistic lines, and urging boycott of colonial courts, councils, and imported cloth.

As Chauri Chaura in February 1922 erupts into police-station arson, Mahatma Gandhi halts the mass campaign. In your chronicle, how do you interpret the suspension?

* [Explain that Gandhian Satyagraha relied on strict non-violent discipline so ordinary unarmed participants would not face unrestrained state retaliation]
  ~ cohesion = cohesion + 10
  ~ trust = trust + 10
  -> salt_march_1930
* [Argue that halting at peak momentum fractured alliances without gaining time to train volunteers]
  ~ cohesion = cohesion - 5
  ~ trust = trust + 5
  -> salt_march_1930

=== salt_march_1930 ===
By December 1927 (Madras Session), protests against the all-white Simon Commission widen; by December 1929 (Lahore), Congress declares Purna Swaraj.

On 12 March 1930, Gandhi begins a 240-mile march from Sabarmati Ashram to coastal Dandi to break the colonial Salt Act—a tax affecting every kitchen across caste, region, and faith. Along the Gujarat coast, you must coordinate dispatches for diverse groups joining Civil Disobedience: peasant smallholders, coastal salt-makers, urban women picketers, and forest communities.

* [Amplify women's picketing, peasant no-tax petitions, and coastal salt-making under unified non-violent pledges]
  ~ cohesion = cohesion + 15
  ~ trust = trust + 15
  ~ ecology = ecology + 5
  -> pact_and_reflection
* [Focus coverage solely on urban merchants while ignoring forest and peasant grievances]
  ~ cohesion = cohesion - 15
  ~ trust = trust - 5
  -> pact_and_reflection

=== pact_and_reflection ===
By 1931–1932, the Gandhi–Irwin Pact, the Second Round Table Conference in London, and the Poona Pact reveal both the reach and the internal tensions of mass nationalism—between landlords and tenants, industrialists and workers, and differing visions of political representation.

Historical Synthesis Prompt: Looking back across 1919–1932, why did a simple handful of coastal salt at Dandi mobilise millions more sustainably than scattered acts of secrecy, while still leaving unresolved debates over caste, class, and communal unity?

-> END
