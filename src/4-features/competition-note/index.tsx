import { DaysLeft } from "@/src/6-shared/ui/countdown";
import { Pin } from "@/src/6-shared/ui/decor";

type Row = { tag: string; color: string; text: string };

type Props = {
  title: string;
  rows: Row[];
  untilTag: string;
  deadlineLabel: string;
  deadline: string;
};

/** Zakačena žuta cedulja sa uslovima konkursa i nalepnicom koja odbrojava dane. */
export function CompetitionNote({ title, rows, untilTag, deadlineLabel, deadline }: Props) {
  return (
    <div className="relative mx-auto w-full max-w-[460px] pt-6">
      <div className="absolute -top-2 -left-3 z-10 grid h-[120px] w-[120px] -rotate-[10deg] sm:h-[150px] sm:w-[150px] place-items-center rounded-full bg-leaf p-4 text-center sm:-left-8">
        <DaysLeft deadline={deadline} className="cond text-[24px] leading-[1.05] sm:text-[30px]" />
      </div>
      <article className="relative rotate-2 border-[1.5px] border-indigo bg-sun px-9 pt-14 pb-9 shadow-[0_18px_30px_-18px_rgba(36,22,110,0.45)]">
        <Pin className="absolute -top-6 right-7 w-14" />
        <h2 className="m-0 mb-6 pl-20 text-right font-alt text-[26px] font-extrabold sm:pl-0">{title}</h2>
        <dl className="m-0 flex flex-col gap-5">
          {rows.map((row) => (
            <div key={row.tag}>
              <dt className={`tag ${row.color}`}>{row.tag}</dt>
              <dd className="m-0 mt-2.5 border-t-2 border-indigo pt-2.5 text-[17px] leading-[1.45] font-semibold">{row.text}</dd>
            </div>
          ))}
          <div>
            <dt className="tag bg-cream">{untilTag}</dt>
            <dd className="cond m-0 mt-2.5 border-t-2 border-indigo pt-3 text-[38px]">{deadlineLabel}</dd>
          </div>
        </dl>
      </article>
    </div>
  );
}
