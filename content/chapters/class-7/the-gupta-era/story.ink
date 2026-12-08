VAR scholarship = 60
VAR diplomacy = 60
VAR metallurgy = 60
VAR evidence = 60

-> start

=== start ===
It is 360 CE at Prayaga (modern Prayagraj), where the Ganga and Yamuna meet. Beside an ancient polished sandstone pillar erected by Mauryan Emperor Ashoka six centuries earlier, court poet Harishena is inscribing a new Sanskrit eulogy—the Prayaga Prashasti—celebrating Gupta Emperor Samudragupta.

A student asks why Harishena chose to carve Samudragupta's deeds onto Ashoka's older pillar.

* [Note how carving on the Mauryan pillar symbolically linked Gupta rule to subcontinental heritage while showing Samudragupta's distinct diplomacy]
  ~ evidence = evidence + 15
  ~ diplomacy = diplomacy + 10
  -> nalanda_debate
* [Claim Samudragupta invented the pillar's Chunar stone quarry himself in 360 CE]
  ~ evidence = evidence - 15
  -> nalanda_debate

=== nalanda_debate ===
Decades later, under Chandragupta II Vikramaditya and Kumaragupta I, Chinese pilgrim Faxian (399–414 CE) marvels at peaceful highways and free hospitals, while Nalanda Mahavihara rises in Bihar as an international residential university.

How did Nalanda's endowments work to sustain scholars from across Asia?

* [Tax-free village grants (agraharas) funded free student rooms, libraries, and debates in astronomy, medicine, and logic]
  ~ scholarship = scholarship + 15
  ~ evidence = evidence + 10
  -> aryabhata_observatory
* [Only military generals were permitted to enter Nalanda's courtyard halls]
  ~ scholarship = scholarship - 15
  -> aryabhata_observatory

=== aryabhata_observatory ===
At Kusumapura (Pataliputra) in 499 CE, twenty-three-year-old mathematician Aryabhata completes his Aryabhatiya—explaining that Earth rotates on its axis and shadows cause lunar and solar eclipses—while Delhi's Mehrauli Iron Pillar stands rust-free in monsoon rain.

What united Gupta metallurgy, mathematics, and literature like Kalidasa's plays?

* [Sustained agrarian peace, urban guilds, and royal-civic patronage of scientific inquiry and the arts]
  ~ metallurgy = metallurgy + 15
  ~ scholarship = scholarship + 15
  -> chronicle_close
* [Complete isolation from Central Asian and Southeast Asian scholarship]
  ~ scholarship = scholarship - 10
  -> chronicle_close

=== chronicle_close ===
Your field archive closes under Nalanda's brick arches. From Prayaga Prashasti and rustless Mehrauli iron to Aryabhata's spinning Earth and Kalidasa's verse, the Gupta era reshaped South Asian science, letters, and art.

-> END
