# 2PC 分散式交易協議說明

## Two-Phase Commit (2PC) 概述

兩階段提交協議是分散式系統中實現原子性交易的經典協議，確保所有參與節點要麼全部提交，要麼全部回滾。

## 協議流程

### Phase 1: 準備階段 (Prepare Phase)

```mermaid
sequenceDiagram
    participant C as Coordinator (API Gateway)
    participant A as Accounting Service
    participant B as Booking Service
    participant M as Member Service
    
    C->>A: PREPARE(tx_id)
    C->>B: PREPARE(tx_id)
    C->>M: PREPARE(tx_id)
    
    A-->>C: READY / ABORT
    B-->>C: READY / ABORT
    M-->>C: READY / ABORT
```

**準備階段步驟:**

1. 協調者（API Gateway）發送 PREPARE 訊息給所有參與者
2. 參與者檢查是否能夠執行交易
3. 參與者鎖定相關資源
4. 參與者回應 READY（準備好）或 ABORT（無法執行）

### Phase 2: 提交階段 (Commit Phase)

#### 情況 A: 全部準備就緒

```mermaid
sequenceDiagram
    participant C as Coordinator
    participant A as Accounting Service
    participant B as Booking Service
    participant M as Member Service
    
    Note over C: All participants READY
    
    C->>A: COMMIT(tx_id)
    C->>B: COMMIT(tx_id)
    C->>M: COMMIT(tx_id)
    
    A-->>C: ACK
    B-->>C: ACK
    M-->>C: ACK
    
    Note over C: Transaction SUCCESS
```

#### 情況 B: 任一節點失敗

```mermaid
sequenceDiagram
    participant C as Coordinator
    participant A as Accounting Service
    participant B as Booking Service
    participant M as Member Service
    
    Note over C: Any participant ABORT
    
    C->>A: ROLLBACK(tx_id)
    C->>B: ROLLBACK(tx_id)
    C->>M: ROLLBACK(tx_id)
    
    A-->>C: ACK
    B-->>C: ACK
    M-->>C: ACK
    
    Note over C: Transaction FAILED
```

**提交階段步驟:**

1. 若所有參與者回應 READY，協調者發送 COMMIT
2. 若任一參與者回應 ABORT，協調者發送 ROLLBACK
3. 參與者執行提交或回滾操作
4. 參與者釋放鎖定的資源
5. 參與者回應 ACK

## 本專案實作

### MQTT 主題對應

| 階段 | MQTT 主題 | 訊息內容 |
|------|-----------|---------|
| Prepare | `accounting/prepare` | `{tx_id, amount, description}` |
| Commit | `accounting/commit` | `{tx_id}` |
| Rollback | `accounting/rollback` | `{tx_id}` |

### 狀態機

```
[INITIAL]
    ↓ (Start Transaction)
[PREPARING]
    ↓ (All Ready)
[PREPARED]
    ↓ (Commit)
[COMMITTED] ✓

OR

[PREPARED]
    ↓ (Abort)
[ROLLED_BACK] ✗
```

### 代碼範例

#### 1. 發起交易（API Gateway）

```go
func (h *TransactionHandler) StartTransaction(c *gin.Context) {
    transactionID := uuid.New().String()
    
    message := map[string]interface{}{
        "transaction_id": transactionID,
        "amount":         req.Amount,
        "description":    req.Description,
    }
    
    // Phase 1: Prepare
    h.mqttClient.Publish("accounting/prepare", message)
}
```

#### 2. 處理準備請求（Accounting Service）

```csharp
public async Task<PrepareTransactionResult> Handle(
    PrepareTransactionCommand request,
    CancellationToken cancellationToken)
{
    var transaction = new Transaction(
        request.TransactionId,
        request.Amount,
        request.Description);
    
    // 檢查業務規則
    transaction.Prepare();
    
    await _repository.AddAsync(transaction, cancellationToken);
    await _repository.SaveChangesAsync(cancellationToken);
    
    return new PrepareTransactionResult(true, "Transaction prepared");
}
```

#### 3. 提交交易

```csharp
public async Task<CommitTransactionResult> Handle(
    CommitTransactionCommand request,
    CancellationToken cancellationToken)
{
    var transaction = await _repository.GetByTransactionIdAsync(
        request.TransactionId,
        cancellationToken);
    
    if (transaction == null)
        return new CommitTransactionResult(false, "Transaction not found");
    
    transaction.Commit();
    
    await _repository.UpdateAsync(transaction, cancellationToken);
    await _repository.SaveChangesAsync(cancellationToken);
    
    return new CommitTransactionResult(true, "Transaction committed");
}
```

## 已知限制與改進方向

### 當前限制

1. **阻塞協議**: 若協調者崩潰，參與者會無限期等待
2. **單點故障**: 協調者是單點故障點
3. **性能瓶頸**: 所有參與者必須等待最慢的節點

### 改進方向

1. **Three-Phase Commit (3PC)**: 引入預提交階段，降低阻塞風險
2. **Saga Pattern**: 適用於長時間運行的交易
3. **最終一致性**: 結合補償機制，提升可用性

## 參考資料

- [Distributed Systems: Principles and Paradigms](https://www.distributed-systems.net/)
- [Designing Data-Intensive Applications](https://dataintensive.net/)
- [Microsoft: Distributed Transactions](https://docs.microsoft.com/en-us/dotnet/architecture/microservices/multi-container-microservice-net-applications/distributed-transaction-patterns)
