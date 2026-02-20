using apinet.DTOs;
using apinet.Models;
using apinet.Repositories;

namespace apinet.Services;

public class FacturaService : IFacturaService
{
    private readonly IStorageRepository _storageRepository;
    private readonly IEventPublisher _eventPublisher;

    public FacturaService(IStorageRepository storageRepository, IEventPublisher eventPublisher)
    {
        _storageRepository = storageRepository;
        _eventPublisher = eventPublisher;
    }

    public async Task<SubirFacturaResponse> SubirFacturaAsync(IFormFile file, CancellationToken cancellationToken = default)
    {
        var url = await _storageRepository.UploadAsync(file, cancellationToken);

        var evento = new FacturaEvent(file.FileName, url, DateTime.UtcNow);
        await _eventPublisher.PublishFacturaAsync(evento, cancellationToken);

        return new SubirFacturaResponse(
            "Archivo recibido y procesándose en segundo plano.",
            url,
            DateTime.UtcNow);
    }
}
