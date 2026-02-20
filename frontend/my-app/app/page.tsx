import { DashboardContent } from "@/components/dashboard/DashboardContent";

export default function Home() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Dashboard
        </h1>
        <p className="mt-1 text-muted-foreground">
          Resumen de gastos por categoría y proveedores.
        </p>
        <div className="mt-3 h-1 w-12 rounded-full bg-primary/60" aria-hidden />
      </div>
      <DashboardContent />
    </div>
  );
}
