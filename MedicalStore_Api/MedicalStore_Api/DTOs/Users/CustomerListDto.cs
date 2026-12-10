namespace MedicalStore_Api.DTOs.Users
{
    // One row of the admin Customers page.
    public class CustomerListDto
    {
        public int Id { get; set; }

        public string FullName { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string? Phone { get; set; }

        public int Role { get; set; }

        public bool IsActive { get; set; }

        public DateTime CreatedAtUtc { get; set; }

        // Orders that were not cancelled.
        public int OrdersCount { get; set; }

        // Total of Completed and Delivered orders.
        public decimal TotalSpent { get; set; }
    }
}
