VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
Between the 13th and 17th centuries, India's cultural life surged not only inside royal courts, but in weaver workshops, village shrines, Sufi hospices (khanqahs), and Assamese Satra prayer halls. Poets sang in everyday Marathi, Hindavi, Kashmiri, Punjabi, Assamese, Telugu, and Kannada so ordinary people could join spiritual debate.

At Pandharpur and Alandi in late 13th-century Maharashtra, Jnaneshwar composes the Jnaneshwari in Marathi (1290 CE), followed by tailor Namdev, potter Gora, and Tukaram.

* [Collect everyday Marathi abhangs alongside formal Sanskrit treatises in your cultural archive]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 15
    Recording artisan voices shows how devotional poetry opened philosophy to weavers, potters, women, and marginalised castes.
    -> delhi_khanqah
* [Discard vernacular songs as informal folklore outside written history]
    ~ trust = trust - 15
    ~ cohesion = cohesion - 10
    Ignoring regional poetry strips away the living voices of ordinary working communities.
    -> delhi_khanqah

=== delhi_khanqah ===
In early 14th-century Delhi, the Chishti Sufi hospice (khanqah) of Nizamuddin Auliya keeps an open community kitchen (langar) feeding travellers regardless of rank. Disciple Amir Hasan Sijzi records the master's table-talks (malfuzat) in Fawa'id al-Fu'ad, while poet-musician Amir Khusrau blends Persian ghazals with Hindavi lyrics and Indian ragas.

Meanwhile, in 14th-century Kashmir, Lal Ded's Kashmiri vakhs and Nund Rishi's verses teach inner sincerity over empty ritual.

* [Compare Chishti malfuzat records with Lal Ded's Kashmiri vakhs to trace shared ideas of service and sincerity]
    ~ cohesion = cohesion + 15
    ~ trust = trust + 10
    Reading Sufi hospitality records beside Kashmiri and Bhakti poetry reveals overlapping themes of humility, music, and direct devotion.
    -> manuscript_streams
* [Treat Sufi music and Bhakti songs as wholly disconnected from everyday vernacular speech]
    ~ cohesion = cohesion - 10
    In fact, Baba Farid's Punjabi couplets and Kabir's Hindavi dohas entered the same devotional songbooks across northern India.
    -> manuscript_streams

=== manuscript_streams ===
By the 15th–17th centuries, voices across India bridge oral song and written manuscripts. In Varanasi, weaver Kabir challenges hollow caste and ritual pride; in Rajasthan, Mirabai composes Rajasthani-Braj bhajans; in Assam, Sankardev builds Satra monastic centres and Borgeet drama; in Hampi, Purandara Dasa systematises Carnatic music.

In 1604 CE at Amritsar, Guru Arjan Dev compiles the Adi Granth—preserving hymns of the Sikh Gurus alongside Kabir, Namdev, Ravidas, and Baba Farid.

* [Trace how Kabir's verses survived across three distinct archives: Varanasi Bijak, 1604 Adi Granth, and Rajasthan Panchvani]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    Comparing three independent manuscript streams proves how travelling singers carried vernacular poetry across thousands of kilometres.
    -> reflection_end
* [Assume oral poetry could not spread accurately before modern printing presses]
    ~ trust = trust - 10
    Musical ragas, pothi rag-paper folios, and community gatherings preserved devotional verse with remarkable fidelity.
    -> reflection_end

=== reflection_end ===
From Pandharpur's Warkari songs and Delhi's khanqahs to Assam's Satras, Vijayanagara music halls, and the 1604 Adi Granth, 13th–17th century India forged a shared cultural tapestry in vernacular tongues.

Historical Synthesis Check:
Why did composing in regional spoken languages—and preserving verses in pothi manuscripts and community singing—reshape social dignity across India?

Final Synthesis Readout — Treasury: {treasury}, Public Trust: {trust}, Ecology: {ecology}, Cohesion: {cohesion}

-> END
