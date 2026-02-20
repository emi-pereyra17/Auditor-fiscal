# Auditor Fiscal IA

Proyecto de **portfolio**: aplicación de auditoría contable para PyMEs y contadores (Argentina). Permite subir facturas y tickets (imagen/PDF), extraer datos con IA (Mistral/Pixtral) y gestionar Libro IVA Compras.

## Stack

| Capa        | Tecnología |
|------------|------------|
| **Frontend** | Next.js 16 (App Router), TypeScript, Tailwind CSS |
| **API**      | .NET 9, ASP.NET Core, OpenAPI |
| **Worker**   | Python, RabbitMQ (pika), Mistral AI |
| **Datos**    | Supabase (Storage + PostgreSQL) |

## Arquitectura

```
[Frontend Next.js]  →  [API .NET]  →  [Supabase Storage]
        ↓                    ↓
        │              [RabbitMQ]
        │                    ↓
        │             [Worker Python]
        │                    ↓
        │              Mistral AI (OCR + razonamiento)
        │                    ↓
        └────────────  [Supabase DB]  ← metadatos de facturas
```

- El usuario sube una factura desde el frontend; la API la guarda en Supabase Storage y publica un evento en RabbitMQ.
- El Worker consume la cola, descarga la imagen, la analiza con Mistral (visión + corrección) y persiste los metadatos en Supabase.
- El frontend lista documentos, permite validar/editar datos y consulta Libro IVA Compras y dashboards.

## Requisitos

- **Node.js** 18+ (frontend)
- **.NET 9** (API)
- **Python 3.11+** (Worker)
- Cuentas: [Supabase](https://supabase.com), [RabbitMQ](https://www.cloudamqp.com) (o propio), [Mistral AI](https://console.mistral.ai)

## Configuración (sin secretos en el repo)

Las credenciales **no** van en el repositorio. Configurar por entorno:

### API (.NET)

En la carpeta `Auditor.Api/apinet/apinet/`:

- **User Secrets** (recomendado en desarrollo):
  ```bash
  dotnet user-secrets set "Supabase:Url" "https://TU_PROYECTO.supabase.co"
  dotnet user-secrets set "Supabase:Key" "tu_anon_key"
  dotnet user-secrets set "RabbitMQ:Url" "amqps://user:password@host/vhost"
  ```
- O editar `appsettings.json` solo en tu máquina (el archivo en el repo tiene placeholders).

### Worker (Python)

En `Auditor.Worker/`:

```bash
cp .env.example .env
# Editar .env con tus valores: RABBITMQ_URL, SUPABASE_URL, SUPABASE_KEY, MISTRAL_API_KEY
```

### Frontend

En `frontend/my-app/`:

```bash
cp .env.example .env.local
# Opcional: NEXT_PUBLIC_API_URL=http://localhost:5196 (por defecto ya usa 5196)
```

## Cómo ejecutar

1. **Supabase**: crear proyecto, bucket para facturas y tabla según `Auditor.Worker/supabase_auditoria_facturas.sql`.
2. **API**: `cd Auditor.Api/apinet/apinet && dotnet run` (puerto 5196).
3. **Worker**: `cd Auditor.Worker && pip install -r requirements.txt && python main.py`.
4. **Frontend**: `cd frontend/my-app && npm install && npm run dev` (puerto 3000).

En Windows puedes usar **`run-backends.bat`** en la raíz para abrir API, Worker y Frontend en tres ventanas.

## Estructura del repo

```
Auditor.Api/apinet/apinet/    # API .NET (Controllers, Services, Data)
Auditor.Worker/               # Consumidor RabbitMQ + Mistral (Python)
frontend/my-app/              # Next.js (App Router, componentes, lib/api.ts)
```

## Licencia

Proyecto de portfolio; uso según criterio del autor.
