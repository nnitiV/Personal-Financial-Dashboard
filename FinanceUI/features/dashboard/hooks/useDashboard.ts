import { addCategory, addTransaction, addWallet, deleteCategoryById, deleteTransactionById, deleteWalletById, getAllCategories, getAllTransactions, getAllWalletsFromUser, updateTransaction } from "@/features/auth/services/dashboard-service";
import { Category, CategoryCreation, SortConfig, Transaction, TransactionCreation, Wallet, WalletCreation } from "@/types/dashboard.type";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { sortTransactions } from "../utils/sortHelpers";
import { calculateChartData } from "../utils/chartHelpers";

export function useDashboard() {
    const [isCreating, setIsCreating] = useState<boolean>(false);
    const [deletingTransaction, setDeletingTransaction] = useState<boolean>(false);
    const [isDeleting, setIsDeleting] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");
    async function placeholderFunction(number: number) { }
    const [idToDelete, setIdToDelete] = useState<number>(0);
    const [functionToDelete, setFunctionToDelete] = useState<(id: number) => Promise<void>>(placeholderFunction);
    const [wallets, setWallets] = useState<Wallet[]>([]);
    const [walletCreation, setWalletCreation] = useState<WalletCreation>({
        name: "",
        balance: 0
    })
    const [wallet, setWallet] = useState<Wallet>({
        id: 0,
        name: "",
        userId: "",
        balance: 0
    });
    const [categories, setCategories] = useState<Category[]>([]);
    const [categoryCreation, setCategoryCreation] = useState<CategoryCreation>({
        name: "",
        description: "",
        transactionType: 0
    })
    const [transactions, setTransactions] = useState<Transaction[]>([]);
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
    const [sortConfig, setSortConfig] = useState<SortConfig>({
        key: 'date',
        direction: 'desc'
    });
    const [time, setTime] = useState<number | null>(null);

    // Helper to trigger the sort
    const requestSort = (key: keyof Transaction | null) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    // All the fetch logic and similars
    useEffect(() => {
        const getAllWallets = async () => {
            setIsLoading(true);
            const userWallets: Wallet[] = await getAllWalletsFromUser();
            setWallet(userWallets[0]);
            setWallets(userWallets);
            const userTransactions: Transaction[] = await getAllTransactions();
            console.log(userTransactions);
            const filteredTransactions = userTransactions.filter(transaction => transaction.walletId != userWallets[0].id || transaction.walletDestinationId == userWallets[0].id)
            setTransactions(filteredTransactions);
            requestSort(null);
            const userCategories: Category[] = await getAllCategories();
            setCategories(userCategories);
            setIsLoading(false);
        }
        getAllWallets();
    }, [])

    useEffect(() => {
        if (wallets.length > 0 && wallet.id === 0) {
            setWallet(wallets[0]);
        }
    }, [wallets, wallet]);

    useEffect(() => {
        const filterAllTransactions = async () => {
            const dateToFilterBy = new Date();
            let allTransactions: Transaction[] = await getAllTransactions();
            allTransactions = allTransactions.filter(transaction => transaction.walletId === wallet?.id);
            if (time) {
                dateToFilterBy.setMonth(dateToFilterBy.getMonth() - time);
                setTransactions(allTransactions.filter(transaction => new Date(transaction.date) > dateToFilterBy));
            } else {
                setTransactions(allTransactions);
            }
        }
        filterAllTransactions();
    }, [time])

    // Memos
    const sortedTransactions = useMemo(() => {
        return sortTransactions(transactions, sortConfig, categories, wallets);
    }, [transactions, sortConfig, categories, wallets]);

    const categoriesWithTotals: Category[] = useMemo(() => {

        // 1. Calculate totals using a readable Reduce function
        const totalsMap = transactions.reduce((runningTotals, transaction) => {
            const categoryId = transaction.categoryId ? transaction.categoryId : 0;
            const category = categories.find(c => c.id === categoryId);

            // Initialize the total for this category if it doesn't exist yet
            if (!runningTotals[categoryId]) {
                runningTotals[categoryId] = 0;
            }

            // --- TRANSFER LOGIC ---
            const isTransfer = !!transaction.walletDestinationId && transaction.walletDestinationId !== 0;
            const isReceiver = isTransfer && transaction.walletDestinationId === wallet?.id;

            // Determine if money is entering or leaving the wallet
            // Inflow: I am the Receiver OR it is a standard Income (Type 1)
            // Outflow: I am the Sender OR it is a standard Expense (Type 2)
            const isInflow = isReceiver || (!isTransfer && category?.transactionType === 1);
            const isOutflow = !isReceiver || (!isTransfer && category?.transactionType === 2);

            if (category) {
                if (category.transactionType === 1) {
                    // INCOME CATEGORY:
                    // Add Inflows, Subtract Outflows
                    if (isInflow) runningTotals[categoryId] += transaction.amount;
                    else runningTotals[categoryId] -= transaction.amount;
                } else {
                    // EXPENSE CATEGORY:
                    // Add Outflows (Cost increases), Subtract Inflows (Refunds)
                    if (isOutflow) runningTotals[categoryId] += transaction.amount;
                    else runningTotals[categoryId] -= transaction.amount;
                }
            } else {
                // Fallback if category is missing (just add it)
                runningTotals[categoryId] += transaction.amount;
            }

            return runningTotals;
        }, {} as Record<number, number>);

        // 2. Map the totals back to the category objects
        return categories.map(category => ({
            ...category,
            total: totalsMap[category.id] || 0
        }));

    }, [categories, transactions, wallet?.id]);

    const chartData = useMemo(() => {
        return calculateChartData(transactions, categories, wallet.id);
    }, [transactions, categories, wallet?.id]);

    // Wallet - Functions
    const handleWalletCreation = async (e: FormEvent) => {
        setIsCreating(true);
        e.preventDefault();
        setError("");
        try {
            if (!walletCreation.name || walletCreation.name.length <= 2) {
                setError("Please, set a valid wallet name bigger than 2 character.");
                return;
            }
            const result = await addWallet(walletCreation);
            if (result) {
                const userWallets = await getAllWalletsFromUser();
                setWallets(userWallets);
                if (userWallets.length == 1) setWallet(userWallets[0]);
                toast.success("Wallet created successfully!");
            }
            setWalletCreation({
                name: "",
                balance: 0
            })
            document.getElementById("createWalletModal")?.click();
        } catch (error) {
            console.error(error);
        } finally {
            setIsCreating(false);
        }
    }

    const handleWalletDeletion = async (id: number) => {
        try {
            const walletIndex = wallets.findIndex(wallet => wallet?.id == id);
            console.log("Wallet index to delete:", walletIndex);
            if (walletIndex > 0) setWallet(wallets[walletIndex - 1]);
            else setWallet(wallets[walletIndex + 1]);
            setWallets(wallets.filter(wallet => wallet?.id != id));
            await deleteWalletById(id);
            document.getElementById("closeConfirmationModal")?.click();
        } catch (error) {
            console.error(error);
        }
        toast.success("Wallet deleted successfully!");
    }

    // Category - Functions

    const handleCategoryCreation = async (e: FormEvent) => {
        setIsCreating(true);
        e.preventDefault();
        setError("");

        if (!categoryCreation.name || categoryCreation.name.length <= 2) {
            setError("Please, set a valid wallet name bigger than 2 character.");
            setIsCreating(false);
            return;
        }
        if (categoryCreation.transactionType == 0) {
            setError("Please, select a category type.");
            setIsCreating(false);
            return;
        }

        try {
            const result = await addCategory(categoryCreation);
            if (result) {
                const userCategories = await getAllCategories();
                setCategories(userCategories);
            }
            setCategoryCreation({
                name: "",
                description: "",
                transactionType: 0
            })
            document.getElementById("createCategoryModal")?.click();
            toast.success("Category created successfully!");
        } catch (e) {
            setError((e as Error).message);
        }
        setIsCreating(false);
    }

    const handleCategoryDeletionById = async (categoryId: number) => {
        try {
            setCategories(categories.filter(category => category.id != categoryId));
            await deleteCategoryById(categoryId);
            const updatedTransactions: Transaction[] = transactions.map(t => {
                if (t.categoryId === categoryId) {
                    return { ...t, categoryId: null } as Transaction;
                }
                return t;
            });
            setTransactions(updatedTransactions);
            document.getElementById("closeConfirmationModal")?.click();
        } catch (error) {
            console.error(error);
        }
    }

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
                const userTransactions: Transaction[] = await getAllTransactions();
                const filteredList = userTransactions.filter(transaction =>
                    transaction.walletId == wallet?.id || transaction.walletDestinationId == wallet?.id
                );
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
        e.preventDefault(); // Prevent form submission refresh
        setUpdatingTransaction(true);
        setError("");

        // 1. GET SNAPSHOT: Find what the transaction looked like BEFORE the edit
        const originalTransaction = transactions.find(t => t.id === transactionToUpdate.id);

        if (!originalTransaction) {
            setError("Could not find original transaction to update.");
            setUpdatingTransaction(false);
            return;
        }

        try {
            // 2. BACKEND UPDATE
            await updateTransaction(transactionToUpdate);

            // 3. FRONTEND STATE UPDATE (Revert Old -> Apply New)
            const updateBalanceLogic = (currentWallet: Wallet) => {
                let newBalance = currentWallet.balance;

                // --- PHASE A: REVERT THE OLD TRANSACTION (Undo the past) ---

                // If this wallet was the ORIGIN of the old transaction
                if (currentWallet.id === originalTransaction.walletId) {
                    const wasTransfer = !!originalTransaction.walletDestinationId;
                    const oldCategory = categories.find(c => c.id === originalTransaction.categoryId);

                    if (wasTransfer) {
                        newBalance += originalTransaction.amount; // Refund the transfer
                    } else if (oldCategory?.transactionType === 1) { // Was Income
                        newBalance -= originalTransaction.amount; // Remove the income
                    } else { // Was Expense
                        newBalance += originalTransaction.amount; // Refund the expense
                    }
                }

                // If this wallet was the DESTINATION of the old transaction
                if (originalTransaction.walletDestinationId && currentWallet.id === originalTransaction.walletDestinationId) {
                    newBalance -= originalTransaction.amount; // Remove the money received
                }

                // --- PHASE B: APPLY THE NEW TRANSACTION (Write the future) ---

                // If this wallet is the ORIGIN of the new transaction
                if (currentWallet.id === transactionToUpdate.walletId) {
                    const isTransfer = !!transactionToUpdate.walletDestinationId;
                    const newCategory = categories.find(c => c.id === transactionToUpdate.categoryId);

                    if (isTransfer) {
                        newBalance -= transactionToUpdate.amount; // Deduct transfer
                    } else if (newCategory?.transactionType === 1) { // Is Income
                        newBalance += transactionToUpdate.amount; // Add income
                    } else { // Is Expense
                        newBalance -= transactionToUpdate.amount; // Deduct expense
                    }
                }

                // If this wallet is the DESTINATION of the new transaction
                if (transactionToUpdate.walletDestinationId && currentWallet.id === transactionToUpdate.walletDestinationId) {
                    newBalance += transactionToUpdate.amount; // Add money received
                }

                return { ...currentWallet, balance: newBalance };
            };

            // Apply logic to the list of Wallets
            setWallets(prevWallets => prevWallets.map(w => updateBalanceLogic(w)));

            // Apply logic to the currently selected Wallet (to update the big number on top)
            setWallet(prevWallet => updateBalanceLogic(prevWallet));

            // Update the Transaction List UI
            setTransactions(prev => prev.map(t =>
                t.id === transactionToUpdate.id ? transactionToUpdate : t
            ));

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

    // Generic deletion
    const handleDeleteWithId = async () => {
        setIsDeleting(true);
        try {
            await functionToDelete(idToDelete);
        } catch (error) {
            console.error(error);
        }
        setIsDeleting(false);
        toast.success("Deleted successfully!");
    }

    const confirmDeletion = (id: number, deletionFunction: (id: number) => Promise<void>) => {
        setIdToDelete(id);
        setFunctionToDelete(() => deletionFunction);
    }

    return {
        wallet,
        setWallet,
        wallets,
        walletCreation,
        setWalletCreation,
        categories,
        categoryCreation,
        setCategoryCreation,
        categoriesWithTotals,
        transactions,
        setTransactions,
        transactionCreation,
        setTransactionCreation,
        transactionToUpdate,
        setTransactionToUpdate,
        sortedTransactions,
        error,
        isLoading,
        isCreating,
        isDeleting,
        updatingTransaction,
        deletingTransaction,
        sortConfig,
        requestSort,
        time,
        setTime,
        chartData,
        handleWalletCreation,
        handleWalletDeletion,
        handleCategoryCreation,
        handleCategoryDeletionById,
        handleTransactionCreation,
        handleTransactionUpdate,
        handleDeleteTransactionRow,
        handleDeleteAllTransactions,
        handleDeleteWithId,
        confirmDeletion
    }
}