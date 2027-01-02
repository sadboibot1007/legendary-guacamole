# Nagrik law updates

Newest first. Written by the `/update-laws` command.

## 2027-01-02

- **Run:** started 17:03 IST, artifact updated 17:45 IST (within the 12-hour window). Scheduled run.
- **Released:** last verified dates, the state and city selector, the shorter local rules and the corrected fine amounts
  (commits 5d90b68, 999cb04, 0a36110, 5109cf5, 07ff4a6 and b7729fa).
- **Checked:** all 238 questions. 198 rest on a law, rule or official guidance: 192 confirmed, 4 corrected, 2 not confirmed.
  The other 40 are good practice. All 50 local rules were checked beside their sources, and every page opened.
- **Laws and sources checked:** the same list as 2026-12-30, plus the Jan Vishwas (Amendment of Provisions) Act 2026 (Act 8 of 2026)
  and the Railways (Amendment) Act 2026 (Act 30 of 2026). A second pass then tried to disprove the results.

### Questions changed (no answer index changed)

- **digital.0.0** (sharing an OTP) and **digital.3.0** (never share this): both said no genuine company or courier ever needs an OTP.
  That is untrue for delivery codes, so both now ask about a bank OTP. The LPG delivery code "is required to be shared with the
  delivery personnel at the time of delivery". https://www.pib.gov.in/PressReleasePage.aspx?PRID=2152413
  India Post hands over an item "only upon successful confirmation of the OTP shared with the delivery staff".
  https://www.pib.gov.in/PressReleasePage.aspx?PRID=2171937
- **air.1.1** (crackers in a silence zone): the explanation no longer says sound-emitting crackers are never allowed at night. Rule 5A
  bars them at night, but the Supreme Court set a window "from 11:55 p.m. till 12:30 a.m. only" on Christmas and New Year's Eve,
  and made those timings "applicable throughout India". The silence zone answer is unchanged.
  https://api.sci.gov.in/supremecourt/2015/32461/32461_2015_Judgement_23-Oct-2018.pdf
- **transit.0.0** (side to walk on): source line only. No MoRTH page with this advice was found. Delhi Police: "On roads without
  footpath walk on your extreme right side facing the oncoming traffic."
  https://traffic.delhipolice.gov.in/sites/default/files/uploads/2014/01/Road-Safety-Chapters.pdf

### Now confirmed

- **road.3.2** (no-parking sign), open since 30 December: the Bengaluru Traffic Police chart, "as per the latest IRC 67:2022", shows
  a black P struck out by a red bar, as the app does. https://btp.karnataka.gov.in/168/traffic-signs/en

### Local rules changed

- **chennai.road** (shown across Tamil Nadu): outdated. "Spot fine" removed and the 3-month disqualification added. The spot fine rests
  on section 200(1), and the list put there by Act 8 of 2026, item 51(ZP), no longer has section 194D. In force from 15 August 2026.
  The Rs 1,000 amount is unchanged. No newer Tamil Nadu order was found. The source is now section 194D itself: "one thousand rupees
  and he shall be disqualified for holding licence for a period of three months".
  https://egazette.gov.in/WriteReadData/2026/271642.pdf and https://egazette.gov.in/WriteReadData/2026/274798.pdf
- **Reworded:**
  - hyderabad.transit and mumbai.transit: "up to Rs 2,500". Section 59(1) says "may extend to two thousand and five hundred rupees".
    https://egazette.gov.in/WriteReadData/2026/271642.pdf
  - chennai.help: adds police (100) and fire (101), and no longer calls the control rooms the numbers for any emergency.
    "State Control Room 1070 Collectorate Control Room 1077 Police 100 Fire and Rescue 101". https://chennai.nic.in/
  - hyderabad.citizen: limited to GHMC areas, because GHMC "was trifurcated" into three corporations. https://www.ghmc.gov.in/?lang=en
  - kolkata.citizen: call centre hours added. "Mon-Fri : 10:00 AM to 6:00 PM", "Sat : 10:00 AM to 5:00 PM", on working days.
    https://www.kmcgov.in/KMCPortal/jsp/KmcContact.jsp
- **Added:** kolkata.road, the traffic helpline. "Traffic: 1073 (Toll Free)". https://kolkatapolice.gov.in/
- **Not added:** an Ahmedabad traffic number (1800 233 1122). The Gujarat Home Department still lists it, but press reports say traffic
  complaints moved to 112 from 1 August 2026, and the Gujarat Police home page no longer shows it.

### Not confirmed (left as written, marked open in the app)

