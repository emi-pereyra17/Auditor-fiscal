"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { obtenerGastosPorCategoria, obtenerGastosPorProveedor } from "@/lib/api";
import type { GastosPorCategoria, GastosPorProveedor } from "@/types";
import { TrendingUp, Building2 } from "lucide-react";
import { LoadingMessage } from "@/components/ui/spinner";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
  }).format(value);
}

export function DashboardContent() {
  const [porCategoria, setPorCategoria] = useState<GastosPorCategoria[]>([]);
  const [porProveedor, setPorProveedor] = useState<GastosPorProveedor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [cat, prov] = await Promise.all([
          obtenerGastosPorCategoria(),
          obtenerGastosPorProveedor(),
        ]);
        if (!cancelled) {
          setPorCategoria(cat);
          setPorProveedor(prov);
        }
      } catch {
        if (!cancelled) {
          setPorCategoria([]);
          setPorProveedor([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-l-4 border-l-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-base">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <TrendingUp className="h-5 w-5" />
              </span>
              Gastos por categoría
            </CardTitle>
          </CardHeader>
          <CardContent>
            <LoadingMessage message="Buscando datos…" />
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-emerald-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-base">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                <Building2 className="h-5 w-5" />
              </span>
              Gastos por proveedor
            </CardTitle>
          </CardHeader>
          <CardContent>
            <LoadingMessage message="Buscando datos…" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card className="border-l-4 border-l-primary">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-base">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <TrendingUp className="h-5 w-5" />
            </span>
            Gastos por categoría
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Total por categoría de gasto
          </p>
        </CardHeader>
        <CardContent>
          {porCategoria.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Sin datos. Suba facturas y valídelas en Auditoría.
            </p>
          ) : (
            <ul className="space-y-2">
              {porCategoria.map((item) => (
                <li
                  key={item.categoria}
                  className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2.5 text-sm transition-colors hover:border-primary/20 hover:bg-primary/5"
                >
                  <span className="font-medium text-foreground">
                    {item.categoria}
                  </span>
                  <span className="text-muted-foreground">
                    {formatCurrency(item.total)} · {item.cantidad} comp.
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
      <Card className="border-l-4 border-l-emerald-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-base">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <Building2 className="h-5 w-5" />
            </span>
            Gastos por proveedor
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Total por CUIT / razón social
          </p>
        </CardHeader>
        <CardContent>
          {porProveedor.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Sin datos. Suba facturas y valídelas en Auditoría.
            </p>
          ) : (
            <ul className="space-y-2">
              {porProveedor.map((item) => (
                <li
                  key={item.cuit}
                  className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2.5 text-sm transition-colors hover:border-emerald-200 hover:bg-emerald-500/5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {item.razonSocial}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      CUIT {item.cuit}
                    </p>
                  </div>
                  <span className="ml-2 shrink-0 text-muted-foreground">
                    {formatCurrency(item.total)} · {item.cantidad}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
