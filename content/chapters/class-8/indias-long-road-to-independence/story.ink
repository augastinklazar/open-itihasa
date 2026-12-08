VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
This Field Journal traces India's freedom movement from 1885 to the 1950 Constitution through verified archives and calm civic reflection.

In December 1885, 72 delegates meet in Bombay to form the Indian National Congress, petitioning for economic fairness and representation. Twenty years later in 1905, the Partition of Bengal sparks the Swadeshi and Boycott movements, linking indigenous cloth, national schools, and vernacular newspapers.

As a young student archivist in 1906, how do you document the Swadeshi movement's reach?

* [Collect handloom price lists, national school syllabi, and rural boycott songs]
    ~ cohesion = cohesion + 10
    ~ trust = trust + 15
    Everyday pamphlets and school primers show how Swadeshi turned economic self-reliance into civic participation.
    -> rowlatt_1919
* [Save only official Government Gazette notices from Calcutta]
    ~ trust = trust - 10
    Gazette notices record administrative orders, yet miss the creative cultural life of Swadeshi volunteers.
    -> rowlatt_1919

=== rowlatt_1919 ===
In 1919, the Rowlatt Act permits detention without trial. On 13 April 1919, unarmed Baisakhi visitors inside Jallianwala Bagh in Amritsar face unannounced firing, leaving hundreds dead and over a thousand wounded. Through 1920–1922, Non-Cooperation unites boycotts of colonial courts, titles, and foreign cloth across towns and villages.

How does your Field Journal record the transition from 1919 shock to mass Satyagraha?

* [Preserve sworn citizen depositions from 1919 alongside 1920 Non-Cooperation pledges]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    Witness depositions prove why accountability under law became central to Indian demands for Swaraj.
    -> dandi_1930
* [Skip survivor testimonies and note only dates of colonial ordinances]
    ~ trust = trust - 10
    Dates alone strip away the lived courage and ethical urgency of ordinary citizens.
    -> dandi_1930

=== dandi_1930 ===
After declaring Purna Swaraj at Lahore in December 1929, Mahatma Gandhi walks 385 kilometres in 24 days from Sabarmati Ashram to Dandi (12 March – 6 April 1930) to break the 1882 Salt Act. Women picket shops, coastal villagers evaporate brine, and parallel marches unfold in Tamil Nadu (Vedaranyam) and the North-West Frontier.

Later, in August 1942, Quit India ("Do or Die") sparks nationwide strikes and citizen-run Prati Sarkars in Satara and Tamluk, while Subhas Chandra Bose leads the Azad Hind Fauj (INA) abroad.

* [Highlight how non-violent civil disobedience, regional Prati Sarkars, and diverse movements converged by 1946]
    ~ cohesion = cohesion + 15
    ~ trust = trust + 10
    Comparing Sabarmati dispatches, Satara village courts, and the 1946 naval strike reveals how multiple streams ended colonial rule.
    -> partition_constitution
* [Credit only a single town or leader for winning freedom]
    ~ cohesion = cohesion - 10
    Narrowing independence to one group overlooks peasants, women, workers, and regional volunteers across the subcontinent.
    -> partition_constitution

=== partition_constitution ===
August 1947 brings Independence alongside the deep human sorrow and mass displacement of Partition. Even amid refugee relief and border disruption, the Constituent Assembly meets for 11 sessions across 165 days (December 1946 – November 1949) under Dr. Rajendra Prasad and Drafting Chair Dr. B.R. Ambedkar to frame a Constitution guaranteeing Justice, Liberty, Equality, and Fraternity.

Field Journal Reflection:
How did the Preamble pledge of "We, the People of India" answer the long struggle against unanswerable colonial rule and the pain of 1947?

Archival Synthesis Recorded — Civic Trust: {trust}, Solidarity: {cohesion}

-> END
