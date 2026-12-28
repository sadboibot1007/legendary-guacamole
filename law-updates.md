# Nagrik law updates

Newest first. Written by the `/update-laws` command.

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
