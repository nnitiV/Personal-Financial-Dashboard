"use client";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react"
import { Bar } from "react-chartjs-2";
import { faker } from '@faker-js/faker';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { addCategory, addTransaction, addWallet, deleteCategoryById, deleteTransactionById, deleteWalletById, getAllCategories, getAllTransactions, getAllWalletsFromUser, updateTransaction } from "@/features/auth/services/wallet-service";
import WalletCreationModal from "@/components/dashboard/walletCreationModal";
import CategoryCreationModal from "@/components/dashboard/categoryCreationModal";
import TransactionCreationModal from "@/components/dashboard/transactionCreationModal";
import { TransactionUpdateModal } from "@/components/dashboard/transactionUpdateModal";
import Link from "next/link";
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
const labels = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'June', 'Augusto', 'September', 'October', 'November', 'December'];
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
    categoryId: number,
    amount: number,
    walletId: number,
    walletDestinationId?: number,
    userId: string,
    date: Date,
}
type SortConfig = {
    key: keyof Transaction | null;
    direction: 'asc' | 'desc';
};
export default function DashboardPage() {
    const [deletingTransaction, setDeletingTransaction] = useState<boolean>(false);
    const [updatingTransaction, setUpdatingTransaction] = useState<boolean>(false);
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: 'asc' });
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
        }
    }

    const handleCategoryCreation = async (e: FormEvent) => {
        e.preventDefault();
        setError("");
        if (!categoryCreation.name || categoryCreation.name.length <= 2) {
            setError("Please, set a valid wallet name bigger than 2 character.");
            return;
        }
        if (categoryCreation.transactionType == 0) {
            setError("Please, select a category type.");
            return;
        }
        try {
            const result = await addCategory(categoryCreation);
            if (result) {
                const userCategories = await getAllCategories();
                setCategories(userCategories);
            }
        } catch (e) {
            setError((e as Error).message);
        }
    }

    const handleTransactionCreation = async (e: FormEvent) => {
        e.preventDefault();
        console.log("Started creation...");
        setError("");
        if (!transactionCreation.categoryId) {
            setError("Please, set a valid category.");
        }
        if (!transactionCreation.walletId) {
            setError("Please, set a valid wallet.");
        }
        if (transactionCreation.amount < 0) {
            setError("Please, set a valid amount.");
        }
        console.log("Transaction to be saved:" + transactionCreation);
        try {
            const result = await addTransaction(transactionCreation);
            if (result) {
                console.log("Saved.");
                const userTransactions: Transaction[] = await getAllTransactions();
                const filteredList = userTransactions.filter(transaction =>
                    transaction.walletId == wallet.id || transaction.walletDestinationId == wallet.id
                );
                setTransactions(filteredList);
                document.getElementById('close-transaction-modal')?.click();
                setTransactionCreation({
                    categoryId: 0,
                    walletId: 0,
                    amount: 0,
                    walletDestinationId: 0
                });
            }
        } catch (e) {
            console.log("Error.");
            setError((e as Error).message);
        }
    }

    const sendTransactionToUpdate = async (e: FormEvent) => {
        setUpdatingTransaction(true);
        try {
            await updateTransaction(transactionToUpdate);
            const updatedList = transactions.map(t =>
                t.id === transactionToUpdate.id ? transactionToUpdate : t
            );
            setTransactions(updatedList);
            document.getElementById("closeTransactionUpdateModal")?.click();
        } catch (error) {
            console.log(error);
        }
        setUpdatingTransaction(false);
    };

    const deleteTransactionRow = async (transactionId: number) => {
        setDeletingTransaction(true);
        try {
            await deleteTransactionById(transactionId);
            setTransactions(transactions.filter(transaction => transaction.id != transactionId));
            document.getElementById("closeTransactionUpdateModal")?.click();
        } catch (error) {
            console.log(error);
        }
        setDeletingTransaction(false);
    }

    const sendCategoryToDeletionById = async (categoryId: number) => {
        try {
            setCategories(categories.filter(category => category.id != categoryId));
            await deleteCategoryById(categoryId);
        } catch (error) {
            console.log(error);
        }
    }

    const sendWalletToDeletion = async (id: number) => {
        console.log(id);
        try {
            const walletIndex = wallets.findIndex(wallet => wallet.id == id);
            if (walletIndex > 0) setWallet(wallets[walletIndex - 1]);
            else setWallet(wallets[walletIndex]);
            setWallets(wallets.filter(wallet => wallet.id != id));
            await deleteWalletById(id);
        } catch (error) {
            console.log(error);
        }
    }

    useEffect(() => {
        console.log("Loading data...")
        const getAllWallets = async () => {
            setIsLoading(true);
            const userWallets: Wallet[] = await getAllWalletsFromUser();
            setWallet(userWallets[0]);
            setWallets(userWallets);
            const userTransactions: Transaction[] = await getAllTransactions();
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
            console.log(wallet.id);
            const filteredTransactions: Transaction[] =
                userTransactions.filter(transaction => transaction.walletId == wallet.id || transaction.walletDestinationId == wallet.id);
            setTransactions(filteredTransactions);
        }
        filterTransactions();
    }, [wallet]);

    useEffect(() => {
        const filterAllTransactions = async () => {
            const dateToFilterBy = new Date();
            let allTransactions: Transaction[] = await getAllTransactions();
            allTransactions = allTransactions.filter(transaction => transaction.walletId === wallet.id);
            if (time) {
                dateToFilterBy.setMonth(dateToFilterBy.getMonth() - time);
                setTransactions(allTransactions.filter(transaction => new Date(transaction.date) > dateToFilterBy));
                console.log(new Date().getUTCMonth());
            } else {
                setTransactions(allTransactions);
            }
        }
        filterAllTransactions();
    }, [time])

    const categoriesWithTotals: Category[] = useMemo(() => {

        // 1. Calculate totals using a readable Reduce function
        const totalsMap = transactions.reduce((runningTotals, transaction) => {
            const categoryId = transaction.categoryId;
            const category = categories.find(c => c.id === categoryId);

            // Initialize the total for this category if it doesn't exist yet
            if (!runningTotals[categoryId]) {
                runningTotals[categoryId] = 0;
            }

            // --- TRANSFER LOGIC ---
            const isTransfer = !!transaction.walletDestinationId && transaction.walletDestinationId !== 0;
            const isReceiver = isTransfer && transaction.walletDestinationId === wallet.id;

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

    }, [categories, transactions, wallet.id]);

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
                    // SCENARIO A: Viewing "All Wallets" (wallet.id === 0)
                    // We IGNORE transfers because money didn't leave your possession.
                    // It prevents "Fake Income" or "Fake Expense" spikes.
                    if (wallet.id === 0) return;

                    // SCENARIO B: Viewing Specific Wallet
                    if (t.walletDestinationId === wallet.id) {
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
    }, [transactions, categories, wallet.id]); // 👈 IMPORTANT: Add 'wallet.id' to dependencies!

    return (<>
        <div style={{ "width": "90vw", "marginLeft": "auto", "marginRight": "auto" }} >
            <div className="text-center d-flex align-items-center justify-content-around m-auto mt-5" style={{ "width": "35vw" }}>
                <h1>Dashboard</h1>
            </div>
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
                                <div className="w-25 m-auto mt-2 d-flex flex-column align-items-center">
                                    <div className="dropdown text-center mb-3">
                                        <button className="btn btn-secondary dropdown-toggle fs-4" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                            {wallet.name}
                                        </button>
                                        <i className="bi bi-trash ms-1 text-danger" role="button" onClick={() => sendWalletToDeletion(wallet.id)}></i>
                                        <ul className="dropdown-menu">
                                            {wallets.map(wallet => (
                                                <li key={wallet.id} >
                                                    <a className="dropdown-item" href="#" onClick={() => setWallet(wallet)}>
                                                        {wallet.name}
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <button
                                        type="button"
                                        className="btn btn-primary btn-lg rounded-pill fw-bold"
                                        data-bs-toggle="modal"
                                        data-bs-target="#exampleModal"
                                    >
                                        <i className="bi bi-plus-lg me-2"></i>
                                        Create Wallet
                                    </button>
                                </div>
                                {categories.length > 0 ? (
                                    <>
                                        <div className="d-flex m-auto justify-content-center mt-5 text-center">
                                            {categoriesWithTotals.map(category => (
                                                <div className="card mr-3" style={{ width: "20vw" }} key={category.id}>
                                                    <div className="card-body">
                                                        <h5 className="card-title">
                                                            {category.name}
                                                            <i className="bi bi-trash ms-1 text-danger" role="button" onClick={() => sendCategoryToDeletionById(category.id)}></i>
                                                        </h5>
                                                        <p className="card-text">Type: {category.transactionType === 1 ? "Income" : "Expense"}</p>
                                                        {
                                                            category.transactionType == 1
                                                                ?
                                                                <p className="card-text fw-bold text-success">
                                                                    ${category.total.toFixed(2)}
                                                                </p>
                                                                :
                                                                <p className="card-text fw-bold text-danger">
                                                                    ${category.total.toFixed(2)}
                                                                </p>
                                                        }
                                                    </div>
                                                </div>
                                            ))}

                                        </div>
                                        <div className="w-100 d-flex align-items-center mt-3">
                                            <button
                                                type="button"
                                                className="btn btn-primary btn-lg m-auto rounded-pill fw-bold"
                                                data-bs-toggle="modal"
                                                data-bs-target="#categoryModal"
                                            >
                                                <i className="bi bi-plus-lg me-2"></i>
                                                Create Category
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="container d-flex justify-content-center my-5">
                                        <div className="text-center p-5 rounded-4 shadow-sm " style={{ maxWidth: "400px", width: "100%" }}>

                                            <div className="mb-3 opacity-50">
                                                <i className="bi bi-tags" style={{ fontSize: "4rem" }}></i>
                                            </div>

                                            <h2 className="fw-bold ">No categories found</h2>
                                            <p className="text-muted mb-4">
                                                It looks like you haven't created a category yet. Start managing your money now.
                                            </p>

                                            <button
                                                type="button"
                                                className="btn btn-primary btn-lg w-100 rounded-pill fw-bold"
                                                data-bs-toggle="modal"
                                                data-bs-target="#categoryModal"
                                            >
                                                <i className="bi bi-plus-lg me-2"></i>
                                                Create Category
                                            </button>
                                        </div>
                                    </div>
                                )}
                                <div className="my-5">
                                    <div className="d-flex">
                                        <h2 className="mr-5">Transaction History</h2>
                                        <button
                                            type="button"
                                            className="btn btn-primary rounded-pill fw-bold fs-5 "
                                            data-bs-toggle="modal"
                                            data-bs-target="#transactionModal"
                                        >
                                            <i className="bi bi-plus-lg me-2"></i>
                                            Add transaction
                                        </button>
                                    </div>
                                    {
                                        transactions.length > 0 ?
                                            (
                                                <>
                                                    <div className="d-flex align-items-center mt-3 mb-2 ">
                                                        <p className="fw-bold fs-4 my-0 mr-3">Filter by:</p>
                                                        <div className="dropdown m-0 ml-3">
                                                            <button className="btn btn-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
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
                                                    <div className="table-responsive">
                                                        <table className="table table-hover">
                                                            <thead>
                                                                <tr>
                                                                    <th role="button" onClick={() => requestSort('id')}>
                                                                        # {sortConfig.key === 'id' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}
                                                                    </th>
                                                                    <th role="button" onClick={() => requestSort('amount')}>
                                                                        Amount {sortConfig.key === 'amount' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}
                                                                    </th>
                                                                    <th role="button" onClick={() => requestSort('categoryId')}>
                                                                        Category {sortConfig.key === 'categoryId' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}
                                                                    </th>
                                                                    <th role="button" onClick={() => requestSort('walletId')}>
                                                                        From {sortConfig.key === 'walletId' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}
                                                                    </th>
                                                                    <th>To</th>
                                                                    <th role="button" onClick={() => requestSort('date')}>
                                                                        Date {sortConfig.key === 'date' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}
                                                                    </th>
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
                                                                        if (wallet.id === transaction.walletDestinationId) {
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
                                                                            <td className="ps-4 text-muted small">{transaction.id}</td>

                                                                            {/* 3. Apply the Color and Sign */}
                                                                            <td className={`fw-bold ${isPositive ? 'text-success' : 'text-danger'}`}>
                                                                                {isPositive ? '+' : '-'}
                                                                                ${transaction.amount}
                                                                            </td>

                                                                            <td>
                                                                                {/* 4. Show "Transfer" badge if it is one */}
                                                                                {isTransfer ? (
                                                                                    <span className="badge bg-info text-dark">
                                                                                        <i className="bi bi-arrow-left-right me-1"></i> Transfer
                                                                                    </span>
                                                                                ) : (
                                                                                    <span className="badge bg-light text-dark border">
                                                                                        {category?.name || "Unknown"}
                                                                                    </span>
                                                                                )}
                                                                            </td>

                                                                            <td>{wallets.find(w => w.id === transaction.walletId)?.name}</td>
                                                                            <td>{wallets.find(w => w.id === transaction.walletDestinationId)?.name || "-"}</td>
                                                                            <td>{new Date(transaction.date).toLocaleDateString("en-US")}</td>
                                                                            <td
                                                                                onClick={() => setTransactionToUpdate(transaction)}
                                                                                data-bs-toggle="modal"
                                                                                data-bs-target="#transactionUpdateModal"
                                                                                role="button"
                                                                            ><i className="bi bi-pencil-square"></i></td>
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
                                                <h4>No transactions yet.</h4>
                                            )
                                    }

                                </div>
                                <div>
                                    <h2>Balance</h2>
                                    <div style={{ position: "relative", height: "500px", width: "100%" }}>
                                        <Bar options={options} data={chartData} />
                                    </div>
                                </div>
                            </>
                        ) : (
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
                                        data-bs-target="#exampleModal"
                                    >
                                        <i className="bi bi-plus-lg me-2"></i>
                                        Create Wallet
                                    </button>
                                </div>
                            </div>
                        )
                    }
                    <CategoryCreationModal error={error} categoryCreation={categoryCreation} handleCategoryCreation={handleCategoryCreation} setCategoryCreation={setCategoryCreation} />
                    <WalletCreationModal error={error} walletCreation={walletCreation} handleWalletCreation={handleWalletCreation} setWalletCreation={setWalletCreation} />
                    <TransactionCreationModal wallets={wallets} categories={categories} error={error} transactionCreation={transactionCreation} handleTransactionCreation={handleTransactionCreation} setTransactionCreation={setTransactionCreation} />
                    <TransactionUpdateModal deleteTransactionRow={deleteTransactionRow} deletingTransaction={deletingTransaction} updatingTransaction={updatingTransaction}
                        setTransactionToUpdate={setTransactionToUpdate} transactionToUpdate={transactionToUpdate} wallets={wallets} updateTransaction={sendTransactionToUpdate}
                    />
                </>
            )
            }
        </div >
    </>
    )
}   