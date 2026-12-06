VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
Year 450 BCE, southern Bihar. You stand on the stone ramparts of Rajagriha, ringed by five steep hills. Below the valley floor, ox-carts haul dark haematite iron ore north from the Singhbhum plateau while monsoon clouds gather over the Middle Ganga plain.

Magadha is one of sixteen competing Mahajanapadas. Your council must decide how to turn raw geography into durable imperial capacity without exhausting the countryside.

* [Fund iron-tipped deep ploughs for Ganga rice farmers]
    ~ ecology = ecology - 5
    ~ treasury = treasury + 15
    ~ trust = trust + 10
    Deep iron shares slice through heavy alluvial clay, doubling wet-rice harvests along the Son and Punpun valleys. Granaries fill, though forest clearing accelerates along the southern foothills.
    -> capital_move
* [Reserve iron smelters strictly for spears and chariot rims]
    ~ treasury = treasury - 5
    ~ cohesion = cohesion + 10
    ~ trust = trust - 5
    Armouries gleam with socketed iron points, giving Magadhan infantry an edge against Kosala and Vatsa. Yet peasant villages still struggle with wooden ard-ploughs.
    -> capital_move

=== capital_move ===
A generation later, river barges carry timber, copper, and grain past the confluence where the Son and Gandak meet the Ganga. Rajagriha's five hills protect against cavalry raids, yet slow down bulk trade.

Engineers propose fortifying Pataliputra as a jaladurga, a riverine water-fortress commanding all four cardinal river routes.

* [Shift the capital to Pataliputra and charter river toll stations]
    ~ treasury = treasury + 15
    ~ cohesion = cohesion + 10
    ~ ecology = ecology - 5
    Timber palisades and moats rise at Pataliputra. River barges from Kashi to Champa pay standardized tolls in silver karshapana coins, turning waterways into Magadha's fiscal spine.
    -> elephant_forests
* [Keep the court inside Rajagriha and guard only the hill passes]
    ~ trust = trust + 5
    ~ treasury = treasury - 10
    ~ cohesion = cohesion - 5
    Mountain passes remain secure, yet rival river chiefs at Vaishali and Champa siphon customs duties along the main Ganga channel.
    -> elephant_forests

=== elephant_forests ===
Under the Nanda dynasty (c. 345 BCE), Magadha commands vast eastern elephant forests (hastivana) and standardizes silver punch-marked coinage and weights across market towns. Maintaining a standing army of infantry, cavalry, and war elephants demands steep revenue.

Tax collectors bring two proposals before the treasury hall in Pataliputra.

* [Standardize weights and collect a predictable one-sixth grain share]
    ~ treasury = treasury + 10
    ~ trust = trust + 10
    ~ ecology = ecology + 5
    Guilds and village headmen accept uniform weights stamped by state inspectors. Timber and elephant-capture zones are demarcated with strict forest wardens.
    -> mauryan_administration
* [Levy emergency surcharges on river merchants and forest communities]
    ~ treasury = treasury + 15
    ~ trust = trust - 20
    ~ cohesion = cohesion - 10
    Silver pours into the royal vault, funding huge detachments. Yet merchant guilds hoard coin and forest dwellers resist imperial patrols.
    -> mauryan_administration

=== mauryan_administration ===
By c. 321-268 BCE, Chandragupta Maurya and his successors weld the northern plains to the Deccan and northwest passes. Managing an empire from Taxila to Suvarnagiri requires more than conquest.

After the devastating Kalinga campaign (c. 261 BCE), Emperor Ashoka pauses to confront the human cost of expansion. In his Thirteenth Major Rock Edict, he records deep remorse over war suffering and turns statecraft toward Dhamma—public ethics, non-violence, and mutual respect among traditions.

* [Carve bilingual and Prakrit edicts along trade routes and dispatch Dhammamahamatras]
    ~ trust = trust + 20
    ~ cohesion = cohesion + 15
    ~ ecology = ecology + 10
    Sandstone pillars and basalt rock faces speak directly to subjects in regional scripts—Brahmi, Kharosthi, Greek, and Aramaic. Rest houses, medicinal herb gardens, and shaded wells line imperial highways.
    -> reflection_end
* [Rely solely on provincial garrisons and secret informants to hold the frontiers]
    ~ treasury = treasury - 10
    ~ trust = trust - 15
    ~ cohesion = cohesion - 10
    Order holds along the trunk roads, yet distant provinces experience the centre only as tax and surveillance rather than shared civic welfare.
    -> reflection_end

=== reflection_end ===
From iron-rich Chota Nagpur hills to Ashoka's rock edicts, Magadha shows how ecology, metallurgy, river logistics, and political ethics interact in state formation.

Historical Synthesis Check:
What single geographic advantage could NOT build an empire by itself without institutional choices? Think about how coinage, roads, and Ashoka's public inscriptions turned local resources into continental governance.

Final Empire Readout — Treasury: {treasury}, Public Trust: {trust}, Ecology: {ecology}, Cohesion: {cohesion}

-> END
