import { AUTHOR_VIBER } from "@/src/6-shared/config";

type Props = {
  /** „Сајт израдио:“ */
  label: string;
  /** „Јован Самчовић“ (pismo stranice) */
  name: string;
  /** Opis linka za čitače ekrana. */
  linkLabel: string;
  className?: string;
};

/** „Sajt izradio: Jovan Samčović“; klik na ime otvara Viber chat sa autorom. */
export function AuthorCredit({ label, name, linkLabel, className = "" }: Props) {
  return (
    <span className={className}>
      {label}{" "}
      <a
        href={`viber://chat?number=${encodeURIComponent(AUTHOR_VIBER)}`}
        aria-label={`${name} – ${linkLabel}`}
        className="font-extrabold underline decoration-[1.5px] underline-offset-4 hover:text-cream"
      >
        {name}
      </a>
    </span>
  );
}
