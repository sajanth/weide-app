<p align="center">
  <img src="docs/icon-192.png" width="120" alt="Weide app icon: a smiling cow on a green hill">
</p>

<h1 align="center">Weide</h1>

<p align="center">
  A playful pocket guide to Swiss animal-welfare labels for shopping at Coop, Migros and specialty stores.<br>
  Pick an animal, and a little 3D pasture shows how animals under each label actually live.
</p>

<p align="center">
  <b>100% coded with Claude Opus 5.5</b>: the 3D world, the UI, the research and this README.
</p>

<p align="center">
  <a href="../../releases/tag/latest"><b>Download the latest APK</b></a>
</p>

---

<p align="center">
  <img src="docs/screenshots/01-rind.png" width="200" alt="Beef: alpine meadow with cows and the tier list">
  <img src="docs/screenshots/03-schwein.png" width="200" alt="Pork: cozy farm with pigs, mud and hay">
  <img src="docs/screenshots/04-schwein-drinnen.png" width="200" alt="Pork, tier C: pigs crowded in an indoor shed">
</p>
<p align="center">
  <img src="docs/screenshots/05-poulet-detail.png" width="200" alt="Chicken: detail card for Coop Naturafarm">
  <img src="docs/screenshots/06-eier.png" width="200" alt="Eggs: hen yard with nests">
  <img src="docs/screenshots/02-liste-gross.png" width="200" alt="Scrolling the list makes it take over the screen">
</p>

## What it does

Standing in front of the meat shelf, it is hard to tell whether "Naturafarm", "IP-Suisse" or "Bio" is the kinder choice, and the answer depends on the animal. Weide answers that in a few taps.

- **Six animals:** Rind (beef), Milch (milk), Kalb (veal), Schwein (pork), Poulet (chicken) and Eier (eggs). Each one re-sorts every label into its tier for that animal.
- **Four tiers as places to live:** S *Offene Weide* (open meadow), A *Weide mit Unterstand* (pasture with shelter), B *Stall mit Auslauf* (barn with a yard) and C *Nur drinnen* (indoors).
- **A 3D world per animal:** an alpine meadow for beef, a dairy pasture, mothers with calves, a cozy farm with mud and hay for pigs, a farmyard with a coop, and a hen yard with nests. Tap a tier or a label and the world changes: the fence closes in, a barn appears, or the herd ends up in a crowded, dim shed.
- **Search that understands nicknames:** "Knospe", "bud", "Marienkäfer", "TerraSuisse", "Bio 365" and more.
- **Shop filter:** Coop, Migros or specialty shops.
- **Label cards:** key rules, the catch, the tier for every animal, where to buy it, and the STS points from a perfect score.
- **Honest badges:** *Falle* (trap) for labels that sound better than they are, *Im Wandel* (changing) for labels being reworked, and *Nicht bewertet* (not rated) where the tier is an estimate.
- **Offline:** everything, fonts included, ships inside the app.

The UI is in Swiss Standard German (with "ss" instead of "ß").

## How the data was built

All tiers come from public sources, checked on **5 December 2026**. The data lives in one file, [`src/data.js`](src/data.js).

### 1. One independent rating as the backbone

