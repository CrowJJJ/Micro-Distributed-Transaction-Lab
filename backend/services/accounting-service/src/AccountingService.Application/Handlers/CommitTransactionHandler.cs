namespace AccountingService.Application.Handlers;

using AccountingService.Application.Commands;
using AccountingService.Domain.Repositories;
using MediatR;

/// <summary>
/// 提交交易命令處理器
/// </summary>
public class CommitTransactionHandler : IRequestHandler<CommitTransactionCommand, CommitTransactionResult>
{
    private readonly ITransactionRepository _repository;
    private readonly ILogger<CommitTransactionHandler> _logger;

    public CommitTransactionHandler(
        ITransactionRepository repository,
        ILogger<CommitTransactionHandler> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    public async Task<CommitTransactionResult> Handle(
        CommitTransactionCommand request,
        CancellationToken cancellationToken)
    {
        try
        {
            var transaction = await _repository.GetByTransactionIdAsync(
                request.TransactionId,
                cancellationToken);

            if (transaction == null)
            {
                _logger.LogWarning("Transaction {TransactionId} not found", request.TransactionId);
                return new CommitTransactionResult(false, "Transaction not found");
            }

            // 執行提交階段
            transaction.Commit();

            await _repository.UpdateAsync(transaction, cancellationToken);
            await _repository.SaveChangesAsync(cancellationToken);

            _logger.LogInformation(
                "Transaction {TransactionId} committed successfully",
                request.TransactionId);

            return new CommitTransactionResult(true, "Transaction committed");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error committing transaction {TransactionId}", request.TransactionId);
            return new CommitTransactionResult(false, $"Error: {ex.Message}");
        }
    }
}
