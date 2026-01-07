namespace FinanceApp.Application.Dto
{
    public class TransactionUpdateRequestDto
    {
        public int Id { get; set; }
        public int? CategoryId { get; set; }
        public int? WalletId { get; set; }
        public int? WalletDestinationId { get; set; } = 0;
        public decimal Amount { get; set; }
        public string UserId { get; set; }
        public DateTime Date { get; set; }
    }
}
