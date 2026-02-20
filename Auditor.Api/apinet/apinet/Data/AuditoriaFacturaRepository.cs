using System.Net.Http.Json;
using apinet.Models;
using apinet.Repositories;
using Supabase;
using Supabase.Postgrest;

namespace apinet.Data;

public class AuditoriaFacturaRepository : IAuditoriaFacturaRepository
{
    private readonly Supabase.Client _client;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly string _supabaseUrl;
    private readonly string _supabaseKey;

    public AuditoriaFacturaRepository(Supabase.Client client, IHttpClientFactory httpClientFactory, IConfiguration configuration)
    {
        _client = client;
        _httpClientFactory = httpClientFactory;
        _supabaseUrl = configuration["Supabase:Url"]?.TrimEnd('/') ?? "";
        _supabaseKey = configuration["Supabase:Key"] ?? "";
    }

    public async Task<IReadOnlyList<AuditoriaFactura>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var response = await _client
            .From<AuditoriaFactura>()
            .Order("procesado_el", Constants.Ordering.Descending)
            .Get(cancellationToken);
        return response.Models;
    }

    public async Task<AuditoriaFactura?> GetByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        var response = await _client
            .From<AuditoriaFactura>()
            .Filter("id", Constants.Operator.Equals, id.ToString())
            .Limit(1)
            .Get(cancellationToken);
        return response.Models.FirstOrDefault();
    }

    public async Task UpdateAsync(AuditoriaFactura entity, CancellationToken cancellationToken = default)
    {
        var payload = new Dictionary<string, object?>
        {
            ["tipo_comprobante"] = entity.TipoComprobante,
            ["punto_venta"] = entity.PuntoVenta,
            ["numero_comprobante"] = entity.NumeroComprobante,
            ["fecha_emision"] = entity.FechaEmision?.ToString("O"),
            ["fecha"] = entity.Fecha?.ToString("O"),
            ["cuit"] = entity.Cuit,
            ["razon_social"] = entity.RazonSocial,
            ["cae"] = entity.Cae,
            ["vencimiento_cae"] = entity.VencimientoCae?.ToString("O"),
            ["subtotal"] = entity.Subtotal,
            ["otros_tributos"] = entity.OtrosTributos,
            ["impuestos"] = entity.Impuestos,
            ["total"] = entity.Total,
            ["categoria"] = entity.Categoria
        };

        var url = $"{_supabaseUrl}/rest/v1/auditoria_facturas?id=eq.{entity.Id}";
        using var request = new HttpRequestMessage(HttpMethod.Patch, url);
        request.Headers.Add("apikey", _supabaseKey);
        request.Headers.Add("Authorization", "Bearer " + _supabaseKey);
        request.Headers.Add("Prefer", "return=minimal");
        request.Content = JsonContent.Create(payload);

        var httpClient = _httpClientFactory.CreateClient();
        var response = await httpClient.SendAsync(request, cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            var body = await response.Content.ReadAsStringAsync(cancellationToken);
            throw new HttpRequestException(
                $"PATCH auditoria_facturas falló: {response.StatusCode}. {body}");
        }
    }
}
