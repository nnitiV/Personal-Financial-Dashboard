import { Category, SortConfig, Transaction, TransactionCreation, Wallet } from "@/types/dashboard.type";
import { Dispatch, FormEvent, SetStateAction, useMemo, useState } from "react";
import { addTransaction, deleteTransactionById, getAllTransactions, updateTransaction } from "../../services/dashboardService";
import { toast } from "react-toastify";
import { sortTransactions } from "../../utils/sortHelpers";

type useTransactionsProps = {
    wallet: Wallet;
    setWallet: Dispatch<SetStateAction<Wallet>>;
    wallets: Wallet[];
    setWallets: Dispatch<SetStateAction<Wallet[]>>;
    transactions: Transaction[];
    setTransactions: Dispatch<SetStateAction<Transaction[]>>;
    allTransactions: Transaction[];
    setAllTransactions: Dispatch<SetStateAction<Transaction[]>>;
    categories: Category[];
    setError: Dispatch<SetStateAction<string>>;
    setIsCreating: Dispatch<SetStateAction<boolean>>;
    setIsDeleting: Dispatch<SetStateAction<boolean>>;
}

export default function useTransactions({
    wallet, setWallet,
    wallets, setWallets,
    categories,
    transactions, setTransactions,
    allTransactions, setAllTransactions,
    setIsCreating,
    setIsDeleting,
    setError,
}: useTransactionsProps) {
    const [sortConfig, setSortConfig] = useState<SortConfig>({
        key: 'date',
        direction: 'desc'
    });
    const [deletingTransaction, setDeletingTransaction] = useState<boolean>(false);
    const [updatingTransaction, setUpdatingTransaction] = useState<boolean>(false);
    const [transactionCreation, setTransactionCreation] = useState<TransactionCreation>({
        categoryId: 0,
        walletId: 0,
        amount: 0,
        walletDestinationId: 0
    });
    const [transactionToUpdate, setTransactionToUpdate] = useState<Transaction>({
        categoryId: 0,
        walletId: 0,
        amount: 0,
        walletDestinationId: 0,
        id: 0,
        date: new Date(),
        userId: ""
    });
    // Transaction - Functions
    const handleTransactionCreation = async (e: FormEvent) => {
        setIsCreating(true);
        e.preventDefault();
        setError("");
        if (!transactionCreation.categoryId) {
            setError("Please, set a valid category.");
        }
        if (!transactionCreation.walletId) {
            setError("Please, set a valid wallet?.");
        }
        if (transactionCreation.amount < 0) {
            setError("Please, set a valid amount.");
        }
        try {
            const result = await addTransaction(transactionCreation);
            if (result) {
                setWallets(prev => prev.map(w => {
                    if (w.id === transactionCreation.walletId) {
                        let newBalance = w.balance;

                        if (transactionCreation.walletDestinationId) {
                            newBalance -= transactionCreation.amount;
                        } else {
                            const isIncome = categories.find(c => c.id === transactionCreation.categoryId)?.transactionType === 1;
                            if (isIncome) newBalance += transactionCreation.amount;
                            else newBalance -= transactionCreation.amount;
                        }
                        console.log("Wallet origin final balance:", newBalance);
                        return { ...w, balance: newBalance };
                    }

                    if (transactionCreation.walletDestinationId && w.id === transactionCreation.walletDestinationId) {
                        console.log("Wallet destination final balance:", w.balance + transactionCreation.amount);
                        return { ...w, balance: w.balance + transactionCreation.amount };
                    }

                    return w;
                }));
                setWallet(prevWallet => {
                    // Is the selected wallet the Origin?
                    if (prevWallet.id === transactionCreation.walletId) {
                        let newBalance = prevWallet.balance;

                        if (transactionCreation.walletDestinationId) {
                            newBalance -= transactionCreation.amount; // Transfer Out
                        } else {
                            const isIncome = categories.find(c => c.id === transactionCreation.categoryId)?.transactionType === 1;
                            if (isIncome) newBalance += transactionCreation.amount;
                            else newBalance -= transactionCreation.amount;
                        }
                        return { ...prevWallet, balance: newBalance };
                    }

                    // Is the selected wallet the Destination?
                    if (transactionCreation.walletDestinationId && prevWallet.id === transactionCreation.walletDestinationId) {
                        return { ...prevWallet, balance: prevWallet.balance + transactionCreation.amount };
                    }

                    return prevWallet;
                });
                const userTransactions: Transaction[] = allTransactions;

                // 1. Create the NEW master list first
                const allTransactionsUpdated = [...userTransactions, result as Transaction];

                // 2. Filter the NEW master list (so the new item appears in the current view)
                const filteredList = allTransactionsUpdated.filter(transaction =>
                    transaction.walletId == wallet?.id || transaction.walletDestinationId == wallet?.id
                );

                console.log("All transactions updated: ", allTransactionsUpdated);
                setAllTransactions(allTransactionsUpdated);
                setTransactions(filteredList);
                document.getElementById('close-transaction-modal')?.click();

                setTransactionCreation({
                    categoryId: 0,
                    walletId: 0,
                    amount: 0,
                    walletDestinationId: 0
                });
                toast.success("Transaction created successfully!");
            }
        } catch (e) {
            console.error("Error.");
            setError((e as Error).message);
        }
        setIsCreating(false);
    }

    const handleTransactionUpdate = async (e: FormEvent) => {
        e.preventDefault();
        setUpdatingTransaction(true);
        setError("");
        console.log(transactionToUpdate, " | ", allTransactions);
        // 1. GET SNAPSHOT (Look in master list for safety)
        const originalTransaction = allTransactions.find(t => t.id === transactionToUpdate.id);

        if (!originalTransaction) {
            setError("Could not find original transaction.");
            setUpdatingTransaction(false);
            return;
        }

        try {
            // 2. BACKEND UPDATE
            await updateTransaction(transactionToUpdate);

            // 3. WALLET BALANCE MATH (Your existing logic)
            const updateBalanceLogic = (currentWallet: Wallet) => {
                let newBalance = currentWallet.balance;

                // --- PHASE A: REVERT OLD ---
                if (currentWallet.id === originalTransaction.walletId) {
                    const wasTransfer = !!originalTransaction.walletDestinationId;
                    const oldCategory = categories.find(c => c.id === originalTransaction.categoryId);

                    if (wasTransfer) {
                        newBalance += originalTransaction.amount;
                    } else if (oldCategory?.transactionType === 1) { // Income
                        newBalance -= originalTransaction.amount;
                    } else { // Expense
                        newBalance += originalTransaction.amount;
                    }
                }

                // Revert Destination
                if (originalTransaction.walletDestinationId && currentWallet.id === originalTransaction.walletDestinationId) {
                    newBalance -= originalTransaction.amount;
                }

                // --- PHASE B: APPLY NEW ---
                if (currentWallet.id === transactionToUpdate.walletId) {
                    const isTransfer = !!transactionToUpdate.walletDestinationId;
                    const newCategory = categories.find(c => c.id === transactionToUpdate.categoryId);

                    if (isTransfer) {
                        newBalance -= transactionToUpdate.amount;
                    } else if (newCategory?.transactionType === 1) { // Income
                        newBalance += transactionToUpdate.amount;
                    } else { // Expense
                        newBalance -= transactionToUpdate.amount;
                    }
                }

                // Apply Destination
                if (transactionToUpdate.walletDestinationId && currentWallet.id === transactionToUpdate.walletDestinationId) {
                    newBalance += transactionToUpdate.amount;
                }

                return { ...currentWallet, balance: newBalance };
            };

            // Apply Math
            setWallets(prev => prev.map(w => updateBalanceLogic(w)));
            setWallet(prev => updateBalanceLogic(prev));

            // 4. UPDATE BOTH LISTS (The Fix) 🛠️
            // We use a helper function to ensure logic is identical for both lists.
            const updateList = (list: Transaction[]) => list.map(t =>
                t.id === transactionToUpdate.id ? transactionToUpdate : t
            );

            // Update Master List (So filters don't break)
            setAllTransactions(prev => updateList(prev));

            // Update UI List (So user sees change)
            setTransactions(prev => updateList(prev));

            document.getElementById("closeTransactionUpdateModal")?.click();
            toast.success("Transaction updated successfully!");

        } catch (error) {
            setError((error as Error).message);
            console.error(error);
        } finally {
            setUpdatingTransaction(false);
        }
    };

    const handleDeleteTransactionRow = async (transactionId: number) => {
        setDeletingTransaction(true);
        try {
            let transactionToDelete: Transaction = transactions.find(t => t.id === transactionId)!;
            setWallets(prevWallets => prevWallets.map(w => {
                if (w.id === transactionToDelete.walletId) {
                    let newBalance = w.balance;

                    if (transactionToDelete.walletDestinationId) {
                        newBalance += transactionToDelete.amount;
                    } else {
                        const isIncome = categories.find(c => c.id === transactionToDelete.categoryId)?.transactionType === 1;
                        if (isIncome) {
                            newBalance -= transactionToDelete.amount;
                        } else {
                            newBalance += transactionToDelete.amount;
                        }
                    }
                    console.log("Wallet origin final balance:", newBalance);
                    return { ...w, balance: newBalance };
                }
                if (transactionToDelete.walletDestinationId && w.id === transactionToDelete.walletDestinationId) {
                    console.log("Wallet destination final balance:", w.balance - transactionToDelete.amount);
                    return { ...w, balance: w.balance - transactionToDelete.amount };
                }

                return w;
            }));
            await deleteTransactionById(transactionId);
            setTransactions(transactions.filter(transaction => transaction.id != transactionId));
            document.getElementById("closeTransactionUpdateModal")?.click();
        } catch (error) {
            console.error(error);
        }
        setDeletingTransaction(false);
        toast.success("Transaction deleted successfully!");
    }

    const handleDeleteAllTransactions = async () => {
        setIsDeleting(true);
        const itemsToDelete = [...transactions];
        let walletsFixedBalance: Wallet[] = wallets;
        for (const transaction of itemsToDelete) {
            try {
                await deleteTransactionById(transaction.id);
                setTransactions(prev => prev.filter(t => t.id !== transaction.id));
                await new Promise(resolve => setTimeout(resolve, 150));
            } catch (error) {
                console.error(`Failed to delete transaction ${transaction.id}`, error);
            }
        }
        document.getElementById("closeConfirmationModal")?.click();
        setIsDeleting(false);
    }
    // Memos
    const sortedTransactions = useMemo(() => {
        return sortTransactions(transactions, sortConfig, categories, wallets);
    }, [transactions, sortConfig, categories, wallets]);

    // Helpers
    const requestSort = (key: keyof Transaction | null) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };
    return {
        transactionCreation, setTransactionCreation,
        transactionToUpdate, setTransactionToUpdate,
        updatingTransaction,
        deletingTransaction,
        handleTransactionCreation,
        handleTransactionUpdate,
        handleDeleteTransactionRow,
        handleDeleteAllTransactions,
        sortedTransactions,
        sortConfig,
        requestSort
    };
}