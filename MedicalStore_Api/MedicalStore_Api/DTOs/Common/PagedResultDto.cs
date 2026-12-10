namespace MedicalStore_Api.DTOs.Common
{
    // One page of results plus what the React page needs for the pager.
    public class PagedResultDto<T>
    {
        public List<T> Items { get; set; } = new();

        public int Total { get; set; }

        public int Page { get; set; }

        public int PageSize { get; set; }

        public int TotalPages { get; set; }
    }
}
