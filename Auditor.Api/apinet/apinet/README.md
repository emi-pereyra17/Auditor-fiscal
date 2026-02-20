# API Auditor Fiscal (.NET 9)

API REST para subida de facturas, listado de documentos y reportes (Libro IVA Compras, dashboards).

## Configuración local

El `appsettings.json` del repo solo tiene placeholders. Para ejecutar en local usa **User Secrets**:

```bash
cd Auditor.Api/apinet/apinet
dotnet user-secrets set "Supabase:Url" "https://TU_PROYECTO.supabase.co"
dotnet user-secrets set "Supabase:Key" "tu_anon_key"
dotnet user-secrets set "RabbitMQ:Url" "amqps://user:password@host/vhost"
```

Luego: `dotnet run` (puerto 5196 por defecto).
