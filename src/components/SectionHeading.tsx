import { cn } from "@/lib/utils";

type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  children?: React.ReactNode;
};

export default function SectionHeading({ eyebrow, title, description, align = "left", className, children }: Props) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 md:flex-row md:items-end md:justify-between",
        align === "center" && "items-center text-center md:flex-col md:items-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
        )}
        <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">{title}</h2>
        {description && <p className="mt-3 text-muted-foreground sm:text-lg">{description}</p>}
      </div>
      {children}
    </div>
  );
}
