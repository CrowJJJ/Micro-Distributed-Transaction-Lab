namespace AccountingService.Application.Commands;

using MediatR;

/// <summary>
/// 提交交易命令 (2PC Phase 2)
/// </summary>
public record CommitTransactionCommand(
    string TransactionId
) : IRequest<CommitTransactionResult>;

public record CommitTransactionResult(
    bool IsSuccess,
    string Message
);
