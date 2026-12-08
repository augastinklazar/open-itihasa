VAR treasury = 60
VAR trust = 60
VAR ecology = 60
VAR cohesion = 60

-> start

=== start ===
Content Advisory — Archival Inquiry on 1857: This interactive chronicle examines the 1857–58 uprising, Awadh's annexation, rebel civic proclamations, and colonial visual propaganda strictly as documentary history. No violent acts are scored or gamified.

10–11 May 1857: Sepoys from Meerut cantonment ride overnight to Delhi's Red Fort, appealing to aging Mughal Emperor Bahadur Shah Zafar for symbolic legitimacy. Within weeks, uprisings sweep Kanpur, Lucknow, Jhansi, Arrah, Barout, and Faizabad—coordinated through bell-signal alarms, panchayats in sepoy lines, and travelling messengers.

As an archival historian reconstructing rebel organisation, what first catches your attention about the pattern of May–June 1857?

* [Document how shared sepoy communication networks and village kin ties—especially from Awadh—enabled rapid coordination]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> awadh_and_local_leaders
* [Assume every cantonment broke out by pure coincidence with zero prior communication]
  ~ trust = trust - 10
  -> awadh_and_local_leaders

=== awadh_and_local_leaders ===
Why did Awadh become the deepest popular epicentre of 1857? Lord Dalhousie annexed Awadh in February 1856 under the Subsidiary Alliance pretext of misgovernance, exiling Nawab Wajid Ali Shah to Calcutta, followed by the 1856 Summary Settlement stripping taluqdars of forts and estates while over-assessing peasants.

Meanwhile in Barout (UP), cultivator Shah Mal mobilises 84 villages (chaurasi des), turning a British officer's bungalow into a local "hall of justice", while Maulvi Ahmadullah Shah ("Danka Shah") rallies Awadh resistance at Chinhat.

* [Trace how political annexation, taluqdar dispossession, and rural peasant grievances fused sepoy and civilian resistance]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> azamgarh_vision
* [Reduce 1857 solely to Enfield rifle cartridge rumours while ignoring Awadh's 1856 Summary Settlement]
  ~ trust = trust - 15
  -> azamgarh_vision

=== azamgarh_vision ===
25 August 1857: Amid fierce conflict, rebels issue the Azamgarh Proclamation (preserved via the 29 September 1857 Delhi Gazette translation). Far from mindless chaos, the Ishtahar appeals jointly to Hindus and Muslims and outlines concrete civic pledges across five sections: Zamindars, Merchants, Public Servants, Artisans, and Pundits and Fakirs.

How should an ethical archivist read this rebel manifesto alongside British wartime dispatches?

* [Compare rebel administrative promises in the Azamgarh Proclamation against British Home records to recover rebel political vision]
  ~ trust = trust + 15
  ~ cohesion = cohesion + 10
  -> visual_propaganda_reflection
* [Ignore rebel proclamations altogether and rely solely on London illustrated press caricatures]
  ~ trust = trust - 15
  -> visual_propaganda_reflection

=== visual_propaganda_reflection ===
Back in Britain, illustrated magazines published Thomas Jones Barker's "Relief of Lucknow" and Joseph Noel Paton's "In Memoriam"—alongside Punch cartoons and dramatic press woodcuts that framed British officers as calm saviours and demanded severe vengeance while hiding the human suffering of Indian civilians and sepoys during 1857–58 reprisals.

Reflective Field Journal Synthesis: Review your archive notes (Trust {trust}, Cohesion {cohesion}). Write two calm sentences in your Field Journal explaining why historians weighing 1857 must read British paintings and Punch cartoons critically alongside rebel Ishtahars like the Azamgarh Proclamation—honouring all human lives without sensationalising wartime trauma.
-> END
