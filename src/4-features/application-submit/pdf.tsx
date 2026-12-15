import "server-only";

import path from "node:path";

import { Document, Font, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";

import { applicationSections, type ApplicationData, type Field } from "@/src/5-entities/application";
import { CURRENT_COMPETITION } from "@/src/5-entities/competition";
import { ORG } from "@/src/6-shared/config";

// Montserrat (sa ćirilicom) iz assets/pdf-fonts; next.config uključuje te fajlove u serversku funkciju.
const FONTS = path.join(process.cwd(), "assets", "pdf-fonts");
Font.register({
  family: "Montserrat",
  fonts: [
    { src: path.join(FONTS, "Montserrat_400Regular.ttf"), fontWeight: 400 },
    { src: path.join(FONTS, "Montserrat_600SemiBold.ttf"), fontWeight: 600 },
    { src: path.join(FONTS, "Montserrat_700Bold.ttf"), fontWeight: 700 },
    { src: path.join(FONTS, "Montserrat_800ExtraBold.ttf"), fontWeight: 800 },
  ],
});
Font.register({ family: "Oswald", src: path.join(FONTS, "Oswald_500Medium.ttf") });
// Bez deljenja reči crticama (ćirilica nema pravila za to u react-pdf).
Font.registerHyphenationCallback((word) => [word]);

const INK = "#111111";
const LINE = "#cfcfcf";

const s = StyleSheet.create({
  page: { paddingTop: 44, paddingBottom: 56, paddingHorizontal: 48, fontFamily: "Montserrat", fontSize: 9.5, color: INK, lineHeight: 1.45 },
  head: { flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 1.5, borderBottomColor: INK, paddingBottom: 10, marginBottom: 10 },
  org: { fontFamily: "Oswald", fontSize: 8.5, letterSpacing: 1.2 },
  title: { fontSize: 18, fontWeight: 800, marginTop: 4, lineHeight: 1.2 },
  sub: { fontSize: 8.5, marginTop: 3, lineHeight: 1.3 },
  meta: { fontSize: 8, textAlign: "right", lineHeight: 1.6 },
  idea: { fontSize: 10, marginBottom: 4, paddingHorizontal: 8 },
  sec: { backgroundColor: "#ececec", paddingVertical: 4, paddingHorizontal: 8, marginTop: 10, fontSize: 9, fontWeight: 700, textTransform: "uppercase" },
  field: { borderBottomWidth: 0.6, borderBottomColor: LINE, paddingVertical: 5, paddingHorizontal: 8 },
  label: { fontWeight: 700, fontSize: 8.8, marginBottom: 1.5 },
  empty: { color: "#8a8a8a" },
  checks: { flexDirection: "row", flexWrap: "wrap", marginTop: 1 },
  check: { flexDirection: "row", alignItems: "center", marginRight: 14, marginBottom: 2 },
  box: { width: 8, height: 8, borderWidth: 0.9, borderColor: INK, marginRight: 4, alignItems: "center", justifyContent: "center" },
  tick: { width: 4.4, height: 4.4, backgroundColor: INK },
  table: { borderWidth: 0.9, borderColor: INK, marginTop: 6 },
  tr: { flexDirection: "row", borderTopWidth: 0.6, borderTopColor: INK },
  thN: { width: 44, padding: 4, borderRightWidth: 0.6, borderRightColor: INK, fontWeight: 700 },
  thName: { flex: 1, padding: 4, borderRightWidth: 0.6, borderRightColor: INK, fontWeight: 700 },
  thAmount: { width: 110, padding: 4, textAlign: "right", fontWeight: 700 },
  note: { fontSize: 8, color: "#444444", marginTop: 6, paddingHorizontal: 8 },
  foot: { position: "absolute", bottom: 26, left: 48, right: 48, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: "#666666", borderTopWidth: 0.6, borderTopColor: LINE, paddingTop: 6 },
});

function FieldView({ field }: { field: Field }) {
  if (field.kind === "text") {
    return (
      // Kratak odgovor ostaje ceo na jednoj strani; dug sme da pređe na sledeću.
      <View style={s.field} wrap={field.value.length > 700}>
        <Text style={s.label} minPresenceAhead={30}>
          {field.label}
        </Text>
        <Text style={field.value ? undefined : s.empty}>{field.value || "—"}</Text>
      </View>
    );
  }
  if (field.kind === "checks") {
    return (
      <View style={s.field} wrap={false}>
        <Text style={s.label}>{field.label}</Text>
        <View style={s.checks}>
          {field.options.map((option) => (
            <View key={option.label} style={s.check}>
              <View style={s.box}>{option.checked ? <View style={s.tick} /> : null}</View>
              <Text>{option.label}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  }
  // Tabela ima 10 redova kao u Word formularu; prazni ostaju prazni.
  const rows = Array.from({ length: 10 }, (_, index) => field.rows[index]);
  return (
    <View wrap={false}>
      <View style={s.table}>
        <View style={[s.tr, { borderTopWidth: 0 }]}>
          <Text style={s.thN}>Р. бр.</Text>
          <Text style={s.thName}>ОПИС ТРОШКА</Text>
          <Text style={s.thAmount}>ИЗНОС У РСД</Text>
        </View>
        {rows.map((row, index) => (
          <View key={index} style={s.tr}>
            <Text style={[s.thN, { fontWeight: 400 }]}>{index + 1}.</Text>
            <Text style={[s.thName, { fontWeight: 400 }]}>{row?.name ?? " "}</Text>
            <Text style={[s.thAmount, { fontWeight: 400 }]}>{row?.price ?? " "}</Text>
          </View>
        ))}
        <View style={[s.tr, { borderTopWidth: 1.2 }]}>
          <Text style={s.thN}> </Text>
          <Text style={s.thName}>УКУПНО</Text>
          <Text style={s.thAmount}>{field.total}</Text>
        </View>
      </View>
      <Text style={s.note}>
        Грант износи од 50.000 до 110.000 РСД. Хонорари за активисте нису дозвољени.
      </Text>
    </View>
  );
}

function ApplicationPdf({ data, footer }: { data: ApplicationData; footer: string }) {
  const sections = applicationSections(data);
  return (
    <Document title={`Пријава – ${data.naziv || "идеја"}`} author={data.grupa || data.ime} creator={ORG.nameLatin} language="sr">
      <Page size="A4" style={s.page}>
        <View style={s.head}>
          <View>
            <Text style={s.org}>ЛОКАЛНА ФОНДАЦИЈА КРАГУЈЕВАЦ</Text>
            <Text style={s.title}>ПРИЈАВНИ ФОРМУЛАР</Text>
            <Text style={s.sub}>Трећи конкурс за креативне локалне пројекте</Text>
          </View>
          <Text style={s.meta}>
            {`Максимално ${new Intl.NumberFormat("sr-RS").format(CURRENT_COMPETITION.maxRsd)} РСД\nРок: 02.01.2027. у 18:00\n${CURRENT_COMPETITION.applyEmail}`}
          </Text>
        </View>
        <Text style={s.idea}>
          <Text style={{ fontWeight: 700 }}>Назив идеје: </Text>
          {data.naziv || "—"}
        </Text>
        {sections.map((section) => {
          const [first, ...rest] = section.fields;
          const firstIsLong = first.kind === "text" && first.value.length > 700;
          return (
            <View key={section.title}>
              {/* Naslov odeljka nikad ne ostaje sam na dnu strane. */}
              <View wrap={firstIsLong}>
                <Text style={s.sec} minPresenceAhead={60}>
                  {section.title}
                </Text>
                <FieldView field={first} />
              </View>
              {rest.map((field, index) => (
                <FieldView key={index} field={field} />
              ))}
            </View>
          );
        })}
        <View style={s.foot} fixed>
          <Text>{footer}</Text>
          <Text render={({ pageNumber, totalPages }) => `Страна ${pageNumber} од ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

/** Beogradsko vreme, npr. „28.12.2026. у 16:42“. */
function belgradeNow(): string {
  const parts = new Intl.DateTimeFormat("sr-RS", {
    timeZone: "Europe/Belgrade",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("day")}.${get("month")}.${get("year")}. у ${get("hour")}:${get("minute")}`;
}

/** PDF prijave. Nacrt (preuzimanje pre slanja) u podnožju to i kaže. */
export async function renderApplicationPdf(data: ApplicationData, { draft = false } = {}): Promise<Buffer> {
  const footer = draft
    ? `Нацрт пријаве, још није послат · ${belgradeNow()}`
    : `Пријава послата преко сајта lfkg.rs · ${belgradeNow()}`;
  return renderToBuffer(<ApplicationPdf data={data} footer={footer} />);
}
