export function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <div className="grid gap-2">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="text-muted-foreground">{description} Segera hadir.</p>
    </div>
  );
}
