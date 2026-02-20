using apinet.Models;

namespace apinet.Repositories;

public interface IAuditoriaFacturaRepository
{
    Task<IReadOnlyList<AuditoriaFactura>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<AuditoriaFactura?> GetByIdAsync(long id, CancellationToken cancellationToken = default);
    Task UpdateAsync(AuditoriaFactura entity, CancellationToken cancellationToken = default);
}
