"use client";

import { useState, type ReactNode } from "react";

import {
  AGES,
  COST_KINDS,
  EMPTY_MEMBER,
  formatRsd,
  GENDERS,
  itemTotal,
  JOB_KINDS,
  MAX_BUDGET_ROWS,
  MAX_MEMBERS,
  MONTHS,
  teamStats,
  ADULT,
  type ApplicationData,
  type BudgetItem,
  type Member,
  type PlanStep,
} from "@/src/5-entities/application";

import { Chip, INPUT } from "./controls";

type Tx = (text: string) => string;

/** Boje kartica u krug, kao na sajtu (sunce, peri, list, narandžasta). */
const COLORS = ["bg-sun", "bg-peri", "bg-leaf", "bg-orange"] as const;

const FIELD = "flex flex-col gap-2";
const SMALL_LABEL = "text-[14px] font-semibold text-indigo-700";
const DONE =
  "inline-flex min-h-11 items-center rounded-[2px] bg-indigo px-5 text-[15px] font-extrabold text-cream hover:bg-indigo-700";
const LINK = "min-h-10 text-[14px] font-bold underline underline-offset-4";
const ADD_CARD =
  "flex min-h-14 items-center justify-center rounded-[2px] text-[16px] font-extrabold shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.3)] hover:shadow-[inset_0_0_0_2px_var(--color-indigo)]";