- **help.1.1** (LPG leak): no official source found for going back in only after the mechanic says it is safe. The other steps are supported.
- **digital.1.6** (Aadhaar at a hotel): the answer is supported, but no national rule was found that hotels must check every guest's
  identity. The rule opened covers foreigners and OCI cardholders; for others it appears to rest on local orders.

### Limits of this run

- npci.org.in, uidai.gov.in and the RBI notification pages could not be read by automated access; PIB, gazette and other government
  copies were used.
- Most India Code links returned only a web page. Several Acts were read in older government or court copies together with the 2026
  amending Acts.
- The texts of IRC:67, IRC:93, IS 14534 and IS 2190 were not opened; government pages that reproduce or describe them were used.
- "No newer change found" rests on web and gazette searches, not on a full reading of the Gazette.

### Watch next run

- Railways (Amendment) Act 2026: in force from 31 December 2026 (S.O. 7052(E)). It does not touch the sections the app cites.
  https://egazette.gov.in/WriteReadData/2026/279219.pdf
- Motor Vehicles (Amendment) Bill 2026: still with a Standing Committee; not law.
  https://prsindia.org/billtrack/the-motor-vehicles-amendment-bill-2026
- Firecracker case: next listed on 12 January 2027; recheck air.1.0, air.1.1 and delhi.air.
- MCD Solid Waste Management Bye-Laws 2026: reported in the press, no notification found; recheck delhi.clean.
- West Bengal civic fines from 1 September 2026: the order with the amounts was not found.
- Helplines: the Supreme Court told States on 26 May 2026 to join 100, 101, 108 and others to 112. No number was found withdrawn.
- RBI rules on fraudulent electronic transactions, reported to apply from 1 January 2027: text not read; no question states them.

### Result

- Validator: VALID, 4 questions changed.
- Artifact updated: version `1798892153-c8f7` (index.html, app.js, styles.css, content.js and local.js).
- Backups: `backups/content-2027-01-02.js` and `backups/local-2027-01-02.js`.

## 2027-01-01 (local rules reworded)

- **Checked:** all 50 local rules, each against its official page or document opened on 1 January 2027. All 50 confirmed.
- **Reworded:** all 50, to be shorter and lead with the action or the fine. The rewording itself changed no amount, number or date.
- **Added limit:** the validator now rejects a local rule longer than 130 characters.
- **Amounts added** to four rules that had none:
  - Delhi Metro spitting or sitting on the floor: up to Rs 2,500. Act 8 of 2026 raised section 59(1) from Rs 500, in force from
    19 June 2026 (S.O. 3241(E)). Delhi Metro's own penalties page still shows Rs 200, the older amount; do not go back to it.
  - Mumbai helmet: Rs 1,000 and 3 months, from the traffic police list, version 21.0 (items 108 to 111, section 194D).
  - Hyderabad helmet: Rs 1,000 and 3 months, from section 194D. The Hyderabad police site still lists Rs 100 and Rs 200 under
    section 177. Since 15 August 2026 (S.O. 4100(E)), section 200 no longer lists section 194D among offences states can compound.
  - Mumbai waste burning: up to Rs 10,000. The Civic Diary 2026 lists Rs 10,000 for burning waste; the 2025 by-laws text ties that
    amount to commercial or large-scale burning. The Rs 1,000 amount reported in March 2025 was not found in an official source.
- **Amount changed:** the Bengaluru helmet rule now gives Rs 1,000 and 3 months, from section 194D, instead of Rs 500.
  The Bengaluru police page still gives Rs 500, but since 15 August 2026 section 200 no longer lists section 194D among offences
  states can compound. No Karnataka notice on the amount was found; do not go back to Rs 500 on the police page alone.
- **Pillion riders:** the Bengaluru and Hyderabad helmet rules name both rider and pillion, because section 194D applies to any breach of
  section 129, which covers everyone above four years on a motorcycle.

## 2026-12-31 (city rules added)

- **Added:** `local.js` with 50 local rules, fines and helplines for eight cities, each from an official page opened on
  31 December 2026. Every lesson now has a `verified` date; all start at 30 December 2026, the date of the last full check.
- **Left out because they could not be confirmed as current:**
  - Bengaluru: waste and air (only national rules found); defacing walls (the 2026 amendment to the Greater Bengaluru
    Governance Act was not read).
  - Chennai: waste bye-laws of 2019 (three streams, older than the Solid Waste Management Rules 2026); cracker timings
    (the order found covered Deepavali 2026 only).
  - Kolkata: helmet fine (official status of the page not confirmed); silence zones (2009 notification); waste and pet fines
    (state civic rules reported from 1 September 2026 were not found).
  - Pune: helmet fine and waste fines (not found); open burning (seen only at second hand).
  - Ahmedabad: helmet fine and waste fines (official pages did not open or are still drafts).
