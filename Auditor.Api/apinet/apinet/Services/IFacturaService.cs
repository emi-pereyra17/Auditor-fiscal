using apinet.DTOs;

namespace apinet.Services;

public interface IFacturaService
{
    Task<SubirFacturaResponse> SubirFacturaAsync(IFormFile file, CancellationToken cancellationToken = default);
}