/** Zajednička kartica: zaglavlje (krug + naslov + podnaslov) i, kad je otvorena, polja. */
function Card({
  badge,
  color,
  title,
  sub,
  right,
  open,
  onToggle,
  onRemove,
  canRemove,
  tx,
  children,
}: {
  badge: ReactNode;
  color: string;
  title: string;
  sub: string;
  right?: ReactNode;
  open: boolean;
  onToggle: () => void;
  onRemove: () => void;
  canRemove: boolean;
  tx: Tx;
  children: ReactNode;
}) {
  return (
    <div
      className={[
        "flex flex-col gap-4 rounded-[2px] bg-[#fffdf6] p-4",
        open ? "shadow-[inset_0_0_0_2px_var(--color-indigo)]" : "shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.14)]",
      ].join(" ")}
    >
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 text-left">
        <span className={`${color} grid h-11 w-11 shrink-0 place-items-center rounded-full font-cond text-[18px] font-bold`}>{badge}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[16px] font-extrabold">{title}</span>
          <span className="block truncate text-[14px] text-indigo-700">{sub}</span>
        </span>
        {right}
        <span className="shrink-0 text-[14px] font-bold underline underline-offset-4">{open ? tx("Скупи") : tx("Измени")}</span>
      </button>
      {open && (
        <>
          {children}
          <div className="flex items-center justify-between gap-3">
            {canRemove ? (
              <button type="button" onClick={onRemove} className={`${LINK} text-[#b4441f]`}>
                {tx("Уклони")}
              </button>
            ) : (
              <span />
            )}
            <button type="button" onClick={onToggle} className={DONE}>
              {tx("Готово")} ✓
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function ChipRow<T extends string>({
  options,
  isOn,
  onPick,
  tx,
  label,
}: {
  options: readonly T[];
  isOn: (option: T) => boolean;
  onPick: (option: T) => void;
  tx: Tx;
  label: string;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={tx(label)}>
      {options.map((option) => (
        <Chip key={option} small selected={isOn(option)} onClick={() => onPick(option)}>
          {tx(option)}
        </Chip>
      ))}
    </div>
  );
}

const replace = <T,>(list: T[], index: number, patch: Partial<T>) => list.map((item, i) => (i === index ? { ...item, ...patch } : item));
const toggleIn = (list: string[], value: string) => (list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);

/** Prva kartica koja još nije popunjena se otvara sama. */
const firstOpen = <T,>(list: T[], isDone: (item: T) => boolean) => Math.max(0, list.findIndex((item) => !isDone(item)));

// ————————————————————————————————————————————————
// PLAN
// ————————————————————————————————————————————————

const EMPTY_STEP: PlanStep = { title: "", desc: "", months: [] };

export function PlanCards({ plan, onChange, tx }: { plan: PlanStep[]; onChange: (plan: PlanStep[]) => void; tx: Tx }) {
  const [open, setOpen] = useState(() => firstOpen(plan, (s) => !!(s.title && s.desc && s.months.length)));
  const set = (index: number, patch: Partial<PlanStep>) => onChange(replace(plan, index, patch));

  return (
    <div className="flex flex-col">
      {plan.map((step, index) => (
        <div key={index} className="flex gap-3">
          {/* Vremenska linija */}
          <div className="flex w-3 shrink-0 flex-col items-center pt-6" aria-hidden="true">
            <span className="h-3 w-3 rounded-full bg-indigo" />
            <span className="w-[2px] flex-1 bg-indigo/20" />
          </div>
          <div className="mb-3 min-w-0 flex-1">
            <Card
              tx={tx}
              badge={index + 1}
              color={COLORS[index % 4]}
              title={step.title.trim() || tx(`Корак ${index + 1}`)}
              sub={step.months.length ? tx(step.months.join(" – ")) : tx("Додирни да попуниш")}
              open={open === index}
              onToggle={() => setOpen(open === index ? -1 : index)}
              canRemove={plan.length > 1}
              onRemove={() => {
                onChange(plan.filter((_, i) => i !== index));
                setOpen(-1);
              }}
            >
              <label className={FIELD}>
                <span className={SMALL_LABEL}>{tx("Шта радите? (кратко)")}</span>
                <input
                  className={`${INPUT} w-full`}
                  placeholder={tx(["Нпр. Купујемо саднице и материјал", "Нпр. Садимо са комшијама", "Нпр. Правимо клупе"][index] ?? "Нпр. Отварамо уређено двориште")}
                  value={step.title}
                  onChange={(e) => set(index, { title: e.target.value })}
                />
              </label>
              <label className={FIELD}>
                <span className={SMALL_LABEL}>{tx("Опиши мало више")}</span>
                <textarea
                  className={`${INPUT} w-full resize-y leading-[1.5]`}
                  rows={4}
                  placeholder={tx("Ко долази, где, шта вам треба тог дана и шта ће бити готово после…")}
                  value={step.desc}
                  onChange={(e) => set(index, { desc: e.target.value })}
                />
              </label>
              <div className={FIELD}>
                <span className={SMALL_LABEL}>{tx("Када? (може више месеци)")}</span>
                <ChipRow
                  tx={tx}
                  label="Месеци"
                  options={MONTHS}
                  isOn={(m) => step.months.includes(m)}
                  onPick={(m) => set(index, { months: MONTHS.filter((x) => toggleIn(step.months, m).includes(x)) })}
                />
              </div>
            </Card>
          </div>
        </div>
      ))}
      {plan.length < 12 && (
        <button
          type="button"
          className={`${ADD_CARD} ml-6`}
          onClick={() => {
            onChange([...plan, EMPTY_STEP]);
            setOpen(plan.length);
          }}
        >
          + {tx("Додај следећи корак")}
        </button>
      )}
    </div>
  );
}

// ————————————————————————————————————————————————
// BUDŽET
// ————————————————————————————————————————————————

const EMPTY_ITEM: BudgetItem = { cat: "", name: "", why: "", qty: 1, price: 0 };
const COST_COLOR: Record<string, string> = {
  Материјал: "bg-sun",
  Алат: "bg-peri",
  Штампа: "bg-leaf",
  Превоз: "bg-orange",
  "Храна и пиће": "bg-sun",
  Услуга: "bg-peri",
  "Нешто друго": "bg-fog",
};

export function BudgetCards({ budget, onChange, tx }: { budget: BudgetItem[]; onChange: (budget: BudgetItem[]) => void; tx: Tx }) {
  const [open, setOpen] = useState(() => firstOpen(budget, (b) => !!(b.cat && b.name && b.why && itemTotal(b))));
  const set = (index: number, patch: Partial<BudgetItem>) => onChange(replace(budget, index, patch));

  return (
    <div className="flex flex-col gap-3">
      {budget.map((item, index) => {
        const total = itemTotal(item);
        return (
          <Card
            key={index}
            tx={tx}
            badge={index + 1}
            color={COST_COLOR[item.cat] ?? "bg-fog"}
            title={item.name.trim() || tx(`Трошак ${index + 1}`)}
            sub={
              [item.cat && tx(item.cat), item.price ? `${item.qty} × ${formatRsd(item.price)} ${tx("дин.")}` : ""].filter(Boolean).join(" · ") ||
              tx("Додирни да попуниш")
            }
            right={<span className="shrink-0 font-cond text-[20px] font-semibold whitespace-nowrap">{formatRsd(total)}</span>}
            open={open === index}
            onToggle={() => setOpen(open === index ? -1 : index)}
            canRemove={budget.length > 1}
            onRemove={() => {
              onChange(budget.filter((_, i) => i !== index));
              setOpen(-1);
            }}
          >
            <div className={FIELD}>
              <span className={SMALL_LABEL}>{tx("Шта је то?")}</span>
              <ChipRow tx={tx} label="Врста трошка" options={COST_KINDS} isOn={(c) => item.cat === c} onPick={(c) => set(index, { cat: c })} />
            </div>
            <label className={FIELD}>
              <span className={SMALL_LABEL}>{tx("Назив")}</span>
              <input className={`${INPUT} w-full`} placeholder={tx("Нпр. Саднице липе")} value={item.name} onChange={(e) => set(index, { name: e.target.value })} />
            </label>
            <label className={FIELD}>
              <span className={SMALL_LABEL}>{tx("За шта вам треба?")}</span>
              <textarea
                className={`${INPUT} w-full resize-y leading-[1.5]`}
                rows={2}
                placeholder={tx("Нпр. садимо их уз ограду, да лети има хлада")}
                value={item.why}
                onChange={(e) => set(index, { why: e.target.value })}
              />
            </label>
            <div className="flex items-end gap-2">
              <div className={FIELD}>
                <span className={SMALL_LABEL}>{tx("Колико?")}</span>
                <div className="flex h-[52px] items-center rounded-[2px] bg-[#fffdf6] shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.22)]">
                  <button type="button" aria-label={tx("Мање")} className="h-full w-11 text-[22px] font-extrabold" onClick={() => set(index, { qty: Math.max(1, item.qty - 1) })}>
                    −
                  </button>
                  <span className="w-9 text-center text-[17px] font-bold" aria-live="polite">
                    {item.qty}
                  </span>
                  <button type="button" aria-label={tx("Више")} className="h-full w-11 text-[22px] font-extrabold" onClick={() => set(index, { qty: Math.min(9999, item.qty + 1) })}>
                    +
                  </button>
                </div>
              </div>
              <span className="pb-3.5 text-[17px] font-bold" aria-hidden="true">
                ×
              </span>
              <label className={`${FIELD} min-w-0 flex-1`}>
                <span className={SMALL_LABEL}>{tx("Цена једног (дин.)")}</span>
                <input
                  className={`${INPUT} w-full text-right`}
                  inputMode="numeric"
                  placeholder="5.000"
                  value={item.price ? formatRsd(item.price) : ""}
                  onChange={(e) => set(index, { price: Math.min(9_999_999, Number(e.target.value.replace(/\D/g, "")) || 0) })}
                />
              </label>
            </div>
            <p className="m-0 border-t-[1.5px] border-dashed border-indigo/25 pt-3 text-right text-[15px] font-extrabold">
              = {formatRsd(total)} {tx("дин.")}
            </p>
          </Card>
        );
      })}
      {budget.length < MAX_BUDGET_ROWS && (
        <button
          type="button"
          className={`${ADD_CARD} w-full`}
          onClick={() => {
            onChange([...budget, EMPTY_ITEM]);
            setOpen(budget.length);
          }}
        >
          + {tx(`Додај трошак (још ${MAX_BUDGET_ROWS - budget.length})`)}
        </button>
      )}
    </div>
  );
}

// ————————————————————————————————————————————————
// TIM
// ————————————————————————————————————————————————

export function TeamCards({ data, onChange, tx }: { data: ApplicationData; onChange: (members: Member[]) => void; tx: Tx }) {
  const members = data.members;
  const [open, setOpen] = useState(() => firstOpen(members, (m) => !!(m.name && m.age && m.gender && m.jobKind)));
  const set = (index: number, patch: Partial<Member>) => onChange(replace(members, index, patch));
  const stats = teamStats(data);

  return (
    <div className="flex flex-col gap-3">
      {/* Brojevi se računaju sami iz kartica. */}
      <div className="flex flex-wrap gap-2" aria-live="polite">
        <span className="bg-indigo px-3 py-1.5 text-[14px] font-extrabold text-cream">{tx(`${stats.count} ${stats.count === 1 ? "члан" : "члана"}`)}</span>
        <span className={`px-3 py-1.5 text-[14px] font-extrabold ${stats.adults ? "bg-leaf" : "bg-sun"}`}>
          {stats.adults ? `✓ ${tx(`${stats.adults} пунолетна`)}` : `! ${tx("Нема пунолетне особе")}`}
        </span>
        <span className="bg-[#ecebf5] px-3 py-1.5 text-[14px] font-bold">{tx(`${stats.women} ж · ${stats.men} м`)}</span>
      </div>

      {members.map((member, index) => {
        const name = member.name.trim();
        return (
          <Card
            key={index}
            tx={tx}
            badge={name ? name.slice(0, 1).toUpperCase() : index + 1}
            color={COLORS[index % 4]}
            title={name || tx(`Члан ${index + 1}`)}
            sub={[member.age, member.job.trim() || (member.jobKind && tx(member.jobKind))].filter(Boolean).join(" · ") || tx("Додирни да попуниш")}
            open={open === index}
            onToggle={() => setOpen(open === index ? -1 : index)}
            canRemove={members.length > 1}
            onRemove={() => {
              onChange(members.filter((_, i) => i !== index));
              setOpen(-1);
            }}
          >
            <label className={FIELD}>
              <span className={SMALL_LABEL}>{tx("Име")}</span>
              <input
                className={`${INPUT} w-full`}
                autoComplete="off"
                placeholder={tx(["Нпр. Марија", "Нпр. Лука", "Нпр. Ана"][index % 3])}
                value={member.name}
                onChange={(e) => set(index, { name: e.target.value })}
              />
            </label>
            <div className={FIELD}>
              <span className={SMALL_LABEL}>{tx("Узраст")}</span>
              <ChipRow tx={tx} label="Узраст" options={AGES} isOn={(a) => member.age === a} onPick={(a) => set(index, { age: a })} />
            </div>
            <div className={FIELD}>
              <span className={SMALL_LABEL}>{tx("Пол")}</span>
              <ChipRow tx={tx} label="Пол" options={GENDERS} isOn={(g) => member.gender === g} onPick={(g) => set(index, { gender: g })} />
            </div>
            <div className={FIELD}>
              <span className={SMALL_LABEL}>{tx("Чиме се бави?")}</span>
              <ChipRow tx={tx} label="Чиме се бави" options={JOB_KINDS} isOn={(j) => member.jobKind === j} onPick={(j) => set(index, { jobKind: j })} />
              <input
                className={`${INPUT} w-full`}
                aria-label={tx("Занимање или школа")}
                placeholder={tx(member.jobKind === JOB_KINDS[0] ? "Школа и разред, нпр. ОШ „Станислав Сремчевић“, 6. разред" : "Занимање, нпр. учитељица, столар")}
                value={member.job}
                onChange={(e) => set(index, { job: e.target.value })}
              />
            </div>
            <label className={FIELD}>
              <span className={SMALL_LABEL}>{tx("Шта ради у пројекту? (није обавезно)")}</span>
              <input
                className={`${INPUT} w-full`}
                placeholder={tx(member.age === ADULT ? "Нпр. одговорна за пројекат и новац" : "Нпр. прави плакате")}
                value={member.role}
                onChange={(e) => set(index, { role: e.target.value })}
              />
            </label>
          </Card>
        );
      })}

      {members.length < MAX_MEMBERS && (
        <button
          type="button"
          className={`${ADD_CARD} w-full`}
          onClick={() => {
            onChange([...members, EMPTY_MEMBER]);
            setOpen(members.length);
          }}
        >
          + {tx("Додај члана тима")}
        </button>
      )}
      <p className="m-0 text-[14px] text-indigo-700">{tx("Бар један члан мора имати 18+. Пунолетна особа је одговорна за пројекат.")}</p>
    </div>
  );
}
