namespace FinanceApp.Application.Dto
{
    public class TransactionRequestDto
    {
        public int? CategoryId { get; set; }
        public int? WalletId { get; set; }
        public int? WalletDestinationId { get; set; } = 0;
        public decimal Amount { get; set; }
    }
}
