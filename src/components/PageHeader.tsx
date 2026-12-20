export default function PageHeader({
  eyebrow,
  title,
  description,
  children,
  compact = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>}
        <h1 className={compact ? "mt-1 text-3xl font-semibold" : "mt-2 text-4xl font-semibold sm:text-5xl"}>{title}</h1>
        {description && <p className={compact ? "mt-2 max-w-2xl text-muted-foreground" : "mt-3 max-w-2xl text-lg text-muted-foreground"}>{description}</p>}
      </div>
      {children}
    </div>
  );
}
