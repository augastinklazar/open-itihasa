VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
1604 CE in Amritsar, where Guru Arjan compiles the Adi Granth in Gurmukhi script—preserving hymns of the Sikh Gurus alongside verses by Baba Farid, Namdev, Ravidas, and Kabir. Meanwhile, Kabir's songs circulate simultaneously in Varanasi's Bijak and Rajasthan's Kabir Granthavali!

As a literary archivist comparing oral-to-scribal devotional traditions across India, how do you explain why Kabir's verses vary across regions?

* [Document oral performance traditions across Bhojpuri, Rajasthani, and Punjabi dialects before scribes wrote pothi manuscripts down]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> tamil_karnataka_bhakti
* [Claim only one written copy ever existed and dismiss other regional traditions as fake]
  ~ trust = trust - 15
  -> tamil_karnataka_bhakti

=== tamil_karnataka_bhakti ===
Earlier, from the sixth to ninth centuries in Tamilakam, Alvar (Vishnu) and Nayanar (Shiva) poet-saints—including women saints Andal and Karaikkal Ammaiyar—challenged caste exclusions, inspiring Chola monarchs like Parantaka I to consecrate bronze images and chant the Nalayira Divyaprabandham ("Tamil Veda") alongside the Sanskrit Vedas.

In twelfth-century Karnataka, Basavanna's Virashaiva (Lingayat) movement rejected ritual cremation, rebirth theories, and caste discrimination through Kannada vachanas. How did regional monarchs respond to early Bhakti currents?

* [Patronise Tamil hymns and temple bronzes (like Chola Nataraja) to anchor royal legitimacy in popular devotion]
  ~ treasury = treasury - 5
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> chishti_khanqah
* [Ban all vernacular Tamil and Kannada devotional singing from temples]
  ~ cohesion = cohesion - 15
  -> chishti_khanqah

=== chishti_khanqah ===
From the thirteenth century, Chishti Sufi hospices (khanqahs) from Ajmer (Khwaja Muinuddin Chishti) to Delhi (Shaikh Nizamuddin Auliya) welcomed travellers, yogis, and artisans in open community kitchens (langar), blending Ziyarat pilgrimage, Sama devotional music, and Hindavi poetry like Baba Farid's Punjabi verses and Malik Muhammad Jayasi's Padmavat.

When Sultans offer unsolicited cash grants (futuh) or land endowments to Nizamuddin Auliya's khanqah, how do Chishti masters typically preserve spiritual independence?

* [Distribute unsolicited gifts immediately to the needy while maintaining polite moral distance from court intrigue]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> saguna_nirguna_close
* [Hoard royal tax-free estates inside the khanqah treasury and abandon the open langar]
  ~ trust = trust - 15
  ~ treasury = treasury + 10
  -> saguna_nirguna_close

=== saguna_nirguna_close ===
Whether through Mirabai's Rajasthani bhajans to Krishna (Saguna), Kabir's sharp Nirguna satire of empty ritual, or Sufi malfuzat conversations recorded in Fawa'id al-Fu'ad, devotional movements reworked sacred languages and social boundaries across a millennium.

* [Synthesise oral poetry, hagiographies, Chola temple epigraphy, and manuscript streams while checking sectarian editing bias]
  ~ trust = trust + 10
  ~ ecology = ecology + 5
  -> END
* [Read later devotional hagiographies as literal word-for-word biographies without source criticism]
  ~ trust = trust - 10
  -> END
