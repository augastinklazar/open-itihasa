VAR maritime = 60
VAR resilience = 60
VAR devotion = 60
VAR evidence = 60

-> start

=== start ===
It is 1010 CE in Thanjavur, along the lush Kaveri delta. Granite blocks fitted without mortar rise sixty-six metres into the sky as Emperor Rajaraja I completes the Brihadisvara Temple—while nearby Chola metalworkers cast exquisite lost-wax Nataraja bronzes.

Fifteen years later, Rajaraja's son Rajendra Chola I builds a deep-water fleet. Why did Chola ships sail across the Bay of Bengal to Srivijaya in 1025 CE?

* [To keep Southeast Asian sea lanes open for Tamil merchant guilds like the Ayyavole 500 and Manigramam]
  ~ maritime = maritime + 15
  ~ evidence = evidence + 10
  -> deccan_tanks
* [To close down all maritime trade across the Indian Ocean]
  ~ maritime = maritime - 15
  -> deccan_tanks

=== deccan_tanks ===
North of the Cholas, regional powers shape distinct landscapes: Hoysalas carve star-shaped soapstone shrines at Belur and Halebidu, while the Kakatiyas of Warangal build interconnected chain-tanks across dry Telangana hills and issue trade protection charters at Motupalli port.

Meanwhile, in 12th-century Karnataka, Basavanna and Akka Mahadevi gather poets at Anubhava Mantapa singing Kannada Vachanas. What shift did these Bhakti songs bring?

* [Vernacular poetry opened spiritual dignity directly to weavers, potters, and women regardless of birth status]
  ~ devotion = devotion + 15
  ~ resilience = resilience + 10
  -> tarain_turning
* [They demanded locking all poetry inside unreadable royal stone vaults]
  ~ devotion = devotion - 10
  -> tarain_tanks_next

=== tarain_tanks_next ===
-> tarain_turning

=== tarain_turning ===
In the northwest, turning tides reshape northern politics. After Mahmud of Ghazni's raids (1000–1027 CE)—accompanied by scholar Al-Biruni who studied Sanskrit science in India—Muhammad Ghuri and Prithviraj Chauhan clash at Tarain in 1191 and 1192 CE. Soon after, raids eastward damage great monasteries like Nalanda and Vikramashila.

How should historians view the 11th and 12th centuries as a whole?

* [As a decisive era of maritime Chola reach, Deccan tank/temple innovation, vernacular Bhakti renewal, and northern political upheaval]
  ~ evidence = evidence + 15
  ~ resilience = resilience + 15
  -> chronicle_close
* [As a single uniform event affecting only one battlefield]
  ~ evidence = evidence - 15
  -> chronicle_close

=== chronicle_close ===
Your 11th-to-12th-century chronicle closes. While battles at Tarain altered northern capitals, Chola sea guilds, Kakatiya tanks, and vernacular Bhakti poetry kept regional life vibrant across India.

-> END
