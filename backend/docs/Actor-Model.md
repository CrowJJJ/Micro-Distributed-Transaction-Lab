# Actor Model 設計筆記

為處理高併發的交易事件，本專案規劃以 Actor Model 實作事件調度層，採 **Rust (Actix)** 與 **Scala (Akka Typed)** 雙語系 PoC：

## 為什麼需要 Actor

- 交易狀態更新需要強隔離，Actor 可透過單執行緒信箱確保互斥。
- Actor 以訊息為核心，天然與 MQTT / Event Sourcing 對接。
- 支援 Supervision Tree，符合「Let It Crash」哲學。

## Rust / Actix 設計

```rust
#[derive(Message)]
#[rtype(result = "Result<()>")]
pub struct PrepareTx { pub id: String, pub amount: Decimal }

pub struct TransactionActor {
    repo: Arc<TransactionRepository>,
}

impl Actor for TransactionActor {
    type Context = Context<Self>;
}

impl Handler<PrepareTx> for TransactionActor {
    type Result = ResponseFuture<Result<()>>;

    fn handle(&mut self, msg: PrepareTx, _: &mut Context<Self>) -> Self::Result {
        let repo = self.repo.clone();
        Box::pin(async move {
            repo.prepare(&msg.id, msg.amount).await?;
            Ok(())
        })
    }
}
```

## Scala / Akka Typed 設計

```scala
sealed trait TxCommand
final case class Commit(txId: String) extends TxCommand

val behavior: Behavior[TxCommand] = Behaviors.setup { ctx =>
  Behaviors.receiveMessage {
    case Commit(id) =>
      ctx.pipeToSelf(repository.commit(id)) {
        case Success(_) => Ack
        case Failure(ex) => Failed(ex)
      }
      Behaviors.same
  }
}
```

## MQTT 與 Actor 的橋接

1. MQTT Broker 將 `accounting/*` 主題的訊息透過 WebSocket/GRPC 傳至 Actor Gateway。
2. Gateway 將 payload 轉換為 `PrepareTx`, `CommitTx`, `RollbackTx` 訊息並投遞給對應 Actor。
3. Actor 完成狀態變更後，將事件寫入 Event Store（PostgreSQL + Outbox），並再度 publish MQTT/HTTP 回饋。

## Event Sourcing 串接

- Actor 只操作 Append-Only Event Store。
- .NET 服務透過 Outbox → Debezium → MQTT 將事件同步給其餘微服務。
- 前端 accounting-app 透過 SSE 監聽 Actor 發佈的 `transaction.stream`，即時顯示狀態機。

> 後續可於 `backend/services/actor-gateway` 目錄新增實作，以上為設計草稿。
