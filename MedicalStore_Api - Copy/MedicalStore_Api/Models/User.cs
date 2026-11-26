using MedicalStore.Api.Enums;

namespace MedicalStore.Api.Models;

public class User
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string ? Phone { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public UserRole Role { get; set; } = UserRole.Customer;


    // Navigation property for the reviews made by the user
    public ICollection<ProductReview> Reviews { get; set; } = new List<ProductReview>();
    public ICollection<CustomerAddress> Addresses { get; set; }= new List<CustomerAddress>();
    // User's wholesale profile
    public WholesaleProfile? WholesaleProfile { get; set; }

    // Profiles approved by this admin
    public ICollection<WholesaleProfile> ApprovedWholesaleProfiles{ get; set; } = new List<WholesaleProfile>();
    public ICollection<StockMovement> StockMovements { get; set; }= new List<StockMovement>();

    public Cart? Cart { get; set; }
    public ICollection<Order> Orders { get; set; }= new List<Order>();

}
