import { Category, SortConfig, Transaction, Wallet } from "@/types/dashboard.type";

export const sortTransactions = (
    transactions: Transaction[],
    sortConfig: SortConfig,
    categories: Category[],
    wallets: Wallet[]
): Transaction[] => {
    let sortableItems: Transaction[] = [...transactions];
    if (sortConfig.key !== null) {
        sortableItems.sort((a, b) => {
            // Get the values we are comparing
            let aValue: any = a[sortConfig.key!];
            let bValue: any = b[sortConfig.key!];

            // SPECIAL CASE: If sorting by Date (convert string to number)
            if (sortConfig.key === 'date') {
                // Force conversion to number for accurate math
                aValue = new Date(a.date).getTime();
                bValue = new Date(b.date).getTime();
            }

            // SPECIAL CASE: If sorting by Category (Look up the name instead of ID)
            if (sortConfig.key === 'categoryId') {
                aValue = categories.find(c => c.id === a.categoryId)?.name || "";
                bValue = categories.find(c => c.id === b.categoryId)?.name || "";
            }

            // SPECIAL CASE: If sorting by Wallet (Look up the name instead of ID)
            if (sortConfig.key === 'walletId') {
                aValue = wallets.find(w => w.id === a.walletId)?.name || "";
                bValue = wallets.find(w => w.id === b.walletId)?.name || "";
            }

            // Standard comparison
            if (aValue < bValue) {
                return sortConfig.direction === 'asc' ? -1 : 1;
            }
            if (aValue > bValue) {
                return sortConfig.direction === 'asc' ? 1 : -1;
            }
            return 0;
        });
    }
    return sortableItems;
};