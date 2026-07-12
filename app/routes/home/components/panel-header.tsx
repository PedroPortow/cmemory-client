interface PanelHeaderProps {
  title: string;
  hint?: string;
}

export function PanelHeader({ title, hint }: PanelHeaderProps) {
  return (
    <div className="flex items-center gap-2 border-b px-3 py-2">
      <span className="text-xs tracking-widest text-primary">{title}</span>
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </div>
  );
}
