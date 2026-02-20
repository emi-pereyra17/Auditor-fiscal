using apinet.DTOs;

namespace apinet.Services;

public interface IAuditoriaFacturaService
{
    Task<IReadOnlyList<DocumentoAuditoriaDto>> ListarDocumentosAsync(CancellationToken cancellationToken = default);
    Task<DocumentoAuditoriaDto?> ObtenerDocumentoPorIdAsync(string id, CancellationToken cancellationToken = default);
    Task ActualizarMetadatosAsync(string documentoId, MetadatosFacturaDto metadatos, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<FilaLibroIvaComprasDto>> ObtenerLibroIvaComprasAsync(DateTime? desde, DateTime? hasta, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<GastosPorCategoriaDto>> ObtenerGastosPorCategoriaAsync(CancellationToken cancellationToken = default);
    Task<IReadOnlyList<GastosPorProveedorDto>> ObtenerGastosPorProveedorAsync(CancellationToken cancellationToken = default);
}
