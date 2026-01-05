namespace AccountingService.Application.Handlers;

using AccountingService.Application.Commands;
using AccountingService.Domain.Entities;
using AccountingService.Domain.Repositories;
using MediatR;

/// <summary>
/// 準備交易命令處理器
/// </summary>
public class PrepareTransactionHandler : IRequestHandler<PrepareTransactionCommand, PrepareTransactionResult>
{
    private readonly ITransactionRepository _repository;
    private readonly ILogger<PrepareTransactionHandler> _logger;

    public PrepareTransactionHandler(
        ITransactionRepository repository,
        ILogger<PrepareTransactionHandler> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    public async Task<PrepareTransactionResult> Handle(
        PrepareTransactionCommand request,
        CancellationToken cancellationToken)
    {
        try
        {
            // 檢查交易是否已存在
            var existingTransaction = await _repository.GetByTransactionIdAsync(
                request.TransactionId,
                cancellationToken);

            if (existingTransaction != null)
            {
                _logger.LogWarning("Transaction {TransactionId} already exists", request.TransactionId);
                return new PrepareTransactionResult(false, "Transaction already exists");
            }

            // 建立新交易
            var transaction = new Transaction(
                request.TransactionId,
                request.Amount,
                request.Description);

            // 執行準備階段
            transaction.Prepare();

            await _repository.AddAsync(transaction, cancellationToken);
            await _repository.SaveChangesAsync(cancellationToken);

            _logger.LogInformation(
                "Transaction {TransactionId} prepared successfully",
                request.TransactionId);

            return new PrepareTransactionResult(
                true,
                "Transaction prepared",
                transaction.Id);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error preparing transaction {TransactionId}", request.TransactionId);
            return new PrepareTransactionResult(false, $"Error: {ex.Message}");
        }
    }
}
