using apinet.Repositories;
using Supabase;

namespace apinet.Data;

public class SupabaseStorageRepository : IStorageRepository
{
    private readonly Supabase.Client _client;
    private const string BucketName = "AuditorFiscal";

    public SupabaseStorageRepository(Supabase.Client client)
    {
        _client = client;
    }

    public async Task<string> UploadAsync(IFormFile file, CancellationToken cancellationToken = default)
    {
        await using var memoryStream = new MemoryStream();
        await file.CopyToAsync(memoryStream, cancellationToken);
        var bytes = memoryStream.ToArray();

        var fileName = $"{Guid.NewGuid()}-{file.FileName}";

        await _client.Storage
            .From(BucketName)
            .Upload(bytes, fileName);

        return _client.Storage
            .From(BucketName)
            .GetPublicUrl(fileName);
    }
}
