using MedicalStore.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace MedicalStore_Api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }
        // Database Tables

        public DbSet<User> Users { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<ProductSpecification> ProductSpecifications { get; set; }
        public DbSet<ProductReview> ProductReviews { get; set; }
        public DbSet<CustomerAddress> CustomerAddresses { get; set; }
        public DbSet<WholesaleProfile> WholesaleProfiles { get; set; }
        public DbSet<Supplier> Suppliers { get; set; }
        public DbSet<ProductBatch> ProductBatches { get; set; }
        public DbSet<StockMovement> StockMovements { get; set; }
        public DbSet<Cart> Carts { get; set; }
        public DbSet<CartItem> CartItems { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }
        public DbSet<OrderItemBatch> OrderItemBatches { get; set; }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // User
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            // Category
            modelBuilder.Entity<Category>()
                .HasMany(c => c.Products)
                .WithOne(p => p.Category)
                .HasForeignKey(p => p.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            // Product
            modelBuilder.Entity<Product>()
                .HasIndex(p => p.SKU)
                .IsUnique();

            modelBuilder.Entity<Product>()
                .Property(p => p.Price)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Product>()
                .Property(p => p.WholesalePrice)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Product>()
                .Property(p => p.OldPrice)
                .HasPrecision(18, 2);

            // Product Specifications
            modelBuilder.Entity<ProductSpecification>()
                .HasOne(ps => ps.Product)
                .WithMany(p => p.Specifications)
                .HasForeignKey(ps => ps.ProductId)
                .OnDelete(DeleteBehavior.Cascade);

            // Product Reviews
            modelBuilder.Entity<ProductReview>()
                .HasOne(r => r.Product)
                .WithMany(p => p.Reviews)
                .HasForeignKey(r => r.ProductId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<ProductReview>()
                .HasOne(r => r.User)
                .WithMany(u => u.Reviews)
                .HasForeignKey(r => r.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<ProductReview>()
                .HasIndex(r => new { r.UserId, r.ProductId })
                .IsUnique();

            // Customer Addresses
            modelBuilder.Entity<CustomerAddress>()
                .HasOne(a => a.User)
                .WithMany(u => u.Addresses)
                .HasForeignKey(a => a.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // Wholesale Profiles
            modelBuilder.Entity<WholesaleProfile>()
                .HasIndex(w => w.UserId)
                .IsUnique();

            modelBuilder.Entity<WholesaleProfile>()
                .HasOne(w => w.User)
                .WithOne(u => u.WholesaleProfile)
                .HasForeignKey<WholesaleProfile>(w => w.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<WholesaleProfile>()
                .HasOne(w => w.ApprovedByUser)
                .WithMany(u => u.ApprovedWholesaleProfiles)
                .HasForeignKey(w => w.ApprovedByUserId)
                .OnDelete(DeleteBehavior.Restrict);
            // Product Batches
            modelBuilder.Entity<ProductBatch>(entity =>
            {
                entity.ToTable("ProductBatches", table =>
                {
                    table.HasCheckConstraint(
                        "CK_ProductBatches_QuantityReceived",
                        "[QuantityReceived] > 0");

                    table.HasCheckConstraint(
                        "CK_ProductBatches_QuantityAvailable",
                        "[QuantityAvailable] >= 0");

                    table.HasCheckConstraint(
                        "CK_ProductBatches_PurchasePrice",
                        "[PurchasePrice] >= 0");

                    table.HasCheckConstraint(
                        "CK_ProductBatches_ExpiryDate",
                        "[ManufactureDate] IS NULL OR [ExpiryDate] IS NULL OR [ExpiryDate] >= [ManufactureDate]");
                });

                entity.HasOne(b => b.Product)
                    .WithMany(p => p.Batches)
                    .HasForeignKey(b => b.ProductId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(b => b.Supplier)
                    .WithMany(s => s.ProductBatches)
                    .HasForeignKey(b => b.SupplierId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasIndex(b => new { b.ProductId, b.BatchNumber })
                    .IsUnique();

                entity.HasIndex(b => new { b.ProductId, b.IsActive, b.ExpiryDate });

                entity.Property(b => b.PurchasePrice)
                    .HasPrecision(18, 2);

                entity.Property(b => b.RowVersion)
                    .IsRowVersion();
            });


            // Stock Movements
            modelBuilder.Entity<StockMovement>(entity =>
            {
                entity.ToTable("StockMovements", table =>
                {
                    table.HasCheckConstraint(
                        "CK_StockMovements_Quantity",
                        "[Quantity] > 0");

                    table.HasCheckConstraint(
                        "CK_StockMovements_UnitCost",
                        "[UnitCost] IS NULL OR [UnitCost] >= 0");
                });

                // Relationship with ProductBatch
                entity.HasOne(m => m.ProductBatch)
                    .WithMany(b => b.StockMovements)
                    .HasForeignKey(m => m.ProductBatchId)
                    .OnDelete(DeleteBehavior.Restrict);

                // Relationship with the Admin who created the movement
                entity.HasOne(m => m.CreatedByUser)
                    .WithMany(u => u.StockMovements)
                    .HasForeignKey(m => m.CreatedByUserId)
                    .OnDelete(DeleteBehavior.Restrict);

                // Relationship with the original sold allocation
                entity.HasOne(m => m.OrderItemBatch)
                    .WithMany()
                    .HasForeignKey(m => m.OrderItemBatchId)
                    .OnDelete(DeleteBehavior.Restrict);

                // Indexes
                entity.HasIndex(m => m.OrderItemBatchId);

                entity.HasIndex(m => new
                {
                    m.ProductBatchId,
                    m.MovementDateUtc
                });

                entity.Property(m => m.UnitCost)
                    .HasPrecision(18, 2);
            });


            // Cart
            modelBuilder.Entity<Cart>()
                .HasIndex(c => c.UserId)
                .IsUnique();

            modelBuilder.Entity<Cart>()
                .HasOne(c => c.User)
                .WithOne(u => u.Cart)
                .HasForeignKey<Cart>(c => c.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // Cart Items
            modelBuilder.Entity<CartItem>()
                .HasOne(ci => ci.Cart)
                .WithMany(c => c.CartItems)
                .HasForeignKey(ci => ci.CartId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<CartItem>()
                .HasOne(ci => ci.Product)
                .WithMany(p => p.CartItems)
                .HasForeignKey(ci => ci.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<CartItem>()
                .HasIndex(ci => new { ci.CartId, ci.ProductId })
                .IsUnique();

            // Orders
            modelBuilder.Entity<Order>()
                .HasIndex(o => o.OrderNumber)
                .IsUnique();

            modelBuilder.Entity<Order>()
                .HasOne(o => o.User)
                .WithMany(u => u.Orders)
                .HasForeignKey(o => o.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Order>()
                .Property(o => o.Subtotal)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Order>()
                .Property(o => o.ShippingCost)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Order>()
                .Property(o => o.Total)
                .HasPrecision(18, 2);

            // Order Items
            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Order)
                .WithMany(o => o.OrderItems)
                .HasForeignKey(oi => oi.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Product)
                .WithMany(p => p.OrderItems)
                .HasForeignKey(oi => oi.ProductId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<OrderItem>()
                .Property(oi => oi.UnitPrice)
                .HasPrecision(18, 2);

            modelBuilder.Entity<OrderItem>()
                .Property(oi => oi.TotalPrice)
                .HasPrecision(18, 2);

            // Order Item Batches
            modelBuilder.Entity<OrderItemBatch>()
                .HasOne(oib => oib.OrderItem)
                .WithMany(oi => oi.BatchAllocations)
                .HasForeignKey(oib => oib.OrderItemId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<OrderItemBatch>()
                .HasOne(oib => oib.ProductBatch)
                .WithMany(b => b.OrderItemBatches)
                .HasForeignKey(oib => oib.ProductBatchId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<OrderItemBatch>()
                .Property(oib => oib.UnitCost)
                .HasPrecision(18, 2);
        }
    }
}