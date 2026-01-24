import { addCategory, addTransaction, addWallet, deleteCategoryById, deleteTransactionById, deleteWalletById, getAllCategories, getAllTransactions, getAllWalletsFromUser, updateTransaction } from "../../services/dashboardService";
import { Category, CategoryCreation, SortConfig, Transaction, TransactionCreation, Wallet, WalletCreation } from "@/types/dashboard.type";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { sortTransactions } from "../../utils/sortHelpers";
import { calculateChartData } from "../../utils/chartHelpers";
import useWallets from "./useWallets";
import useCategories from "./useCategories";
import useTransactions from "./useTransactions";

export function useDashboard() {
    // General state
    async function placeholderFunction(number: number) { }
    const [isCreating, setIsCreating] = useState<boolean>(false);
    const [error, setError] = useState<string>("");
    const [isDeleting, setIsDeleting] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [idToDelete, setIdToDelete] = useState<number>(0);
    const [time, setTime] = useState<number | null>(null);
    const [functionToDelete, setFunctionToDelete] = useState<(id: number) => Promise<void>>(placeholderFunction);

    // General functions 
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

    // Lifted state
    const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
    const [transactions, setTransactions] = useState<Transaction[]>([]);

    // useHooks
    const {
        wallet, setWallet,
        wallets, setWallets,
        walletCreation, setWalletCreation,
        handleWalletCreation,
        handleWalletDeletion
    } = useWallets({ setIsCreating, setError });
    const {
        categories, setCategories,
        categoryCreation, setCategoryCreation,
        handleCategoryCreation,
        handleCategoryDeletionById,
        categoriesWithTotals
    } = useCategories({ wallet, transactions, setIsCreating, setError, setTransactions })
    const {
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
    } = useTransactions({ wallet, setWallet, wallets, setWallets, categories, transactions, setTransactions, allTransactions, setAllTransactions, setError, setIsCreating, setIsDeleting });

    // All the fetch logic and similars
    useEffect(() => {
        const getAllWallets = async () => {
            setIsLoading(true);
            const userWallets: Wallet[] = await getAllWalletsFromUser();
            setWallets(userWallets);
            const userTransactions: Transaction[] = await getAllTransactions();
            setAllTransactions(userTransactions);
            const filteredTransactions = userTransactions.filter(transaction =>
                transaction.walletId == userWallets[0].id || transaction.walletDestinationId == userWallets[0].id)
            setTransactions(filteredTransactions);
            requestSort(null);
            const userCategories: Category[] = await getAllCategories();
            setCategories(userCategories);
            setIsLoading(false);
        }
        getAllWallets();
    }, [])

    useEffect(() => {
        const filterAllTransactions = async () => {
            const dateToFilterBy = new Date();
            let allTransactionsByWallet: Transaction[] = allTransactions.filter(transaction =>
                transaction.walletId == wallet.id || transaction.walletDestinationId == wallet.id);
            if (time) {
                dateToFilterBy.setMonth(dateToFilterBy.getMonth() - time);
                setTransactions(allTransactionsByWallet.filter(transaction => new Date(transaction.date) > dateToFilterBy));
            } else {
                setTransactions(allTransactionsByWallet);
            }
        }
        filterAllTransactions();
    }, [time, wallet, wallets])

    // Use the hooks to calculate the chartData
    const chartData = useMemo(() => {
        return calculateChartData(transactions, categories, wallet.id);
    }, [transactions, categories, wallet?.id]);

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