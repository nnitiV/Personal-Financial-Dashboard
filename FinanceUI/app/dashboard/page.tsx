"use client";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react"
import { Bar } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import {
    addCategory, addTransaction, addWallet, deleteCategoryById, deleteTransactionById, deleteWalletById, getAllCategories, getAllTransactions, getAllWalletsFromUser,
    updateTransaction
} from "@/features/auth/services/dashboard-service";
import WalletCreationModal from "@/components/dashboard/walletCreationModal";
import CategoryCreationModal from "@/components/dashboard/categoryCreationModal";
import TransactionCreationModal from "@/components/dashboard/transactionCreationModal";
import { TransactionUpdateModal } from "@/components/dashboard/transactionUpdateModal";
import Link from "next/link";
import ConfirmDeletionModal from "@/components/dashboard/confirmDeletionModal";
import { toast, ToastContainer } from "react-toastify";
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);
const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            position: 'top' as const,
        },
        title: {
            display: true,
            text: 'Income/Expense Yearly',
        },
    },
};
const labels = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
var data = {
    labels,
    datasets: [
        {
            label: 'Income',
            data: [],
            backgroundColor: 'rgba(75, 192, 192, 0.6)',
            borderColor: 'rgba(75, 192, 192, 1)',
            borderWidth: 1,
        },
        {
            label: 'Expense',
            data: [],
            backgroundColor: 'rgba(255, 99, 132, 0.6)',
            borderColor: 'rgba(255, 99, 132, 1)',
            borderWidth: 1,
        },
    ],
};
export type WalletCreation = {
    "name": string,
    "balance": number
}
export type Wallet = {
    id: number
    name: string,
    userId: string,
    balance: number,
}
export type Category = {
    id: number,
    name: string,
    description: string,
    userId: string,
    transactionType: number,
    total: number
}
export type CategoryCreation = {
    name: string,
    description: string,
    transactionType: number
}
export type TransactionCreation = {
    categoryId: number,
    walletId: number,
    amount: number,
    walletDestinationId: number
}
export type Transaction = {
    id: number,
    categoryId: number | null,
    amount: number,
    walletId: number,
    walletDestinationId?: number | null,
    userId: string,
    date: Date,
}
type SortConfig = {
    key: keyof Transaction | null;
    direction: 'asc' | 'desc';
};
export default function DashboardPage() {
    async function placeholderFunction(number: number) { }
    const [idToDelete, setIdToDelete] = useState<number>(0);
    const [functionToDelete, setFunctionToDelete] = useState<(id: number) => Promise<void>>(placeholderFunction);
    const [isDeleting, setIsDeleting] = useState<boolean>(false);
    const [isCreating, setIsCreating] = useState<boolean>(false);
    const [deletingTransaction, setDeletingTransaction] = useState<boolean>(false);
    const [updatingTransaction, setUpdatingTransaction] = useState<boolean>(false);
    const [sortConfig, setSortConfig] = useState<SortConfig>({
        key: 'date',
        direction: 'desc'
    });
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [time, setTime] = useState<number | null>(null);
    const [wallet, setWallet] = useState<Wallet>({
        id: 0,
        name: "",
        userId: "",
        balance: 0
    });
    const [error, setError] = useState<string>("");
    const [transactionToUpdate, setTransactionToUpdate] = useState<Transaction>({
        categoryId: 0,
        walletId: 0,
        amount: 0,
        walletDestinationId: 0,
        id: 0,
        date: new Date(),
        userId: ""
    });
    const [wallets, setWallets] = useState<Wallet[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [walletCreation, setWalletCreation] = useState<WalletCreation>({
        name: "",
        balance: 0
    })
    const [categoryCreation, setCategoryCreation] = useState<CategoryCreation>({
        name: "",
        description: "",
        transactionType: 0
    })
    const [transactionCreation, setTransactionCreation] = useState<TransactionCreation>({
        categoryId: 0,
        walletId: 0,
        amount: 0,
        walletDestinationId: 0
    });

    const sortedTransactions = useMemo(() => {
        let sortableItems = [...transactions];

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
    }, [transactions, sortConfig, categories, wallets]);

    // Helper to trigger the sort
    const requestSort = (key: keyof Transaction | null) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const handleWalletCreation = async (e: FormEvent) => {
        setIsCreating(true);
        e.preventDefault();
        setError("");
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
        setIsCreating(false);
    }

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

    const sendTransactionToUpdate = async (e: FormEvent) => {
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

    const deleteTransactionRow = async (transactionId: number) => {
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

    const sendCategoryToDeletionById = async (categoryId: number) => {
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
        const filterTransactions = async () => {
            const userTransactions: Transaction[] = await getAllTransactions();
            if (wallet) {
                const filteredTransactions: Transaction[] =
                    userTransactions.filter(transaction => transaction.walletId == wallet?.id || transaction.walletDestinationId == wallet?.id);
                setTransactions(filteredTransactions);
            } else {
                setTransactions(userTransactions);
            }
        }
        filterTransactions();
    }, [wallet]);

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
        const today = new Date();
        const labels: string[] = [];
        const incomeTotals = new Array(12).fill(0);
        const expenseTotals = new Array(12).fill(0);

        // 1. Generate Labels (Same as before)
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
                const isTransfer = t.walletDestinationId && t.walletDestinationId !== 0;

                if (isTransfer) {
                    // SCENARIO A: Viewing "All Wallets" (wallet?.id === 0)
                    // We IGNORE transfers because money didn't leave your possession.
                    // It prevents "Fake Income" or "Fake Expense" spikes.
                    if (wallet?.id === 0) return;

                    // SCENARIO B: Viewing Specific Wallet
                    if (t.walletDestinationId === wallet?.id) {
                        // I am the Receiver -> Treat as INCOME (Green)
                        incomeTotals[index] += t.amount;
                    } else {
                        // I am the Sender -> Treat as EXPENSE (Red)
                        expenseTotals[index] += t.amount;
                    }
                }
                else {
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
    }, [transactions, categories, wallet?.id]);

    useEffect(() => {
        if (wallets.length > 0 && wallet.id === 0) {
            setWallet(wallets[0]);
        }
    }, [wallets, wallet]);

    const confirmDeletion = (id: number, deletionFunction: (id: number) => Promise<void>) => {
        setIdToDelete(id);
        setFunctionToDelete(() => deletionFunction);
    }

    const deleteWithId = async () => {
        setIsDeleting(true);
        try {
            await functionToDelete(idToDelete);
        } catch (error) {
            console.error(error);
        }
        setIsDeleting(false);
        toast.success("Deleted successfully!");
    }

    const sendWalletToDeletion = async (id: number) => {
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

    const deleteAllTransactions = async () => {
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

    return (<>
        <style>{`
            .btn-danger-hover:hover {
                background-color: #dc3546a9;
                color: white !important;
                font-weight: bold;
            }
            ::-webkit-scrollbar {
                width: 8px;
                height: 8px;
            }

            ::-webkit-scrollbar-track {
                background: rgba(0, 0, 0, 0.05);
            }

            ::-webkit-scrollbar-thumb {
                background: #0d6efd; /* Bootstrap Primary Blue */
                border-radius: 10px;
            }

            ::-webkit-scrollbar-thumb:hover {
                background: #0b5ed7; /* Darker Blue */
            }

                `}
        </style>
        <div>
            {isLoading ? (
                <div className="text-center mt-5 pt-5" >
                    <div className="spinner-border" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            ) : (
                <>
                    {
                        wallets.length > 0 ? (
                            <>
                                <div className="bg-primary w-100 py-3 px-3 d-flex flex-wrap g-3 justify-content-between align-items-center sticky-top z-1" style={{ top: "60px" }}>
                                    <div className="col-12 col-lg-6 d-flex align-items-center">
                                        <h1 className="text-light m-0 me-4">Dashboard</h1>
                                        <p className={`fs-2 m-0 fw-bold ${wallet.balance < 0 ? 'text-danger' : 'text-light'}`}>${wallet.balance}</p>
                                    </div>
                                    <div className="d-flex col-12 col-lg-6 justify-content-lg-end justify-content-between mt-lg-0 mt-3 align-items-center">
                                        <div className="d-flex align-items-center">
                                            <button className="btn btn-light dropdown-toggle d-flex align-items-center" type="button" data-bs-toggle="dropdown"
                                                aria-expanded="false">
                                                <i className="bi bi-wallet2 p-0 m-0 mr-2"></i>
                                                <p className="p-0 m-0 ms-2 me-1">{wallet?.name || "Select Wallet"}</p>
                                            </button>
                                            <ul className="dropdown-menu dropdown-menu-end text-black" id="dropdown">
                                                {wallets.map(wallet => (
                                                    <li key={wallet?.id} >
                                                        <Link className="dropdown-item" role="button" href="#" onClick={() => setWallet(wallet)}>
                                                            {wallet?.name}
                                                        </Link>
                                                    </li>
                                                ))}
                                                <li><hr className="dropdown-divider" /></li>
                                                <li key={wallet?.id} className="px-1 rounded rounded-5" >
                                                    <Link className="dropdown-item fw-bold text-danger btn-danger-hover" role="button" href="#"
                                                        data-bs-toggle="modal"
                                                        data-bs-target="#confirmDeletionModal"
                                                        onClick={() => confirmDeletion(wallet?.id, sendWalletToDeletion)}>
                                                        Delete current wallet
                                                    </Link>
                                                </li>
                                            </ul>
                                        </div>
                                        <div className="d-flex align-items-center ms-2">
                                            <button
                                                type="button"
                                                className="btn btn-light m-auto rounded-pill fw-bold"
                                                data-bs-toggle="modal"
                                                data-bs-target="#walletCreationModal"
                                            >
                                                <i className="bi bi-plus-lg fs-5"></i>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                {categories.length > 0 ? (
                                    <div className="d-flex justify-content-between border w-100">
                                        <div className="d-flex px-3 overflow-auto mt-4 pb-3 w-100">
                                            {categoriesWithTotals.map(category => (
                                                <div
                                                    className="me-3 flex-shrink-0 border rounded px-3 py-4"
                                                    style={{ width: "25vw", maxWidth: "400px", minWidth: "128px" }}
                                                    key={category.id}
                                                >
                                                    <div className="card-body">
                                                        <h5 className="card-title d-flex justify-content-between align-items-center">
                                                            <span className="text-truncate" style={{ maxWidth: "150px" }} title={category.name}>
                                                                {category.name}
                                                            </span>
                                                            <i
                                                                className="bi bi-trash text-danger icon-hover"
                                                                role="button"
                                                                data-bs-toggle="modal"
                                                                data-bs-target="#confirmDeletionModal"
                                                                onClick={() => confirmDeletion(category.id, sendCategoryToDeletionById)}
                                                            ></i>
                                                        </h5>

                                                        <p className="card-text text-muted small mb-2">
                                                            {category.transactionType === 1 ? "Income" : "Expense"}
                                                        </p>

                                                        <h4 className={category.transactionType === 1 ? "text-success fw-bold" : "text-danger fw-bold"}>
                                                            ${category.total.toFixed(2)}
                                                        </h4>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="d-flex align-items-center border-start px-5">
                                            <button
                                                type="button"
                                                className="btn btn-primary btn-lg m-auto rounded-pill"
                                                data-bs-toggle="modal"
                                                data-bs-target="#categoryModal"
                                            >
                                                <i className="bi bi-plus-lg fs-3"></i>
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="d-flex w-100 justify-content-between border">
                                        <div className="d-flex align-items-center flex-grow-1 px-5 py-3 my-4">
                                            <div
                                                className="bg-secondary bg-opacity-10 text-secondary rounded-circle d-flex align-items-center 
                                            justify-content-center me-4 flex-shrink-0"
                                                style={{ width: '80px', height: '80px' }}>
                                                <i className="bi bi-tags fs-1"></i>
                                            </div>
                                            <div>
                                                <h4 className="fw-bold mb-1">No categories found</h4>
                                                <p className="text-muted mb-0">
                                                    It looks like you haven't created a category yet.
                                                    <br className="d-none d-md-block" />
                                                    Start managing your money now.
                                                </p>
                                            </div>
                                        </div>
                                        <div className="d-flex align-items-center border-start px-5">
                                            <button
                                                type="button"
                                                className="btn btn-primary btn-lg m-auto rounded-pill"
                                                data-bs-toggle="modal"
                                                data-bs-target="#categoryModal"
                                            >
                                                <i className="bi bi-plus-lg fs-3"></i>
                                            </button>
                                        </div>
                                    </div>
                                )}
                                <div className="row g-1 p-1 w-100" style={{ height: "calc(100vh - 350px)" }}>
                                    <div className="col-12 col-lg-6">
                                        <div className="d-flex flex-column border rounded shadow-sm h-100">
                                            {transactions.length > 0 ?
                                                (
                                                    <>
                                                        <div className="row g-4 p-3 w-100">
                                                            <div className="col-12 col-lg-8 d-flex flex-column align-items-start pe-0">
                                                                <h2 className="mb-2">Transaction History</h2>
                                                                <div className="d-flex align-items-center">
                                                                    <p className="fw-bold fs-5 my-0 me-2">Filter by:</p>
                                                                    <div className="dropdown">
                                                                        <button className="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                                                            {time ? `${time} month${time > 1 ? "s" : ''}` : "No time"}
                                                                        </button>
                                                                        <ul className="dropdown-menu">
                                                                            <li><Link className="dropdown-item" href="#" onClick={() => setTime(null)}>No time</Link></li>
                                                                            <li><Link className="dropdown-item" href="#" onClick={() => setTime(1)}>1 month</Link></li>
                                                                            <li><Link className="dropdown-item" href="#" onClick={() => setTime(2)}>2 months</Link></li>
                                                                            <li><Link className="dropdown-item" href="#" onClick={() => setTime(3)}>3 months</Link></li>
                                                                        </ul>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="col-12 col-lg-4 d-flex pe-0 justify-content-end align-items-center gap-2">                                                                {transactions.length > 1 &&
                                                                <button className="btn btn-danger py-0 h-75"
                                                                    data-bs-toggle="modal"
                                                                    data-bs-target="#confirmDeletionModal"
                                                                    onClick={() => confirmDeletion(0, deleteAllTransactions)}
                                                                >
                                                                    <p className="p-0 m-0 fw-bold">Delete all transactions</p>
                                                                </button>
                                                            }
                                                                {categories.length > 0 &&
                                                                    <button
                                                                        type="button"
                                                                        className="btn btn-primary rounded-circle shadow-sm d-flex justify-content-center align-items-center ms-3"
                                                                        style={{ width: "50px", height: "50px" }}
                                                                        data-bs-toggle="modal"
                                                                        data-bs-target="#transactionModal"
                                                                    >
                                                                        <i className="bi bi-plus-lg fs-4"></i>
                                                                    </button>
                                                                }
                                                            </div>
                                                        </div>
                                                        <div className="table-responsive overflow-y-auto flex-grow-1"
                                                            style={{ maxHeight: "500px" }}>
                                                            <table className="table table-hover mb-0 w-100"
                                                                style={{ maxHeight: "30px" }}
                                                            >
                                                                <thead className="table-striped">
                                                                    <tr>
                                                                        <th className="py-3 ps-4 position-sticky top-0 z-0" role="button" onClick={() => requestSort('id')}>
                                                                            # {sortConfig.key === 'id' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}
                                                                        </th>
                                                                        <th className="py-3 ps-4 position-sticky top-0 z-0" role="button" onClick={() => requestSort('amount')}>
                                                                            Amount {sortConfig.key === 'amount' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}
                                                                        </th>
                                                                        <th className="py-3 ps-4 position-sticky top-0 z-0" role="button" onClick={() => requestSort('categoryId')}>
                                                                            Category {sortConfig.key === 'categoryId' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}
                                                                        </th>
                                                                        <th className="py-3 ps-4 position-sticky top-0 z-0" role="button" onClick={() => requestSort('walletId')}>
                                                                            From {sortConfig.key === 'walletId' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}
                                                                        </th>
                                                                        <th className="py-3 ps-4 position-sticky top-0 z-0" >
                                                                            To
                                                                        </th>
                                                                        <th className="py-3 ps-4 position-sticky top-0 z-0" role="button" onClick={() => requestSort('date')}>
                                                                            Date {sortConfig.key === 'date' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}
                                                                        </th>
                                                                        {/* Empty header for edit button */}
                                                                        {categories.length > 0 &&
                                                                            <th className="py-3 ps-4 position-sticky top-0 z-0" ></th>
                                                                        }
                                                                    </tr>
                                                                </thead>
                                                                <tbody className="table-group-divider">
                                                                    {sortedTransactions.map(transaction => {
                                                                        const category = categories.find(c => c.id === transaction.categoryId);

                                                                        // 1. Is this a Transfer? (Does it have a destination?)
                                                                        const isTransfer = !!transaction.walletDestinationId && transaction.walletDestinationId !== 0;

                                                                        // 2. Logic to decide Green vs Red
                                                                        let isPositive = false; // Default to Red (Expense/Sending)

                                                                        if (isTransfer) {
                                                                            // TRANSFER LOGIC:
                                                                            // If I am the Destination, it's positive (Green).
                                                                            // If I am the Sender (walletId), it's negative (Red).
                                                                            if (wallet?.id === transaction.walletDestinationId) {
                                                                                isPositive = true;
                                                                            }
                                                                        } else {
                                                                            // STANDARD LOGIC:
                                                                            // Income (Type 1) is Green. Expense (Type 2) is Red.
                                                                            if (category?.transactionType === 1) {
                                                                                isPositive = true;
                                                                            }
                                                                        }

                                                                        return (
                                                                            <tr key={transaction.id}>
                                                                                <td className="ps-4 text-muted small" >{transaction.id}</td>

                                                                                {/* 3. Apply the Color and Sign */}
                                                                                <td className={`fw-bold ${transaction.categoryId ? (isPositive ? 'text-success' : 'text-danger') : 'text-warning'}`} >
                                                                                    {transaction.categoryId ? (isPositive ? '+' : '-') : ''}
                                                                                    ${transaction.amount}
                                                                                </td>

                                                                                <td >
                                                                                    {/* 4. Show "Transfer" badge if it is one */}
                                                                                    {isTransfer ? (
                                                                                        <span className="badge bg-info text-dark">
                                                                                            <i className="bi bi-arrow-left-right me-1"></i> Transfer
                                                                                        </span>
                                                                                    ) : (
                                                                                        <span className="badge bg-warning text-dark border">
                                                                                            {category?.name || "Unknown"}
                                                                                        </span>
                                                                                    )}
                                                                                </td>

                                                                                <td >{wallets.find(w => w.id === transaction.walletId)?.name || "-"}</td>
                                                                                <td >{wallets.find(w => w.id === transaction.walletDestinationId)?.name || "-"}</td>
                                                                                <td >{new Date(transaction.date).toLocaleDateString("en-US")}</td>
                                                                                {categories.length > 0 &&
                                                                                    <td
                                                                                        onClick={() => setTransactionToUpdate(transaction)}
                                                                                        data-bs-toggle="modal"
                                                                                        data-bs-target="#transactionUpdateModal"
                                                                                        role="button"
                                                                                    ><i className="bi bi-pencil-square"></i></td>
                                                                                }
                                                                            </tr>
                                                                        );
                                                                    })}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    </>
                                                )
                                                :
                                                (
                                                    <div className="d-flex flex-column justify-content-center align-items-center h-100 py-5 my-5 flex-wrap">
                                                        <i className="bi bi-cash-stack fs-1"></i>
                                                        <h1>No transactions yet</h1>
                                                        {categories.length > 0 ?
                                                            <button
                                                                type="button"
                                                                className="btn btn-primary shadow-sm d-flex justify-content-center align-items-center"
                                                                data-bs-toggle="modal"
                                                                data-bs-target="#transactionModal"
                                                            >
                                                                <i className="bi bi-plus-lg"></i>
                                                                <p className="p-0 m-0">Make your first transaction</p>
                                                            </button>
                                                            :
                                                            <p>Obs.: You can't have transactions without category/wallet</p>
                                                        }
                                                    </div>
                                                )
                                            }
                                        </div>
                                    </div>
                                    <div className="col-12 col-lg-6"
                                    >
                                        <div className="d-flex flex-column justify-content-between border rounded shadow-sm p-3 h-100"
                                            style={{ maxHeight: "calc(100vh - 360px)" }}
                                        >
                                            <h2>Balance</h2>
                                            <div className="position-relative h-100"
                                                style={{ maxHeight: "100%" }} >
                                                <Bar options={options} data={chartData} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="bg-primary ps-4 pe-4 py-2 d-flex justify-content-between align-items-center sticky-top" style={{ top: "86px", zIndex: 1000 }}>
                                    <h1 className="text-light">Dashboard</h1>
                                    <div>
                                        <div className="d-flex align-items-center">
                                            <button className="btn btn-light h-25 d-flex align-items-center" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                                <i className="bi bi-wallet2 mr-2"></i>
                                                <p className="p-0 m-0 ms-2">No wallets.</p>
                                            </button>
                                            <ul className="dropdown-menu">
                                                <li className="ps-3">No wallets.</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                                <div className="container d-flex justify-content-center my-5">
                                    <div className="text-center p-5 rounded-4 shadow-sm " style={{ maxWidth: "400px", width: "100%" }}>

                                        <div className="mb-3 opacity-50">
                                            <i className="bi bi-wallet2" style={{ fontSize: "4rem" }}></i>
                                        </div>

                                        <h2 className="fw-bold ">No wallets found</h2>
                                        <p className="text-muted mb-4">
                                            It looks like you haven't created a wallet yet. Start tracking your money now.
                                        </p>

                                        <button
                                            type="button"
                                            className="btn btn-primary btn-lg w-100 rounded-pill fw-bold"
                                            data-bs-toggle="modal"
                                            data-bs-target="#walletCreationModal"
                                        >
                                            <i className="bi bi-plus-lg me-2"></i>
                                            Create Wallet
                                        </button>

                                    </div>
                                </div>
                            </>
                        )
                    }
                    <CategoryCreationModal isCreating={isCreating} error={error} categoryCreation={categoryCreation} handleCategoryCreation={handleCategoryCreation} setCategoryCreation={setCategoryCreation} />
                    <WalletCreationModal isCreating={isCreating} error={error} walletCreation={walletCreation} handleWalletCreation={handleWalletCreation} setWalletCreation={setWalletCreation} />
                    <TransactionCreationModal wallets={wallets} categories={categories} error={error} transactionCreation={transactionCreation}
                        handleTransactionCreation={handleTransactionCreation} setTransactionCreation={setTransactionCreation} isCreating={isCreating} />
                    <TransactionUpdateModal deleteTransactionRow={deleteTransactionRow} deletingTransaction={deletingTransaction} updatingTransaction={updatingTransaction}
                        setTransactionToUpdate={setTransactionToUpdate} transactionToUpdate={transactionToUpdate} wallets={wallets} updateTransaction={sendTransactionToUpdate}
                        categories={categories} error={error}
                    />
                    <ConfirmDeletionModal deleteById={deleteWithId} isDeleting={isDeleting} />
                    <ToastContainer
                        position="bottom-right"
                    />
                </>
            )
            }
        </div >
    </>
    )
}   