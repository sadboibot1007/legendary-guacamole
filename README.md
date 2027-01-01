# Nagrik

A bite-sized lesson app for building civic sense and learning the everyday rules people in India are expected
to follow, for everyone's safety and peace of mind.

You travel a road of kilometre-stone lessons. Each lesson is seven to nine quick questions; every answer comes with the
rule, the human reason behind it, and the law or authority it rests on.

## What it covers

Eight stretches, 32 lessons, 238 questions:

1. On the road
2. On foot and in transit
3. Clean streets
4. Quiet and clean air
5. Shared spaces
6. Emergencies and helping
7. Digital good sense
8. Citizen's rights and duties

Question types: multiple choice, true or false, "what would you do?" scenarios, fill the blank, match the pairs,
put in order and tap the right picture. Three wrong answers ("challans") end a lesson; missed questions return in a revision round.
Points, stars, a daily goal and a day streak keep the habit going.

Each stretch ends with a picture lesson built on what people meet on the street: 82 drawings of road signs, signals,
bins, labels and screens, and 23 photographs taken in India.

Every lesson opens with the date its national rules were last verified and a state and city selector. It lists all 28 states
and 8 union territories. Pick yours to see a local rule, fine or helpline for that topic. Eight cities are covered so far: Ahmedabad, Bengaluru, Chennai, Delhi, Hyderabad,
Kolkata, Mumbai and Pune. Where no local rule could be confirmed on an official page, the app says so.

## Run it

There is no build step and no dependency to install. Serve the folder with any static web server:

```
python -m http.server 8765
```

Then open http://localhost:8765. Opening `index.html` straight from disk also works in most browsers.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page shell |
| `styles.css` | Styles, light and dark themes |
| `app.js` | Lesson path, quiz engine, progress |
| `content.js` | All lessons and questions |
| `local.js` | Cities and their local rules, each with an official source and the date it was verified |
| `visuals.js` | Drawings used by picture questions, as SVG |
| `photos.js` | Photograph descriptions, authors, licences and source links |
| `photos/` | The photographs |
| `tools/validate-content.js` | Checks the content, drawings and photo credits, and reports what changed |
| `law-updates.md` | Log of legal checks and corrections |
| `.claude/commands/update-laws.md` | Instructions for the weekly legal check, run with Claude Code |

Progress is saved in the browser's local storage. When the page runs as a Claude artifact it also saves to the
signed-in viewer's private record; on any other host that part is skipped.

## Editing content

`content.js` sets `window.NAGRIK_CONTENT = { units: [...] }`. Each unit has an `id`, `title`, `blurb` and
`lessons`; each lesson has a `title`, a `verified` date (YYYY-MM-DD), `questions` and, if some answers could not be
confirmed, `open` with their positions. A question has a `type`, `prompt`, `explain` and `source`,
plus:

- `mcq`: 4 `options`, `answer` is the index of the correct one
- `scenario`: 3 `options`, `answer`
- `fill`: a `prompt` with one `___`, 3 or 4 `options`, `answer`
- `tf`: `answer` is 0 for true, 1 for false
- `match`: 4 `pairs` of `{ left, right }`
- `order`: 4 `steps` in the correct order
- `pick`: 4 `options`, each the id of a drawing in `visuals.js`, `answer`

`mcq`, `scenario`, `fill` and `tf` questions can also show a picture: set `visual` to the id of a drawing or a photograph.

To add a photograph, save it as `photos/<id>.jpg`, with an id starting `photo-`, and add its `alt`, `img`, `author`,
`license`, `licenseUrl`, `sourceUrl`, `w` and `h` to `photos.js`. The validator accepts only Wikimedia Commons files that are
CC0, public domain, GODL-India, CC BY or CC BY-SA.

`local.js` sets `window.NAGRIK_LOCAL = { states: [...], cities: [...], notes: [...] }`. A note has a `city`, `unit`, `text`, `source`, `url`
and `verified` date. Add `statewide: true` when the rule covers the whole
state. There is at most one note per city and unit, and the link must be to an official site.

Saved progress is keyed by unit id and lesson position, so change questions in place; do not reorder or remove
questions or lessons. New questions can go at the end of a lesson. After any edit, run:

```
node tools/validate-content.js content.js
```

## Accuracy

