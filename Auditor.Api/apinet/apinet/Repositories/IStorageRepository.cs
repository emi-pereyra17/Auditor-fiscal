namespace apinet.Repositories;

public interface IStorageRepository
{
    Task<string> UploadAsync(IFormFile file, CancellationToken cancellationToken = default);
}