The tiers follow the **[STS-Label-Kompass](https://sts-label-kompass.ch/label-produkt-suchen/)** by Schweizer Tierschutz STS (Swiss Animal Protection), launched in July 2026. STS rates every label separately for each animal, against up to 100 requirements in 14 criteria (housing, outdoor access, pasture, breeding, transport, slaughter and more), weighting pasture and light more heavily. See their [methodology](https://sts-label-kompass.ch/ueber-sts-label-kompass/methodik/).

| App tier | Place in the app | STS rating |
| --- | --- | --- |
| S | Offene Weide | Sehr gut: highly recommended |
| A | Weide mit Unterstand | Gut: recommended |
| B | Stall mit Auslauf | Ausreichend: minimum met |
| C | Nur drinnen | Unbefriedigend: STS advises against it |

Where STS publishes "points to the best rating" for a product, the app shows them, so labels in the same tier can still be compared (for example Bio Suisse pork at 17 points against IP-Suisse pork at 23).

### 2. Fact-checking every rule on the cards

Every number on a card was checked against a primary source, and anything that could not be verified was left out. Some findings that surprise people:

- **KAGfreiland caps laying-hen flocks at 2,000, not 500.** The 500 limit applies to its broiler flocks ([KAGfreiland rules 2024](https://www.bioaktuell.ch/fileadmin/documents/ba/Bioregelwerk-2025/deutsch/3_Weitere_Label/KAG_Richtlinien_2024_de.pdf)).
- **Bio Suisse cattle now eat at least 95% roughage**, up from 90% ([FiBL requirements 2026](https://www.bioaktuell.ch/fileadmin/documents/ba/Bioregelwerk-2026/deutsch/4_Merkblaetter/1132-anforderungen-kurzfassung.pdf)).
- **Bio Suisse is S only for chicken and eggs.** STS rates it "good" (A) for pork, beef, veal and milk, mainly because of pasture and feeding space.
- **Coop Naturafarm chicken and eggs are S**, level with Bio Suisse.
- **Migros Optigal** is switching to a slower-growing breed and IP-Suisse rules by the end of 2027, still without outdoor access ([cash.ch, Sep 2026](https://www.cash.ch/news/migros-stellt-optigal-poulets-auf-langsam-wachsende-rasse-um-965858)).

### 3. Key facts and their sources

| Fact | Source |
| --- | --- |
| Bio Suisse broilers live at least 63 days, conventional ones about 34 to 36 | [FiBL](https://www.fibl.org/fileadmin/documents/shop/1288-pouletmast.pdf), [cash.ch](https://www.cash.ch/news/migros-stellt-optigal-poulets-auf-langsam-wachsende-rasse-um-965858) |
| Bio Suisse: at most 2,000 hens per barn, at least 5 m² of pasture each | [FiBL 2026](https://www.bioaktuell.ch/fileadmin/documents/ba/Bioregelwerk-2026/deutsch/4_Merkblaetter/1132-anforderungen-kurzfassung.pdf), [FiBL laying hens](https://www.fibl.org/fileadmin/documents/shop/1357-legehennen.pdf) |
| Bio Suisse: no sow crates, piglets nurse at least 42 days | [FiBL sows](https://www.fibl.org/fileadmin/documents/shop/1234-zuchtsauen.pdf), [FiBL 2026](https://www.bioaktuell.ch/fileadmin/documents/ba/Bioregelwerk-2026/deutsch/4_Merkblaetter/1132-anforderungen-kurzfassung.pdf) |
| No male chicks killed after hatching in Switzerland since 1 Jan 2026 | [SRF](https://www.srf.ch/news/schweiz/schweizer-legehennen-kein-kuekentoeten-mehr-betriebe-ziehen-erste-zwischenbilanz) |
| Legal maximum of 18,000 laying hens per farm | [Höchstbestandesverordnung](https://www.admin.ch/opc/de/classified-compilation/20130227/201601010000/916.344.pdf) |
| Animal transport: 6 h driving, 8 h in total | [BLV](https://www.blv.admin.ch/dam/de/sd-web/prjzlxDGNguC/fachinformation-15.5-de.pdf) |
| Over 40% of Swiss pigs have no outdoor access | [Beobachter, citing STS](https://www.beobachter.ch/ernahrung/fleisch-essen-welche-tierwohl-label-gut-sind) |
| Natura-Beef calves stay with their mothers for about 10 months | [Mutterkuh Schweiz](https://www.mutterkuh.ch/en/natura-beef) |
| Swiss Migros Bio carries the Knospe; imports follow EU organic rules | [Migros](https://corporate.migros.ch/en/news/migros-focuses-on-swiss-organic-farming) |
| Coop Bio 365 is an organic line without the Knospe | [Blick](https://www.blick.ch/wirtschaft/konkurrenz-fuer-discounter-migros-und-coop-lancieren-billig-bio-ganz-still-und-leise-id20569530.html) |
| Coop "Mit Wintergarten" chicken is BTS housing with daylight, not outdoors | [Tages-Anzeiger, Dec 2025](https://www.tierimrecht.org/documents/12452/Tages-Anzeiger-2025-12-05-Coop-verkauft-neu-Pouletfleisch-mit-der-Aufschrift-Wintergarten.pdf) |
| Painful procedures without anaesthesia must be declared since July 2025 | [swissinfo](https://www.swissinfo.ch/eng/food-supply-chains/animal-suffering-to-be-declared-on-food-labels-from-july/89451200) |
| M-Check animal-welfare stars: 3 stars = Swiss legal minimum | [BFH](https://www.bfh.ch/de/aktuell/news/2022/das-tierwohl-im-fokus/) |
| EU organic allows up to 4,800 broilers per house compartment | [EU 2020/464 Art. 15](https://gesetze.legal/eu/vo_eu_2020_464/15) |

### 4. Known gaps

- STS had not rated every label for every animal yet. Where a rating is missing, the label is left out for that animal, except **organic without the Knospe**, which is shown as B with a *Nicht bewertet* badge, based on STS advice that EU organic sits above Suisse Garantie.
- Labels and retailer lines change often. Please re-check the tiers against the STS-Label-Kompass at least every six months and update `CHECKED_ON` in `src/data.js`.

> Weide is an independent hobby project. It is not affiliated with Schweizer Tierschutz STS, Coop, Migros or any label organisation. When in doubt, check the pack.

## How it is built

| Part | Tech |
| --- | --- |
| 3D pasture | [Three.js](https://threejs.org): low-poly animals built from primitives, per-animal themes, tier enclosures, walk/graze/peck animations |
| UI | Vanilla JS and CSS overlay; the list grows as you scroll and shrinks back when the pasture changes |
| Build | [Vite](https://vitejs.dev) |
| Android | [Capacitor](https://capacitorjs.com), built by GitHub Actions |
| Fonts | Fredoka and Nunito via [Fontsource](https://fontsource.org), bundled for offline use |

```
src/data.js     labels, tiers per animal, rules, caveats, sources
src/scene.js    Three.js world: themes, animals, props, tier enclosures
src/main.js     UI: animal picker, search, shop filter, tier zones, label card
src/style.css   styles and animations
public/icon.svg app icon
android/        Capacitor Android project
```

## Run it

```bash
npm install
npm run dev
```

## Build the APK

Every push to `main` builds a debug APK with GitHub Actions and publishes it as the [latest release](../../releases/tag/latest).

To build locally, you need Node 22, JDK 21 and the Android SDK:

```bash
npm install
npx vite build
npx cap sync android
cd android && ./gradlew assembleDebug
# android/app/build/outputs/apk/debug/app-debug.apk
```

## Contributing

Spotted an outdated tier or a new label? Open an issue with a link to the STS-Label-Kompass page or the label's own rules.

## License

[MIT](LICENSE). Label data comes from the public sources linked above; the ratings belong to Schweizer Tierschutz STS.