The content summarises central laws and widely accepted good practice in India, checked against official sources
such as India Code, the e-Gazette, ministry sites and PIB. `law-updates.md` records what was checked, what
changed and what could not be confirmed. Fines and local rules differ between states and cities, and laws change.
This is a learning aid, not legal advice. The drawings are
simplified learning aids, not official artwork. If you spot an error, please open an issue with a link to the official
source.

## Photo credits

The photographs come from Wikimedia Commons and were resized. The app shows the same credits beside each photo.

| File | Author | Licence | Original |
| --- | --- | --- | --- |
| `photo-road-zebra-crossing.jpg` | SnapMeUp | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Adampakkam,_Chennai.jpg) |
| `photo-road-curve-sign.jpg` | Surajkumar9931 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Balutola_road_Sign_Board.jpg) |
| `photo-road-milestone.jpg` | YUVRAJ ANAND | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Milestone_on_Srinagar-Leh_Highway_%28NH1%29,_19_kms_before_Leh,_Ladakh.jpg) |
| `photo-transit-platform-doors.jpg` | DesiBoy101 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Automatic_doors_at_the_underground_section_of_Civil_Court_metro_station_in_Pune.jpg) |
| `photo-transit-station-tracks.jpg` | Dr. Chinchu C. | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Kovilpatti_railway_station.jpg) |
| `photo-transit-skywalk.jpg` | Nicholas (Nichalp) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bandra_Skywalk_1.jpg) |
| `photo-clean-two-bins.jpg` | Soumendra Kumar Sahoo | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Dustbins_in_Bhubaneswar.jpg) |
| `photo-clean-public-toilet.jpg` | Igor Zeiger | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Hyderabad_SulabhComplex.jpg) |
| `photo-clean-leaf-composter.jpg` | CDD India | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Garden_waste_composters,_Devanahalli,_Bengaluru,_India.jpg) |
| `photo-air-no-loud-music-board.jpg` | Christopher J. Fynn | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:No_Loud_Music_Allowed,_Namdroling.jpg) |
| `photo-air-hazy-road.jpg` | Sumita Roy Dutta | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Low_visibility_due_to_Smog_in_entry_of_Chelmsford_Road_New_Delhi_31st_Dec_2017_9AM_DSCN8819_1.jpg) |
| `photo-air-electric-bus.jpg` | Kool Nerd 123 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:DMRC_Electric_Feeder_Bus_-_Side_view.jpg) |
| `photo-shared-station-signs.jpg` | Editorq35 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:No_smoking,_no_spitting,_and_inflammatory_articles_prohibited_at_Varanasi_train_station.jpg) |
| `photo-shared-station-ramp.jpg` | Sindugab | [CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.en) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Wheelchair_Assistance_in_Railway_Junction_Trichy,Tamilnadu,_India.jpg) |
| `photo-help-ambulance-front.jpg` | UY Scuti | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:The_108_Ambulance.jpg) |
| `photo-help-fire-engine.jpg` | DiplomatTesterMan | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Delhi_Fire_Service_Basic_Fire_Truck.jpg) |
| `photo-help-fire-extinguisher.jpg` | Vinu Thomas from Bangalore, India | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:A_fire_extinguisher_in_Bangalore_in_2011.jpg) |
| `photo-help-lpg-cylinder.jpg` | Ks.mini | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:LPG_cylinder.jpg) |
| `photo-digital-atm-entrance.jpg` | ManoBV16 | [CC0](https://creativecommons.org/publicdomain/zero/1.0/deed.en) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bank_ATM.jpg) |
| `photo-citizen-ballot-unit.jpg` | Gpkp | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Science_Gallery_Bengaluru_%282025%29_81.jpg) |
| `photo-citizen-supreme-court.jpg` | Subhashish Panigrahi | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Supreme_Court_of_India.jpg) |
| `photo-citizen-canvassing-notice.jpg` | Photo by Ranjit Bhaskar for Al Jazeera English | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Canvassing_prohibited_near_polling_stations,_2009_elections_in_India.jpg) |
| `photo-citizen-inked-finger.jpg` | GaneshBhakt | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:FingerWithElectionInk_%28cropped%29.JPG) |

## Rights

The photographs in `photos/` are not covered by the notice below. Each stays under the licence listed for it in
[Photo credits](#photo-credits), and may be reused on that licence's terms.

Everything else: Copyright (c) 2026 Nagrik contributors. All rights reserved. The source is published for reading and
review; no licence to reuse, modify or redistribute it is granted.
