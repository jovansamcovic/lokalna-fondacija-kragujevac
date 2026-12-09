import { AUTHOR } from "@/src/6-shared/config";

type Props = {
  className?: string;
  heartClassName?: string;
};

/** „Made with ♥ by Jovan Samčović“ */
export function MadeWithLove({ className = "", heartClassName = "" }: Props) {
  return (
    <span className={className}>
      Made with{" "}
      <span className={heartClassName} role="img" aria-label="love">
        ♥
      </span>{" "}
      by {AUTHOR}
    </span>
  );
}