- **Worded without an amount** because official sources differ or may be out of date: Delhi Metro spitting, Mumbai helmet,
  Mumbai waste burning, Hyderabad helmet.
- **State selector:** lessons list all 36 states and union territories. Six rules whose sources cover a whole state (Gujarat,
  Karnataka and Tamil Nadu) are also shown to learners outside the listed cities.
- **Watch:** Kolkata Municipal Corporation amounts rise every 1 April; firecracker orders change before each Diwali.

## 2026-12-30

- **Run:** started 21:52 IST, artifact updated 22:08 IST (within the 12-hour window). Scheduled run.
- **Checked:** 200 questions that rest on a law, rule or official guidance. 192 confirmed, 7 corrected, 1 not confirmed.
- **Laws and sources checked:** Motor Vehicles Act 1988, Central Motor Vehicles Rules 1989, Driving Regulations 2017, IRC road sign
  and signal codes, Railways Act 1989, Metro Railways Act 2002, Rights of Persons with Disabilities Act 2016, Solid Waste
  Management Rules 2026, Plastic, E-Waste and Battery Waste rules, Water Act 1974, Noise Pollution Rules 2000, Supreme Court
  firecracker orders, COTPA 2003 and the 2008 smoking rules, AMASR Act 1958, Prevention of Damage to Public Property Act 1984,
  Prevention of Cruelty to Animals Act 1960, Bharatiya Nyaya Sanhita 2023, Good Samaritan rules, National Building Construction
  Standards 2026, the Constitution, Representation of the People Act 1951, Conduct of Elections Rules 1961, Legal Metrology
  rules, Flag Code, National Anthem orders, RTI Act 2005, Prevention of Corruption Act 1988, Consumer Protection Act 2019,
  RBI, UPI, UIDAI, I4C and CERT-In guidance, and the national helplines.

### Changed (no answer index changed)

- **air.1.0** (which crackers are allowed): replaced the wrong option about joined crackers (laris). On 30 September 2026 the
  Supreme Court accepted a limited, conditional relaxation for "specified Next Generation Joined Green Crackers", so that
  option was no longer plainly wrong. It now reads "Any cracker, if it is burst in an open ground".
  https://api.sci.gov.in/supremecourt/2015/32461/32461_2015_3_23_74831_Order_30-Sep-2026.pdf
- **clean.3.0** (bin for a banana peel): source line only. Bin colours are in r.39(51), not r.5: "storage of wet waste shall
  be painted green".
  https://goaprintingpress.gov.in/downloads/2627/2627-11-SI-SUG-1.pdf
- **shared.3.3** (no-horn sign): the explanation said the 100 metres around hospitals, schools and courts are always silence
  zones. Since 2017 an area is not one "unless notified by the State Government". The source line cited a Schedule to the
  Driving Regulations 2017 that this run did not find; it now cites IRC:67, reg. 23 and r.3 of the Noise Rules.
  https://indiacode.gov.in/server/api/core/bitstreams/ffb429fe-5e48-4cb1-8d50-fec711d4a7e8/content
- **help.3.0** (exit sign), **help.3.1** (fire alarm call point), **help.3.3** (assembly point): source lines only. The
  National Building Code 2016 (SP 7:2016) was withdrawn on 30 April 2026 and replaced by SP 7:2026.
  https://egazette.gov.in/WriteReadData/2026/272177.pdf
  Exit signs are in Part F cl. 3.5.6.4 ("The colour of the exit signs should be green"); call points are mentioned in
  cl. 3.5.6.1 and alarms in cl. 4.9. No assembly point provision was found in Part F, so help.3.3 now cites good practice.
  https://dfes.goa.gov.in/wp-content/uploads/2026/05/sp7_2026_nbcs-212-1480.pdf
- **digital.0.1** (UPI PIN): the explanation no longer says that sending money always needs the PIN, because UPI now allows
  "payments through smartphone fingerprint or face unlock". The balance-check wording settled on 28 December is kept.
  https://www.pib.gov.in/PressReleasePage.aspx?PRID=2302664

### Not confirmed (left as written)

- **road.3.2** (no-parking sign): the app shows a black P struck out by a red bar. The official documents opened show the older
  blue disc with one red bar. The current code, IRC:67-2022, is a priced publication and its text was not available.

### Limits of this run

- npci.org.in refused automated access, so the UPI answers rest on RBI and PIB pages.
- India Code has moved to indiacode.gov.in and several consolidated Acts did not load there; copies on other government and
  court sites were used, some with earlier cut-off dates.
