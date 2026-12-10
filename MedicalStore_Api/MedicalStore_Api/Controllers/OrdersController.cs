
using MedicalStore_Api.DTOs.Orders;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace MedicalStore_Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class OrdersController : ControllerBase
    {
        private readonly IOrderService _orderService;

        public OrdersController(IOrderService orderService)
        {
            _orderService = orderService;
        }

        // GET: api/Orders
        // Admin only
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAll()
        {
            var orders = await _orderService.GetAllAsync();
            return Ok(orders);
        }

        // GET: api/Orders/my-orders
        [HttpGet("my-orders")]
        public async Task<IActionResult> GetMyOrders()
        {
            if (!TryGetUserId(out int userId))
                return Unauthorized();

            var orders = await _orderService.GetMyOrdersAsync(userId);
            return Ok(orders);
        }

        // GET: api/Orders/my-orders/5
        [HttpGet("my-orders/{orderId:int}")]
        public async Task<IActionResult> GetMyOrderById(int orderId)
        {
            if (!TryGetUserId(out int userId))
                return Unauthorized();

            var order = await _orderService.GetMyOrderByIdAsync(
                orderId, userId);

            if (order == null)
                return NotFound(new { message = "Order not found." });

            return Ok(order);
        }

        // POST: api/Orders
        [HttpPost]
        public async Task<IActionResult> Create(OrderCreateDto dto)
        {
            if (!TryGetUserId(out int userId))
                return Unauthorized();

            var order = await _orderService.CreateAsync(userId, dto);

            if (order == null)
            {
                return BadRequest(new
                {
                    message = "Order could not be created. Check products, stock, and wholesale approval."
                });
            }

            return CreatedAtAction(
                nameof(GetMyOrderById),
                new { orderId = order.Id },
                order);
        }

        // PUT: api/Orders/5/status
        // Admin only
        [HttpPut("{orderId:int}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateStatus(
            int orderId,
            OrderStatusUpdateDto dto)
        {
            var updated = await _orderService.UpdateStatusAsync(
                orderId, dto);

            if (!updated)
            {
                return BadRequest(new
                {
                    message = "Order not found or invalid status transition."
                });
            }

            return NoContent();
        }

        // POST: api/Orders/5/cancel
        // Admin only
        [HttpPost("{orderId:int}/cancel")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Cancel(int orderId)
        {
            if (!TryGetUserId(out int adminUserId))
                return Unauthorized();

            var cancelled = await _orderService.CancelAsync(
                orderId, adminUserId);

            if (!cancelled)
            {
                return BadRequest(new
                {
                    message = "Order not found or cannot be cancelled."
                });
            }

            return Ok(new
            {
                message = "Order cancelled and stock restored successfully."
            });
        }

        private bool TryGetUserId(out int userId)
        {
            var userIdValue = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            return int.TryParse(userIdValue, out userId);
        }
    }
}













//using MedicalStore_Api.DTOs.Orders;
//using MedicalStore_Api.Services.Interfaces;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Http;
//using Microsoft.AspNetCore.Mvc;
//using System.Security.Claims;

//namespace MedicalStore_Api.Controllers
//{
//    [Route("api/[controller]")]
//    [ApiController]
//    [Authorize]
//    public class OrdersController : ControllerBase
//    {
//        private readonly IOrderService _orderService;

//        public OrdersController(IOrderService orderService)
//        {
//            _orderService = orderService;
//        }

//        // GET: api/Orders
//        // Admin only
//        [HttpGet]
//        [Authorize(Roles = "Admin")]
//        public async Task<IActionResult> GetAll()
//        {
//            var orders = await _orderService.GetAllAsync();

//            return Ok(orders);
//        }

//        // GET: api/Orders/my-orders
//        [HttpGet("my-orders")]
//        public async Task<IActionResult> GetMyOrders()
//        {
//            if (!TryGetUserId(out int userId))
//                return Unauthorized();

//            var orders = await _orderService.GetMyOrdersAsync(userId);

//            return Ok(orders);
//        }

//        // GET: api/Orders/my-orders/5
//        [HttpGet("my-orders/{orderId:int}")]
//        public async Task<IActionResult> GetMyOrderById(int orderId)
//        {
//            if (!TryGetUserId(out int userId))
//                return Unauthorized();

//            var order = await _orderService.GetMyOrderByIdAsync(
//                orderId, userId);

//            if (order == null)
//                return NotFound(new { message = "Order not found." });

//            return Ok(order);
//        }

//        // POST: api/Orders
//        [HttpPost]
//        public async Task<IActionResult> Create(OrderCreateDto dto)
//        {
//            if (!TryGetUserId(out int userId))
//                return Unauthorized();

//            var order = await _orderService.CreateAsync(userId, dto);

//            if (order == null)
//                return BadRequest(new
//                {
//                    message = "Order could not be created. Check products, stock, and wholesale approval."
//                });

//            return CreatedAtAction(
//                nameof(GetMyOrderById),
//                new { orderId = order.Id },
//                order);
//        }

//        // PUT: api/Orders/5/status
//        // Admin only
//        [HttpPut("{orderId:int}/status")]
//        [Authorize(Roles = "Admin")]
//        public async Task<IActionResult> UpdateStatus(
//            int orderId,
//            OrderStatusUpdateDto dto)
//        {
//            var updated = await _orderService.UpdateStatusAsync(
//                orderId, dto);

//            if (!updated)
//                return BadRequest(new
//                {
//                    message = "Order not found or invalid status transition."
//                });

//            return NoContent();
//        }

//        private bool TryGetUserId(out int userId)
//        {
//            var userIdValue = User.FindFirstValue(
//                ClaimTypes.NameIdentifier);

//            return int.TryParse(userIdValue, out userId);
//        }
//    }
//}
