namespace MedicalStore.Api.Models;

public class Cart
{
    public int Id { get; set; }

    public int UserId { get; set; }

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    public DateTime? UpdatedAtUtc { get; set; }


    // navigation properity 
    public User User { get; set; } = null!;
    public ICollection<CartItem> CartItems { get; set; } = new List<CartItem>();
    
    
}
