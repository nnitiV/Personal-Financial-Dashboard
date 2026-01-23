// src/features/dashboard/utils/chartHelpers.ts
import { Category, Transaction } from "@/types/dashboard.type";

export const calculateChartData = (
    transactions: Transaction[],
    categories: Category[],
    currentWalletId: number
) => {
    const today = new Date();
    const labels: string[] = [];
    const incomeTotals = new Array(12).fill(0);
    const expenseTotals = new Array(12).fill(0);

    // 1. Generate Labels
    for (let i = 11; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        labels.push(d.toLocaleString('en-US', { month: 'short' }));
    }

    transactions.forEach(t => {
        const tDate = new Date(t.date);

        // 2. Calculate "Months Ago"
        const monthsAgo = (today.getFullYear() - tDate.getFullYear()) * 12 +
            (today.getMonth() - tDate.getMonth());

        // 3. Only include transactions from 0 to 11 months ago
        if (monthsAgo >= 0 && monthsAgo < 12) {
            const index = 11 - monthsAgo;

            // Check if it is a Transfer
            const isTransfer = !!t.walletDestinationId && t.walletDestinationId !== 0;

            if (isTransfer) {
                // SCENARIO A: Viewing "All Wallets" (ID 0)
                // Ignore transfers to prevent fake income/expense spikes
                if (currentWalletId === 0) return;

                // SCENARIO B: Viewing Specific Wallet
                if (t.walletDestinationId === currentWalletId) {
                    // I am the Receiver -> Treat as INCOME
                    incomeTotals[index] += t.amount;
                } else {
                    // I am the Sender -> Treat as EXPENSE
                    expenseTotals[index] += t.amount;
                }
            } else {
                // SCENARIO C: Standard Income/Expense
                const category = categories.find(c => c.id === t.categoryId);
                if (category) {
                    if (category.transactionType === 1) {
                        incomeTotals[index] += t.amount;
                    } else if (category.transactionType === 2) {
                        expenseTotals[index] += t.amount;
                    }
                }
            }
        }
    });

    return {
        labels,
        datasets: [
            {
                label: 'Income',
                data: incomeTotals,
                backgroundColor: 'rgba(75, 192, 192, 0.6)',
                borderRadius: 4,
            },
            {
                label: 'Expense',
                data: expenseTotals,
                backgroundColor: 'rgba(255, 99, 132, 0.6)',
                borderRadius: 4,
            },
        ],
    };
};