namespace AccountingService.Application.Commands;

using MediatR;

/// <summary>
/// 準備交易命令 (2PC Phase 1)
/// </summary>
public record PrepareTransactionCommand(
    string TransactionId,
    decimal Amount,
    string Description
) : IRequest<PrepareTransactionResult>;

public record PrepareTransactionResult(
    bool IsSuccess,
    string Message,
    Guid? TransactionEntityId = null
);
