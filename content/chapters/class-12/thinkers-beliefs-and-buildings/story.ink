VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
1868 CE, at Sanchi hill in the princely state of Bhopal. European antiquarians request permission from Shahjehan Begum—and later her successor Sultan Jehan Begum—to dismantle the finely carved sandstone Torana gateways of Sanchi Stupa No. 1 and ship them to museums in Paris and London.

Meanwhile, the older stupa at Amaravati in Andhra lies dismantled, its marble slabs scattered across Calcutta, Madras, and the British Museum. How do the Begums of Bhopal respond?

* [Refuse export of originals; supply plaster casts while funding site restoration, museum preservation, and John Marshall's volumes]
  ~ trust = trust + 20
  ~ cohesion = cohesion + 10
  -> philosophical_ferment
* [Allow European museums to dismantle the eastern gateway in exchange for a small cash payment]
  ~ treasury = treasury + 10
  ~ trust = trust - 20
  -> philosophical_ferment

=== philosophical_ferment ===
Centuries earlier, in the mid-first millennium BCE, wandering thinkers across kutagarashalas—huts with pointed roofs—debated cosmic order, karma, and liberation. Vardhamana Mahavira taught ahimsa and non-possession across the 24-Tirthankara Jaina lineage, while Siddhartha Gautama's Middle Path drew monks and nuns into the Buddhist Sangha.

When Mahapajapati Gotami seeks entry into the Sangha—initially refused by the Buddha until Ananda mediates—and later bhikkhunis compose the Therigatha, what does your archival dossier highlight?

* [Document both monastic discipline (Vinaya Pitaka) and women's spiritual agency reflected in Therigatha verses and Sanchi donor inscriptions]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> stupa_and_sculpture
* [Omit bhikkhunis and lay guild donors from Sanchi's architectural record]
  ~ trust = trust - 15
  -> stupa_and_sculpture

=== stupa_and_sculpture ===
At Sanchi Stupa No. 1, artisans from Vidisha, ivory carvers, merchants, and monks financed the anda dome, harmika balcony, and four carved torana gateways. Early sculptors never carved the Buddha in human form—using an empty seat under a Bodhi tree, a Dharmachakra wheel, or a stupa instead, alongside folk Shalabhanjika (yakshi) motifs.

How should an art historian read the Shalabhanjika woman-and-tree bracket on Sanchi's gateways?

* [Interpret it as popular pre-Buddhist fertility auspiciousness integrated alongside Buddhist Jataka carvings]
  ~ trust = trust + 15
  ~ ecology = ecology + 5
  -> mahayana_puranic_shift
* [Claim that Buddhist sculpture rejected all local popular motifs completely]
  ~ trust = trust - 10
  -> mahayana_puranic_shift

=== mahayana_puranic_shift ===
By the early centuries CE, Mahayana Buddhism embraced Bodhisattvas and sculpted Buddha images, while Puranic Hinduism grew around Vishnu's avatars and Shiva lingas housed in garbhagriha sanctums—from early square shrines at Deogarh to rock-cut Kailasanatha at Ellora.

* [Contrast Amaravati's tragic dispersal with Sanchi's in-situ survival under Bhopal patronage and trace evolving sacred architecture]
  ~ trust = trust + 10
  ~ cohesion = cohesion + 10
  -> END
* [Treat 8th-century Ellora cave temples as identical to 3rd-century BCE Mauryan stupas]
  ~ trust = trust - 10
  -> END
