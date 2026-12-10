using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Inventory
{
    public class StockReturnCreateDto
  {
            [Range(1, int.MaxValue)]
            public int OrderItemBatchId { get; set; }

            [Range(0, 1000000)]
            public int GoodQuantity { get; set; }

            [Range(0, 1000000)]
            public int DamagedQuantity { get; set; }

            [StringLength(500)]
            public string? Notes { get; set; }
        }
    }

