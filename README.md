# lfkg.rs

Sajt Lokalne fondacije Kragujevac. 


- **Next.js 16** (App Router, `proxy.ts` umesto `middleware.ts`)
- **React 19**, **TypeScript**
- **next-intl 4**: ćirilica (podrazumevano, `/`) i latinica (`/lat/`)
- **Tailwind CSS 4**: boje i fontovi su teme u `app/globals.css`
- **Mapa**: [MapLibre GL](https://maplibre.org) sa besplatnim [OpenFreeMap](https://openfreemap.org) stilom „positron”. Ne treba ključ ni nalog. Ako se mapa ne učita za 10 sekundi, prikazuje se spisak mesta.
- **Fontovi**: Montserrat, Oswald i Marck Script, hostovani lokalno u `public/fonts` (ćirilica + latinica, bez zahteva ka Google-u)
- **qrcode**: NBS IPS QR kod za donaciju pravi se u pregledaču za izabrani iznos
- **Payload CMS 3**: projekti se dodaju i menjaju u admin panelu na `/admin`, u istoj Next aplikaciji. Baza je Postgres (Neon), fotografije su na Vercel Blob-u.

## Pokretanje

```bash
npm install
cp .env.example .env   # upisati DATABASE_URL i PAYLOAD_SECRET
npm run payload migrate  # napravi tabele u bazi
npm run seed           # jednom: 15 postojećih projekata (sa fotografijama sa starog lfkg.rs) u bazu
npm run assets         # jednom: konkursna dokumenta sa starog lfkg.rs
npm run dev            # http://localhost:3000, admin na http://localhost:3000/admin
npm run build
npm run lint
```

`npm run seed` i `npm run assets` treba pokrenuti **pre nego što se stari sajt ugasi**, jer
preuzimaju fotografije projekata i dokumenta trećeg konkursa (`public/dokumenta/konkurs-3/`).
Projekat bez fotografije prikazuje boju i redni broj, pa sajt radi i bez njih.

## Sadržaj (Payload CMS)

- **Admin**: `/admin`. Prvi nalog se pravi pri prvom otvaranju; ostale urednike dodaje se u *Urednici*.
- **Projekti** (`cms/collections/projects.ts`): naziv, ukratko, **dve naslovne** (desktop položena, mobilni uspravna), **galerija** (uspravne i položene izmešano), priča (rich text), tim, oblast, konkurs, mesto, tačka na mapi (lepi se iz Google mapa), link. Projekat se piše **ćirilicom**; latinica se pravi sama.
- **Šema baze** se menja samo migracijama (`push: false`), i kad se seed pokreće lokalno nad produkcionom bazom.
- **Nacrt / Objavljivanje**: sajt prikazuje samo objavljene projekte. Posle objave (ili brisanja) stranice se ponovo grade za nekoliko sekundi (`cms/hooks/revalidate.ts`), bez novog deploy-a. Novi projekat odmah dobija svoju stranicu, broji se na početnoj, na stranici Projekti i na Podrži, a filter dobija dugme za novi konkurs.
- **Fotografije** idu iz pregledača direktno u Vercel Blob (i one veće od 4,5 MB, sa telefona). Original se čuva kakav jeste; posetioci dobijaju smanjenu sliku preko `next/image`.
- **Promena šeme** (nova polja): izmeniti kolekciju, pa `npm run payload migrate:create ime-izmene` i `npm run generate` (tipovi i import mapa admina). Migracije se na Vercelu primenjuju same pri build-u (`npm run ci`, vidi `vercel.json`).

### Postavljanje na Vercel (jednom)

1. **Neon**: Vercel → Storage → Neon (integracija). Ona sama doda `DATABASE_URL` sa `sslmode=require`.
2. **Vercel → Storage → Blob**: napraviti store i povezati ga sa projektom (Vercel sam doda `BLOB_READ_WRITE_TOKEN`).
3. **Vercel → Settings → Environment Variables**: `PAYLOAD_SECRET` (`openssl rand -hex 32`).
4. Deploy. Build komanda je `npm run ci` (`vercel.json`): ukloni oznaku starog razvojnog režima ako postoji (`cms/scripts/clear-dev-push.ts`), primeni migracije, pa gradi sajt.
5. Lokalno, sa produkcionim `DATABASE_URL` i `BLOB_READ_WRITE_TOKEN` u `.env`: `npm run seed`.
6. Otvoriti `https://lfkg.rs/admin` i napraviti prvi nalog.

## Promenljive okruženja

| Promenljiva | Opis |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Pun URL sajta (kanonski linkovi, sitemap, deljenje). Podrazumevano `https://lfkg.rs`. |
| `NEXT_PUBLIC_GOOGLE_VERIFICATION` | Kod za Google Search Console (meta oznaka). |
| `DATABASE_URL` | Postgres (Neon) connection string, sa `sslmode=require`. Na Vercelu ga dodaje Neon integracija. Obavezno, i za build. |
| `PAYLOAD_SECRET` | Tajni ključ za Payload (sesije urednika). Obavezno. |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob za fotografije. Bez njega se fotografije čuvaju u lokalnom `media/` (samo za razvoj). |

## Stranice

| Ruta | Sadržaj |
| --- | --- |
| `/` | Čist tok bez skrolovanja, sedam koraka (ceo korak je uvek na ekranu): početak sa spomenikom „Prekinuti let” → ti doniraš → udvostručeno → ideje na mapi grada (OpenFreeMap) → dosad (zrna po konkursima, 16. otvoreno) → tvoj red → kontakt. Kroz korake vodi diskretna linija tačaka na dnu, dugme u koraku, točkić, tastatura i prevlačenje prstom. Footer naslovne je poslednji korak; prijatelji fondacije su samo tamo i u footeru ostalih stranica. |
| `/konkurs/` | Tekući konkurs: uslovi, koraci, dokumenta, info sesija, česta pitanja, prethodni konkursi |
| `/projekti/` | Velike fotografije svih objavljenih projekata (položene na računaru, uspravne na telefonu), filter po konkursu |
| `/projekti/[slug]/` | Bez headera: naslovna od ivice do ivice, priča, galerija kao u časopisu sa slajderom preko celog ekrana |
| `/mapa/` | Mapa svih projekata preko celog ekrana, filter po konkursu, kartica projekta na klik |
| `/projekti/[slug]/` | Priča o projektu (posebna stranica za svaki projekat, dobra za pretragu) |
| `/o-nama/` | Misija, vizija, vrednosti, oblasti, „Naš put“ |
| `/podrzi/` | Donacija: izbor iznosa → IPS QR kod, podaci za uplatu, gde ide novac, događaji, firme |

Sve isto postoji i na latinici pod `/lat/...`.

## Ćirilica i latinica

Tekst se piše **samo na ćirilici** (`messages/sr.json`, podaci u `src/5-entities` i projekti u Payload-u).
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
  (site)/[locale]/layout.tsx  header, footer, metadata, JSON-LD organizacije
  (site)/[locale]/page.tsx, konkurs/, projekti/, projekti/[slug]/, o-nama/, podrzi/
  (site)/fonts.css, globals.css
  (payload)/admin, api        Payload admin (/admin) i REST API (/api)
  robots.ts, sitemap.ts, manifest.ts
payload.config.ts             Payload: baza, kolekcije, Vercel Blob, srpski admin
cms/collections/              Projekti, Fotografije, Urednici
cms/hooks/revalidate.ts       osvežavanje sajta posle objave
cms/migrations/               migracije baze (Payload)
cms/seed/                     uvoz 15 projekata sa starog sajta (`npm run seed`)
proxy.ts                      next-intl rutiranje (ćirilica / latinica); /admin i /api preskače
messages/sr.json              SAV tekst sajta (ćirilica)
scripts/fetch-assets.mjs      preuzimanje konkursnih dokumenata sa starog sajta
src/
  2-pages/                    sastavljanje stranica
  3-widgets/donation          izbor iznosa + IPS QR kod (client)
  3-widgets/project-wall      zid polaroida sa filterom (client)
  3-widgets/home-story        naslovna kao tok bez skrola: koraci, linija tačaka, mapa (MapLibre + OpenFreeMap), kartica projekta (client)
  4-features/header, footer   footer: „Prijatelji fondacije“; „Made with ♥ by Jovan Samčović“ u posebnoj traci na samom dnu
  4-features/competition-note zakačena žuta cedulja sa odbrojavanjem
  4-features/project-card     polaroid
  5-entities/project          tip projekta; api/projects.ts čita objavljene projekte iz Payload-a
  5-entities/competition      tekući konkurs (rok, iznosi, dokumenta) i arhiva
  5-entities/friend           prijatelji fondacije
  6-shared/config/site.ts     kontakt, mreže, podaci za uplatu i IPS QR
  6-shared/lib/translit.ts    ćirilica → latinica
  6-shared/lib/seo.ts         metadata, hreflang, JSON-LD
  6-shared/ui/decor           mrlja, cvetić, zvezdica, strelice, čioda
```

<!-- ## Novi konkurs

U `src/5-entities/competition/index.ts` promeniti `CURRENT_COMPETITION` (broj, rok, iznose,
dokumenta), a prethodni dodati u `ARCHIVE`. Tekst naslova je u `messages/sr.json` (`Konkurs`, `Home`). -->

<!-- ## Pre objavljivanja: šta treba proveriti

- [ ] **Sedmi projekat prvog konkursa**: na starom sajtu nema spiska, pa je mural u Zorana Đinđića 6 stavljen u 1. konkurs. Proveriti.
- [ ] **Druga dva projekta drugog konkursa** („Društvene igre za mlade“ i „Dan udomljavanja“) nemaju vest ni fotografiju.
- [ ] **Podaci za uplatu**: preuzeti iz IPS QR koda sa lfkg.rs/donors (račun 340-0000100036683-70, primalac „Lokalna fondacija KG“, šifra 287). Skenirati novi QR jednom bankarskom aplikacijom pre objave.
- [ ] **Prijatelji fondacije** (`src/5-entities/friend`): dopuniti, dodati linkove ili logotipe.
- [ ] **Logo**: u `public/brand/` je PNG izrezan iz objave; zameniti originalnim SVG-om ako postoji.
- [ ] **Koordinate projekata** (*Tačka na mapi* u adminu): Bubanjska česma i „Objektivno” su na obali jezera Bubanj, mural kod Zorana Đinđića 6, školsko dvorište kod OŠ „Jovan Popović” (Kralja Milana IV 14), a Šljivovac i Drača u centru sela. Česmu i mural proveriti na licu mesta i po potrebi pomeriti za nekoliko desetina metara. Projekti bez mesta (ceo grad, Rudnik, Kancelarija za mlade) nemaju pin.
- [ ] **Info sesija 23. decembra**: kad se zna mesto i vreme, upisati ih u `messages/sr.json` (`Konkurs.info`). -->
