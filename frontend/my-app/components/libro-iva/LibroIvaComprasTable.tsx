"use client";

import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  type ColumnDef,
  type SortingState,
  flexRender,
} from "@tanstack/react-table";
import { useState } from "react";
import Link from "next/link";
import type { FilaLibroIvaCompras } from "@/types";
import { ChevronLeft, ChevronRight, Download, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 2,
  }).format(value);
}

const columns: ColumnDef<FilaLibroIvaCompras>[] = [
  {
    accessorKey: "fecha",
    header: "Fecha",
    cell: ({ getValue }) => String(getValue()).slice(0, 10),
  },
  {
    accessorKey: "tipoComprobante",
    header: "Tipo",
  },
  {
    accessorKey: "puntoVenta",
    header: "Pto. Vta.",
  },
  {
    accessorKey: "numeroComprobante",
    header: "Nº Comprobante",
  },
  {
    accessorKey: "cuitProveedor",
    header: "CUIT Proveedor",
  },
  {
    accessorKey: "razonSocialProveedor",
    header: "Razón Social",
    cell: ({ getValue }) => (
      <span className="max-w-[180px] truncate block" title={String(getValue())}>
        {String(getValue())}
      </span>
    ),
  },
  {
    accessorKey: "importeNetoGravado",
    header: "Neto gravado",
    cell: ({ getValue }) => formatCurrency(Number(getValue())),
    meta: { align: "right" },
  },
  {
    accessorKey: "importeIva",
    header: "IVA",
    cell: ({ getValue }) => formatCurrency(Number(getValue())),
    meta: { align: "right" },
  },
  {
    accessorKey: "importeNoGravado",
    header: "No gravado",
    cell: ({ getValue }) => formatCurrency(Number(getValue())),
    meta: { align: "right" },
  },
  {
    accessorKey: "importeTotal",
    header: "Total",
    cell: ({ getValue }) => formatCurrency(Number(getValue())),
    meta: { align: "right" },
  },
  {
    accessorKey: "cae",
    header: "CAE",
    cell: ({ getValue }) => (getValue() ? String(getValue()) : "—"),
  },
  {
    id: "ver",
    header: "",
    cell: ({ row }) => (
      <Link href={`/auditoria?id=${row.original.id}`}>
        <Button variant="ghost" size="sm" className="h-8 gap-1.5">
          <Eye className="h-4 w-4" />
          Ver
        </Button>
      </Link>
    ),
  },
];

interface LibroIvaComprasTableProps {
  data: FilaLibroIvaCompras[];
}

const PAGE_SIZE = 10;

export function LibroIvaComprasTable({ data }: LibroIvaComprasTableProps) {
  const [sorting, setSorting] = useState<SortingState>([{ id: "fecha", desc: false }]);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: PAGE_SIZE });

  const table = useReactTable({
    data,
    columns,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: (updater) => setPagination((prev) => updater(prev)),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: PAGE_SIZE } },
  });

  const exportCSV = () => {
    const dataColumns = columns.filter((c) => c.accessorKey) as ColumnDef<FilaLibroIvaCompras>[];
    const SEP = ",";
    const escape = (v: string) =>
      /[,\n"]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
    const headers = dataColumns.map((c) => escape(typeof c.header === "string" ? c.header : c.id ?? ""));
    const rows = data.map((row) =>
      dataColumns.map((col) => {
        const value = row[col.accessorKey as keyof FilaLibroIvaCompras];
        let raw: string;
        if (col.accessorKey === "cae") {
          raw = value !== undefined && value !== null && String(value).trim() !== "" ? "'" + String(value) : "";
        } else {
          raw = typeof value === "number" ? value.toFixed(2) : String(value ?? "");
        }
        return escape(raw);
      })
    );
    const body = [headers.join(SEP), ...rows.map((r) => r.join(SEP))].join("\r\n");
    const csv = "sep=,\r\n" + body;
    // Windows-1252 para que Excel (al abrir con codificación por defecto) muestre bien ñ, ó, ú, º, etc.
    const bytes = new Uint8Array([...csv].map((c) => (c.charCodeAt(0) <= 255 ? c.charCodeAt(0) : 63)));
    const blob = new Blob([bytes], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `libro-iva-compras-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="outline" onClick={exportCSV}>
          <Download className="h-4 w-4" />
          <span className="ml-2">Exportar CSV</span>
        </Button>
      </div>
      <div className="overflow-x-auto scrollbar-thin rounded-xl border border-border">
        <table className="w-full min-w-[900px] text-sm">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b border-border bg-primary/5">
                {hg.headers.map((h) => (
                  <th
                    key={h.id}
                    className={cn(
                      "px-4 py-3 text-left font-medium text-foreground",
                      (h.column.columnDef.meta as { align?: string })?.align === "right" &&
                        "text-right"
                    )}
                  >
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-border hover:bg-muted/30 transition-colors"
              >
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={cn(
                      "px-4 py-3 text-muted-foreground",
                      (cell.column.columnDef.meta as { align?: string })?.align === "right" &&
                        "text-right"
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Página {table.getState().pagination.pageIndex + 1} de {Math.max(1, table.getPageCount())}
          {data.length > 0 && (
            <span className="ml-2 text-muted-foreground/80">
              ({data.length} factura{data.length !== 1 ? "s" : ""})
            </span>
          )}
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
