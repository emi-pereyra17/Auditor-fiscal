# Auditor Fiscal IA – Frontend

Interfaz Next.js 14+ (App Router) para la plataforma SaaS de gestión de gastos y auditoría contable (PyMEs y contadores, Argentina).

## Stack

- **Next.js 16** (App Router) + TypeScript
- **Tailwind CSS** para estilos (paleta gris/blanco + acento índigo)
- **Componentes UI** tipo Shadcn (Button, Card, Input, Badge)
- **TanStack Table** en Libro IVA Compras
- **Lucide React** para iconos

## Estructura

```
app/
  layout.tsx          # Layout raíz + sidebar + header
  page.tsx            # Dashboard (gastos por categoría y proveedores)
  auditoria/          # Flujo de auditoría side-by-side
  libro-iva-compras/  # Libro IVA Compras (formato Argentina)
components/
  layout/             # AppSidebar, AppHeader
  ui/                 # Button, Card, Input, Badge
  dashboard/          # DashboardContent
  auditoria/           # SideBySideView, UploadFactura
  libro-iva/          # LibroIvaComprasTable
lib/
  api.ts              # Cliente API (backend .NET)
  utils.ts            # cn() para clases
types/
  index.ts            # Tipos (DocumentoAuditoria, MetadatosFactura, etc.)
```

## Cómo ejecutar

1. **Variables de entorno**  
   Copiar `.env.example` a `.env.local` y configurar la URL de la API .NET:

   ```bash
   cp .env.example .env.local
   # Editar NEXT_PUBLIC_API_URL si la API corre en otro puerto (por defecto: http://localhost:5196)
   ```

2. **Dependencias** (si faltan):

   ```bash
   npm install
   ```

3. **Desarrollo**:

   ```bash
   npm run dev
   ```

4. **Build**:

   ```bash
   npm run build
   npm start
   ```

## Integración con el backend

- **Subir factura**: `POST /api/Auditor/subir` (multipart/form-data).
- **Listar/actualizar documentos**: `GET /api/Auditor/documentos`, `PATCH /api/Auditor/documentos/{id}`.
- **Libro IVA y dashboards**: `GET /api/Reportes/libro-iva-compras`, `GET /api/Dashboard/gastos-por-categoria`, `GET /api/Dashboard/gastos-por-proveedor`.

El cliente en `lib/api.ts` usa por defecto `http://localhost:5196`; configurable con `NEXT_PUBLIC_API_URL`.

## Diseño

- Estilo **Enterprise SaaS** (minimalista, tipo Stripe/Mercury).
- Paleta: fondos grises claros, bordes suaves, acentos en índigo (`#4f46e5`).
- Sidebar fijo con navegación: Dashboard, Auditoría, Libro IVA Compras.