- transit.0.1 and transit.0.3, open since 28 December, are now supported by a Jharkhand Police page credited to MoRTH, not by
  a page on MoRTH's own site.

### Watch next run

- Motor Vehicles (Amendment) Bill 2026 (Bill 185): introduced on 28 December 2026 and sent to a Standing Committee; not law.
  If enacted, recheck road.0.5, road.2.3 and air.0.1. https://prsindia.org/billtrack/the-motor-vehicles-amendment-bill-2026
- Railways (Amendment) Bill 2026: passed by both Houses by 29 December 2026; no assent found. No change seen to the sections
  the app cites. https://prsindia.org/billtrack/the-railways-amendment-bill-2026
- Arjun Gopal firecracker case: further orders, including on barium, may affect air.1.0 and air.1.1.
- Press reports say UIDAI plans to stop hotels taking Aadhaar photocopies; no notified ban found (digital.1.6).

### Result

- Validator: VALID, 7 questions changed.
- Artifact updated: version `1798648690-7f3d` (content.js only).
- Backup: `backups/content-2026-12-30-run2152.js` (a backup with today's date already existed and was kept).

## 2026-12-28

- **Run:** started 14:08 IST, finished 14:25 IST (within the 12-hour window). Run by hand, not by the schedule.
- **Checked:** 139 questions that rest on a law, rule or official guidance. 134 confirmed, 2 outdated, 3 not confirmed.
- **Laws and sources checked:** Motor Vehicles Act 1988 (including the Jan Vishwas (Amendment of Provisions) Act 2026 changes),
  Central Motor Vehicles Rules 1989, Motor Vehicles (Driving) Regulations 2017, Railways Act 1989, Metro Railways (Operation
  and Maintenance) Act 2002, Rights of Persons with Disabilities Act 2016, Noise Pollution Rules 2000, Solid Waste Management
  Rules 2026, Plastic Waste and E-Waste rules, Water Act 1974, COTPA 2003, AMASR Act 1958, Prevention of Damage to Public
  Property Act 1984, Prevention of Cruelty to Animals Act 1960, Bharatiya Nyaya Sanhita 2023, Prevention of Corruption Act
  1988, Representation of the People Act 1951, Conduct of Elections Rules 1961, Flag Code of India 2002, RTI Act 2005,
  Consumer Protection Act 2019, Legal Metrology rules, the Constitution (Articles 51A and 326), and the national helplines
  and RBI, NPCI, UIDAI, I4C and CERT-In guidance the questions cite.

### Changed

- **help.1.2** (lifts in a fire): source line only. The National Building Code of India 2016 was withdrawn on 30 April 2026
  and replaced by the National Building Construction Standards 2026 (SP 7:2026); Part F cl. 4.2.2 says lifts
  "should not be considered as fire exits".
  https://egazette.gov.in/WriteReadData/2026/272177.pdf
- **digital.0.1** (UPI PIN to receive money): removed "or check your balance" from the explanation, which could not be
  confirmed. NPCI: "Only sending money requires UPI PIN". Answer unchanged.
  https://www.npci.org.in/uploads/BHIM_UPI_Guidelines_2026_012a0b1bce.pdf
- **citizen.1.1** (selfie in the voting compartment): source line only. Secrecy for voting by machine is rule 49M of the
  Conduct of Elections Rules 1961; rule 39 covers ballot papers. Answer unchanged.
  https://www.legislative.gov.in/static/uploads/2025/07/f7dc5e0686b1be5b478fdef741981e60.pdf

  **Later the same day:** the owner confirmed that checking a balance on UPI does need the PIN, so the clause was
  restored ("needed only to send money or check your balance, never to receive money"). Treat this as settled; do not
  remove it again for lack of a source. At the owner's request the statement itself was then reworded to test all
  three cases ("you enter your PIN to send money or to check your balance, but never to receive money"), so the
  answer is now True.

### Not confirmed (left as written)

- **transit.0.1** (use subways and foot overbridges): no central official page states it; only State police sites do.
  It asserts no legal fact or figure.
- **transit.0.3** (look right, left, right before crossing): no central official source gives the sequence. The keep-left
  rule it follows from is confirmed.

### Watch next run

- A news report of 25 December 2026 mentions a proposed Motor Vehicles Amendment Bill. No official text was found, so
  nothing was changed.

### Result

- Validator: VALID, 3 questions changed.
- Artifact updated: version `1798448049-519c` (content.js only).
- Backup: `backups/content-2026-12-28.js`.
