import type { Section } from "@/src/5-entities/application";

type Props = {
  ideaTitle: string;
  sections: Section[];
  editLabel: string;
  onEdit: (step: number) => void;
};

/**
 * Pregled PDF-a pre slanja: isti odeljci i redosled kao PDF (applicationSections),
 * na „papiru“, sa dugmetom „Измени“ uz svaki odeljak.
 */
export function ApplicationPreview({ ideaTitle, sections, editLabel, onEdit }: Props) {
  return (
    <div className="bg-[#dcd9e6] p-2.5 sm:p-5">
      <div className="mx-auto flex max-w-[640px] flex-col gap-1.5 bg-white px-4 pt-5 pb-7 text-[#111] shadow-[0_18px_30px_-24px_rgba(36,22,110,0.6)] sm:px-8 sm:pt-8">
        <div className="flex flex-col items-center gap-0.5 border-b-2 border-[#111] pb-3 text-center">
          <span className="font-cond text-[10px] tracking-[0.12em]">ЛОКАЛНА ФОНДАЦИЈА КРАГУЈЕВАЦ</span>
          <span className="text-[17px] font-extrabold sm:text-[20px]">ПРИЈАВНИ ФОРМУЛАР</span>
          <span className="text-[10px] sm:text-[11px]">Трећи конкурс · максимално 110.000 РСД · рок 02.01.2027. у 18:00</span>
        </div>
        <p className="m-0 px-1.5 pt-2 text-[11px] sm:text-[12px]">
          <b>Назив идеје:</b> {ideaTitle || "—"}
        </p>
        {sections.map((section) => (
          <div key={section.title}>
            <div className="mt-2 flex items-center justify-between gap-2 bg-[#ececec] py-0.5 pr-1 pl-2">
              <span className="text-[10px] font-bold uppercase sm:text-[11px]">{section.title}</span>
              <button
                type="button"
                onClick={() => onEdit(section.step)}
                className="min-h-9 shrink-0 px-1.5 text-[12px] font-bold text-indigo underline underline-offset-3"
              >
                {editLabel}
              </button>
            </div>
            {section.fields.map((field, index) => {
              if (field.kind === "budget") {
                return (
                  <div key={index} className="mt-1.5 grid grid-cols-[26px_minmax(0,1fr)_78px] border border-[#111] text-[10.5px] sm:text-[11.5px]">
                    <span className="border-r border-[#111] px-1 py-1 font-bold">#</span>
                    <span className="border-r border-[#111] px-1.5 py-1 font-bold">ОПИС ТРОШКА</span>
                    <span className="px-1.5 py-1 text-right font-bold">ИЗНОС</span>
                    {field.rows.map((row) => (
                      <div key={row.n} className="contents">
                        <span className="border-t border-r border-[#111] px-1 py-1">{row.n}.</span>
                        <span className="border-t border-r border-[#111] px-1.5 py-1">{row.name}</span>
                        <span className="border-t border-[#111] px-1.5 py-1 text-right">{row.price}</span>
                      </div>
                    ))}
                    <span className="border-t-2 border-r border-[#111] px-1 py-1" />
                    <span className="border-t-2 border-r border-[#111] px-1.5 py-1 font-bold">УКУПНО</span>
                    <span className="border-t-2 border-[#111] px-1.5 py-1 text-right font-bold">{field.total}</span>
                  </div>
                );
              }
              return (
                <div key={index} className="flex flex-col gap-0.5 border-b border-[#ddd] px-1.5 py-1.5 text-[10.5px] leading-[1.45] sm:text-[11.5px]">
                  <span className="font-bold">{field.label}</span>
                  {field.kind === "text" ? (
                    <span className={field.value ? "whitespace-pre-line" : "text-[#6b6b6b] italic"}>{field.value || "Није попуњено"}</span>
                  ) : (
                    <span className="flex flex-wrap gap-x-3.5 gap-y-0.5">
                      {field.options.map((option) => (
                        <span key={option.label} className="inline-flex items-center gap-1">
                          <span className="grid h-2.5 w-2.5 place-items-center border border-[#111]" aria-hidden="true">
                            {option.checked ? <span className="h-1.5 w-1.5 bg-[#111]" /> : null}
                          </span>
                          <span className={option.checked ? "font-semibold" : undefined}>
                            {option.label}
                            {option.checked ? <span className="sr-only"> (изабрано)</span> : null}
                          </span>
                        </span>
                      ))}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
