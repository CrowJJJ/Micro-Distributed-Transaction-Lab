namespace AccountingService.Domain.Entities;

/// <summary>
/// 交易實體 - 代表一筆分散式交易
/// </summary>
public class Transaction
{
    public Guid Id { get; private set; }
    public string TransactionId { get; private set; }
    public decimal Amount { get; private set; }
    public string Description { get; private set; }
    public TransactionStatus Status { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime? UpdatedAt { get; private set; }

    private Transaction() { } // For EF Core

    public Transaction(string transactionId, decimal amount, string description)
    {
        Id = Guid.NewGuid();
        TransactionId = transactionId;
        Amount = amount;
        Description = description;
        Status = TransactionStatus.Preparing;
        CreatedAt = DateTime.UtcNow;
    }

    public void Prepare()
    {
        if (Status != TransactionStatus.Preparing)
            throw new InvalidOperationException($"Cannot prepare transaction in {Status} state");
        
        Status = TransactionStatus.Prepared;
        UpdatedAt = DateTime.UtcNow;
    }

    public void Commit()
    {
        if (Status != TransactionStatus.Prepared)
            throw new InvalidOperationException($"Cannot commit transaction in {Status} state");
        
        Status = TransactionStatus.Committed;
        UpdatedAt = DateTime.UtcNow;
    }

    public void Rollback()
    {
        if (Status == TransactionStatus.Committed)
            throw new InvalidOperationException("Cannot rollback committed transaction");
        
        Status = TransactionStatus.RolledBack;
        UpdatedAt = DateTime.UtcNow;
    }
}

public enum TransactionStatus
{
    Preparing,
    Prepared,
    Committed,
    RolledBack,
    Failed
}
