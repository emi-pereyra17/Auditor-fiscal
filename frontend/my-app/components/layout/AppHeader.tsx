"use client";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-white/80 px-8 shadow-sm backdrop-blur-md">
      <div className="flex items-center gap-4">
        <h1 className="text-sm font-medium text-muted-foreground">
          Gestión de gastos y auditoría contable
        </h1>
      </div>
    </header>
  );
}
