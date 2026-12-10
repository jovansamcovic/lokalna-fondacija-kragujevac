# lfkg.rs

Sajt Lokalne fondacije Kragujevac. 


- **Next.js 16** (App Router, `proxy.ts` umesto `middleware.ts`)
- **React 19**, **TypeScript**
- **next-intl 4**: ćirilica (podrazumevano, `/`) i latinica (`/lat/`)
- **Tailwind CSS 4**: boje i fontovi su teme u `app/globals.css`
- **Fontovi**: Montserrat, Oswald i Marck Script, hostovani lokalno u `public/fonts` (ćirilica + latinica, bez zahteva ka Google-u)
- **qrcode**: NBS IPS QR kod za donaciju pravi se u pregledaču za izabrani iznos

## Pokretanje

```bash
npm install
npm run assets  # jednom: fotografije projekata i konkursna dokumenta sa starog lfkg.rs
npm run dev     # http://localhost:3000
npm run build
npm run lint
```

`npm run assets` mora da se pokrene **pre nego što se stari sajt ugasi**, jer preuzima
fotografije (`public/projekti/`) i dokumenta trećeg konkursa (`public/dokumenta/konkurs-3/`).
Dok fotografija ne postoji, kartica projekta prikazuje boju i broj, pa sajt radi i bez njih.

## Promenljive okruženja

| Promenljiva | Opis |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Pun URL sajta (kanonski linkovi, sitemap, deljenje). Podrazumevano `https://lfkg.rs`. |
| `NEXT_PUBLIC_GOOGLE_VERIFICATION` | Kod za Google Search Console (meta oznaka). |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Ključ za Maps JavaScript API (mapa projekata na naslovnoj). U Google Cloud konzoli ograničiti ga na `lfkg.rs/*` i `*.vercel.app/*`. Bez ključa se umesto mape prikazuje spisak mesta. |
| `NEXT_PUBLIC_GOOGLE_MAP_ID` | Map ID iz Google Cloud konzole (Map Management). Potreban za markere; bez njega se koristi Google-ov `DEMO_MAP_ID`, dovoljan za razvoj. |

## Stranice

| Ruta | Sadržaj |
| --- | --- |
| `/` | Tura bez skrola u šest stanica: spomenik „Prekinuti let” → ti doniraš → ×2 → projekti na Google mapi → krug solidarnosti (ogrlica projekata, dva zatvorena konkursa i treći otvoren) → tvoj red. Kroz stanice vodi desna ivica ekrana (na telefonu kosi pojas na dnu), a tu su i linija stanica, tastatura, prevlačenje prstom i točkić. Prijatelji fondacije su u traci na dnu; footer se na naslovnoj ne prikazuje, kontakt je na poslednjoj stanici. |
| `/konkurs/` | Tekući konkurs: uslovi, koraci, dokumenta, info sesija, česta pitanja, prethodni konkursi |
| `/projekti/` | Zid polaroida sa svih 15 projekata, filter po konkursu |
| `/projekti/[slug]/` | Priča o projektu (posebna stranica za svaki projekat, dobra za pretragu) |
| `/o-nama/` | Misija, vizija, vrednosti, oblasti, „Naš put“ |
| `/podrzi/` | Donacija: izbor iznosa → IPS QR kod, podaci za uplatu, gde ide novac, događaji, firme |

Sve isto postoji i na latinici pod `/lat/...`.

## Ćirilica i latinica

Tekst se piše **samo na ćirilici** (`messages/sr.json` i podaci u `src/5-entities`).
Latinična verzija se pravi automatski (`src/6-shared/lib/translit.ts`). Latinične reči
(KG Brewery, mejlovi, linkovi) ostaju netaknute.

## SEO

