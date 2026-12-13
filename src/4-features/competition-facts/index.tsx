import { DaysLeft } from "@/src/6-shared/ui/countdown";

type Row = { label: string; text: string };

type Props = {
  title: string;
  rows: Row[];
  untilLabel: string;
  deadlineLabel: string;
  deadline: string;
};

/** Uslovi konkursa u jednoj čistoj kartici, sa odbrojavanjem do roka. */
export function CompetitionFacts({ title, rows, untilLabel, deadlineLabel, deadline }: Props) {
  return (
    <div className="ui-card w-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 font-alt text-[22px] font-extrabold">{title}</p>
        <span className="inline-flex items-center gap-2 rounded-[2px] bg-sun px-3.5 py-1.5 text-[13px] font-extrabold">
          <span className="h-2 w-2 rounded-full bg-[#4f9a5a]" aria-hidden="true" />
          <DaysLeft deadline={deadline} />
        </span>
      </div>
      <dl className="m-0 mt-5 divide-y divide-indigo/10">
        {rows.map((row) => (
          <div key={row.label} className="grid gap-1 py-3.5 sm:grid-cols-[110px_1fr] sm:gap-4">
            <dt className="ui-kicker m-0 pt-0.5 text-[13px]">{row.label}</dt>
            <dd className="m-0 text-[16px] leading-snug font-semibold">{row.text}</dd>
          </div>
        ))}
        <div className="grid gap-1 py-3.5 sm:grid-cols-[110px_1fr] sm:gap-4">
          <dt className="ui-kicker m-0 pt-1 text-[13px]">{untilLabel}</dt>
          <dd className="ui-num m-0 text-[28px]">{deadlineLabel}</dd>
        </div>
      </dl>
    </div>
  );
}
