VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
Venice and Florence, 1498 CE. You stand inside the print shop of Aldus Manutius, where Greek and Latin type punches sit beside Arabic astronomy commentaries and oil-painted architectural sketches. For centuries, European scholars studied theology inside monastery walls—yet Italian city-states revived civic learning, anatomy, and direct observation.

As a Renaissance scholar-printer weighing patrons, Church censors, and new natural philosophers, your choices balance workshop finances, scholarly trust, paper supply, and intellectual freedom.

* [Trace how Italian city-states and Arab translations sparked studia humanitatis] -> humanism_arab_bridge
* [Inspect Gutenberg's 42-line royal folio and Aldus Manutius's portable octavos] -> print_reformation

=== humanism_arab_bridge ===
In 14th-century Bologna, Padua, and Florence, self-governing city-states needed notaries and lawyers fluent in Roman rhetoric. Francesco Petrarch (1304–1374) urged scholars to recover ancient Greek and Latin classics—not blindly, but alongside Christian ethics—launching studia humanitatis (grammar, rhetoric, history, moral philosophy).

Crucially, Europe did not recover Aristotle, Euclid, or Galen alone: Arab translators in Baghdad and Cordoba—and thinkers like Ibn Sina (Avicenna) and Ibn Rushd (Averroes)—had preserved and expanded classical science centuries earlier.

* [Credit Baghdad, Toledo, and Padua translations alongside Florentine civic patrons]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    ~ treasury = treasury + 5
    Your syllabus honours cross-cultural scholarship—showing why historian Peter Burke questioned Jacob Burckhardt's claim of a sudden, purely Italian break with the Middle Ages.
    -> print_reformation
* [Claim Italian artists rediscovered every Greek text in total isolation from Arab scholars]
    ~ trust = trust - 15
    ~ cohesion = cohesion - 10
    Erasing Ibn Sina's medical Canon and Ptolemy's Arabic commentaries leaves Renaissance anatomy and cartography unexplained.
    -> print_reformation

=== print_reformation ===
In Mainz around 1455, Johann Gutenberg prints the 42-line Bible using cast metal movable type and oil ink, before Aldus Manutius invents pocket-sized italic octavos in Venice. Printed translations spread quickly.

In October 1517, German monk Martin Luther nails Ninety-Five Theses questioning the sale of Church indulgences, sparking the Protestant Reformation—aided by vernacular Bibles and satirical pamphlets. Women humanists like Cassandra Fedele and Isabella d'Este also enter debate, though male academies largely shut women out of university degrees.

* [Print affordable vernacular translations and publish women humanists like Cassandra Fedele]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    ~ ecology = ecology - 5
    Affordable books widen literacy across urban artisans and households, forcing both Protestant and Catholic reformers (Counter-Reformation) to debate with printed texts.
    -> science_1543
* [Restrict printing strictly to expensive Latin folios for noble courts]
    ~ treasury = treasury + 10
    ~ trust = trust - 10
    ~ cohesion = cohesion - 10
    Luxury bindings please aristocratic collectors, yet artisans and women readers remain shut out of Europe's print revolution.
    -> science_1543

=== science_1543 ===
The year 1543 marks a double watershed in empirical observation. In Nuremberg, Nicolaus Copernicus publishes De revolutionibus orbium coelestium, arguing mathematically that Earth revolves around the Sun. In Basel, Paduan anatomist Andreas Vesalius publishes De humani corporis fabrica, correcting ancient Galen through direct human dissection.

Soon Galileo Galilei's telescope and William Harvey's blood-circulation experiments replace inherited authority with repeatable observation and mathematics.

* [Defend empirical testing and telescope observation while documenting how women and non-elites shaped debate]
    ~ trust = trust + 15
    ~ cohesion = cohesion + 10
    ~ treasury = treasury + 5
    Your archive captures why 1543–1632 inaugurated the Scientific Revolution—while noting Joan Kelly's question on whether women shared equally in the Renaissance.
    -> reflection_close
* [Condemn heliocentric astronomy to avoid upsetting traditional cosmology]
    ~ trust = trust - 15
    ~ cohesion = cohesion - 5
    Censoring Copernicus and Galileo delays public acceptance without stopping astronomers across Europe from verifying orbital tables.
    -> reflection_close

=== reflection_close ===
Europe's Renaissance was neither a sudden miracle nor purely Italian. Urban Italian commerce, Arab-Greek translation bridges, Gutenberg's press, women's humanist critiques, the 1517 Reformation, and the 1543 revolutions of Copernicus and Vesalius reshaped how societies tested knowledge.

Review your final archive meters: Treasury {treasury}, Trust {trust}, Ecology {ecology}, Cohesion {cohesion}. Note one way print and Arabic scholarship together transformed 15th- and 16th-century Europe.
-> END