- Naslovi i opisi svake stranice sadrže „Lokalna fondacija Kragujevac“, „Kragujevac“, „donacije / doniraj“ i „konkurs“, na oba pisma.
- `hreflang` sr-Cyrl / sr-Latn / x-default na svakoj stranici; obe verzije su u `sitemap.xml`.
- Strukturirani podaci: `NGO` (organizacija, na svim stranicama), `DonateAction` (/podrzi), `FAQPage` (/konkurs), `Article` + `BreadcrumbList` (svaki projekat).
- Open Graph slika `public/og-image.png` (1200 × 630) za deljenje na mrežama.
- **Stare adrese** (`/about`, `/mission`, `/donors`, `/competition/...`, `/news/...`) trajno (308) vode na nove, da se ne izgube linkovi i pozicije (`next.config.ts`).
- Posle objave: dodati sajt u Google Search Console, poslati `https://lfkg.rs/sitemap.xml`, i u Google Business profil upisati lfkg.rs.

## Struktura (FSD)

```
app/
  [locale]/layout.tsx         header, footer, metadata, JSON-LD organizacije
  [locale]/page.tsx, konkurs/, projekti/, projekti/[slug]/, o-nama/, podrzi/
  robots.ts, sitemap.ts, manifest.ts, fonts.css, globals.css
proxy.ts                      next-intl rutiranje (ćirilica / latinica)
messages/sr.json              SAV tekst sajta (ćirilica)
scripts/fetch-assets.mjs      preuzimanje fotografija i dokumenata sa starog sajta
src/
  2-pages/                    sastavljanje stranica
  3-widgets/donation          izbor iznosa + IPS QR kod (client)
  3-widgets/project-wall      zid polaroida sa filterom (client)
  3-widgets/home-story        naslovna kao tura bez skrola: stanice, navigacija (ivica ekrana, linija), Google mapa, krug solidarnosti (client)
  4-features/header, footer   footer: „Prijatelji fondacije“ i Made with ♥ by Jovan Samčović
  4-features/competition-note zakačena žuta cedulja sa odbrojavanjem
  4-features/project-card     polaroid
  5-entities/project          15 projekata (tekst skraćen sa lfkg.rs/news)
  5-entities/competition      tekući konkurs (rok, iznosi, dokumenta) i arhiva
  5-entities/friend           prijatelji fondacije
  6-shared/config/site.ts     kontakt, mreže, podaci za uplatu i IPS QR
  6-shared/lib/translit.ts    ćirilica → latinica
  6-shared/lib/seo.ts         metadata, hreflang, JSON-LD
  6-shared/ui/decor           mrlja, cvetić, zvezdica, strelice, čioda
```

## Novi konkurs

U `src/5-entities/competition/index.ts` promeniti `CURRENT_COMPETITION` (broj, rok, iznose,
dokumenta), a prethodni dodati u `ARCHIVE`. Tekst naslova je u `messages/sr.json` (`Konkurs`, `Home`).

## Pre objavljivanja: šta treba proveriti

- [ ] **Sedmi projekat prvog konkursa**: na starom sajtu nema spiska, pa je mural u Zorana Đinđića 6 stavljen u 1. konkurs. Proveriti.
- [ ] **Druga dva projekta drugog konkursa** („Društvene igre za mlade“ i „Dan udomljavanja“) nemaju vest ni fotografiju.
- [ ] **Podaci za uplatu**: preuzeti iz IPS QR koda sa lfkg.rs/donors (račun 340-0000100036683-70, primalac „Lokalna fondacija KG“, šifra 287). Skenirati novi QR jednom bankarskom aplikacijom pre objave.
- [ ] **Prijatelji fondacije** (`src/5-entities/friend`): dopuniti, dodati linkove ili logotipe.
- [ ] **Logo**: u `public/brand/` je PNG izrezan iz objave; zameniti originalnim SVG-om ako postoji.
- [ ] **Koordinate projekata** (`position` u `src/5-entities/project/model/projects.ts`): za Šumarice i Bubanj su upisani orijentiri (spomen-park, jezero Bubanj), a mural je u centru grada. Zameniti tačnim adresama. Projekti bez mesta (ceo grad, Rudnik, Kancelarija za mlade) su ispod mape kao dugmići.
- [ ] **Google mape**: napraviti ključ i Map ID, upisati ih u Vercel (Environment Variables) i ponovo objaviti.
- [ ] **Info sesija 23. decembra**: kad se zna mesto i vreme, upisati ih u `messages/sr.json` (`Konkurs.info`).
