using apinet.DTOs;
using apinet.Models;
using apinet.Repositories;

namespace apinet.Services;

public class AuditoriaFacturaService : IAuditoriaFacturaService
{
    private readonly IAuditoriaFacturaRepository _repository;

    public AuditoriaFacturaService(IAuditoriaFacturaRepository repository)
    {
        _repository = repository;
    }

    public async Task<IReadOnlyList<DocumentoAuditoriaDto>> ListarDocumentosAsync(CancellationToken cancellationToken = default)
    {
        var list = await _repository.GetAllAsync(cancellationToken);
        return list.Select(f => f.ToDocumentoAuditoriaDto()).ToList();
    }

    public async Task<DocumentoAuditoriaDto?> ObtenerDocumentoPorIdAsync(string id, CancellationToken cancellationToken = default)
    {
        if (!long.TryParse(id, out var pk))
            return null;
        var entity = await _repository.GetByIdAsync(pk, cancellationToken);
        return entity?.ToDocumentoAuditoriaDto();
    }

    public async Task ActualizarMetadatosAsync(string documentoId, MetadatosFacturaDto metadatos, CancellationToken cancellationToken = default)
    {
        if (!long.TryParse(documentoId, out var pk))
            throw new ArgumentException("Id de documento inválido.", nameof(documentoId));
        var entity = await _repository.GetByIdAsync(pk, cancellationToken)
            ?? throw new InvalidOperationException("Documento no encontrado.");
        AuditoriaFacturaMapper.ApplyMetadatos(entity, metadatos);
        await _repository.UpdateAsync(entity, cancellationToken);
    }

    public async Task<IReadOnlyList<FilaLibroIvaComprasDto>> ObtenerLibroIvaComprasAsync(DateTime? desde, DateTime? hasta, CancellationToken cancellationToken = default)
    {
        var list = await _repository.GetAllAsync(cancellationToken);
        var query = list.AsEnumerable();
        if (desde.HasValue)
            query = query.Where(f => (f.FechaEmision ?? f.Fecha) >= desde.Value);
        if (hasta.HasValue)
        {
            var hastaEnd = hasta.Value.Date.AddDays(1);
            query = query.Where(f => (f.FechaEmision ?? f.Fecha) < hastaEnd);
        }
        return query.OrderBy(f => f.FechaEmision ?? f.Fecha).Select(f => f.ToFilaLibroIvaComprasDto()).ToList();
    }

    public async Task<IReadOnlyList<GastosPorCategoriaDto>> ObtenerGastosPorCategoriaAsync(CancellationToken cancellationToken = default)
    {
        var list = await _repository.GetAllAsync(cancellationToken);
        var agrupado = list
            .GroupBy(f => string.IsNullOrWhiteSpace(f.Categoria) ? "Sin categoría" : f.Categoria.Trim())
            .Select(g => new GastosPorCategoriaDto(g.Key, g.Sum(x => x.Total), g.Count()))
            .OrderByDescending(x => x.Total)
            .ToList();
        return agrupado;
    }

    public async Task<IReadOnlyList<GastosPorProveedorDto>> ObtenerGastosPorProveedorAsync(CancellationToken cancellationToken = default)
    {
        var list = await _repository.GetAllAsync(cancellationToken);
        var agrupado = list
            .Where(f => !string.IsNullOrWhiteSpace(f.Cuit))
            .GroupBy(f => f.Cuit!.Trim())
            .Select(g =>
            {
                var first = g.First();
                return new GastosPorProveedorDto(
                    g.Key,
                    first.RazonSocial ?? g.Key,
                    g.Sum(x => x.Total),
                    g.Count());
            })
            .OrderByDescending(x => x.Total)
            .ToList();
        return agrupado;
    }
}
