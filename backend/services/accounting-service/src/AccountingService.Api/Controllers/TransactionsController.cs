namespace AccountingService.Api.Controllers;

using AccountingService.Application.Commands;
using MediatR;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/[controller]")]
public class TransactionsController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly ILogger<TransactionsController> _logger;

    public TransactionsController(IMediator mediator, ILogger<TransactionsController> logger)
    {
        _mediator = mediator;
        _logger = logger;
    }

    /// <summary>
    /// 準備交易 (2PC Phase 1)
    /// </summary>
    [HttpPost("prepare")]
    public async Task<IActionResult> Prepare([FromBody] PrepareTransactionCommand command)
    {
        var result = await _mediator.Send(command);
        
        if (result.IsSuccess)
            return Ok(result);
        
        return BadRequest(result);
    }

    /// <summary>
    /// 提交交易 (2PC Phase 2)
    /// </summary>
    [HttpPost("commit")]
    public async Task<IActionResult> Commit([FromBody] CommitTransactionCommand command)
    {
        var result = await _mediator.Send(command);
        
        if (result.IsSuccess)
            return Ok(result);
        
        return BadRequest(result);
    }

    /// <summary>
    /// 健康檢查
    /// </summary>
    [HttpGet("health")]
    public IActionResult Health()
    {
        return Ok(new { status = "healthy", service = "accounting-service" });
    }
}
