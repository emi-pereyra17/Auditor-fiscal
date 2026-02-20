using apinet.Models;

namespace apinet.Repositories;

public interface IEventPublisher
{
    Task PublishFacturaAsync(FacturaEvent facturaEvent, CancellationToken cancellationToken = default);
}
