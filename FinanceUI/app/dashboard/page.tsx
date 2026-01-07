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
import { addCategory, addTransaction, addWallet, deleteTransactionById, getAllCategories, getAllTransactions, getAllWalletsFromUser, updateTransaction } from "@/features/auth/services/wallet-service";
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
    const [transactionIdToDelete, setTransactionIdToDelete] = useState<number>(0);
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
                const userTransactions = await getAllTransactions();
                setTransactions(userTransactions);
                setTransactionCreation({
                    categoryId: 0,
                    walletId: 0,
                    amount: 0,
                    walletDestinationId: 0
                });
                // Optional: Close modal here
                document.getElementById('close-transaction-modal')?.click();
            }
        } catch (e) {
            console.log("Error.");
            setError((e as Error).message);
        }
    }

    const sendTransactionToUpdate = async (e: FormEvent) => {
        setUpdatingTransaction(true);
        console.log("Updating transaction...");
        console.log(transactionToUpdate);
        try {
            await updateTransaction(transactionToUpdate);
            let transactionsUpdated = transactions;
            transactions[transactionsUpdated.findIndex(transaction => transaction.id == transactionToUpdate.id)] = transactionToUpdate;
            setTransactions(transactions)
            requestSort(null);
            document.getElementById("closeTransactionUpdateModal")?.click();
        } catch (error) {
            console.log(error);
        }
        setUpdatingTransaction(false);
    };

    const deleteTransactionRow = async (transactionId: number) => {
        setDeletingTransaction(true);
        console.log("Deleting transaction id " + transactionId);
        try {
            await deleteTransactionById(transactionId);
            setTransactions(transactions.filter(transaction => transaction.id != transactionId));
            document.getElementById("closeTransactionUpdateModal")?.click();
        } catch (error) {
            console.log(error);
        }
        setDeletingTransaction(false);
    }

    useEffect(() => {
        setIsLoading(true);
        const getAllWallets = async () => {
            const userWallets: Wallet[] = await getAllWalletsFromUser();
            setWallet(userWallets[0]);
            setWallets(userWallets);
            const userTransactions: Transaction[] = await getAllTransactions();
            userTransactions.filter(transaction => transaction.walletId != userWallets[0].id || transaction.walletDestinationId == userWallets[0].id)
            setTransactions(userTransactions);
            const userCategories: Category[] = await getAllCategories();
            setCategories(userCategories);
        }
        getAllWallets();
        setIsLoading(false);
    }, [])

    useEffect(() => {
        const filterTransactions = async () => {
            const userTransactions: Transaction[] = await getAllTransactions();
            const filteredTransactions: Transaction[] = userTransactions.filter(transaction => transaction.walletId == wallet.id || transaction.walletDestinationId == wallet.id)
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
        const totalsMap = transactions.reduce((acc, t) => {
            const id = t.categoryId;
            acc[id] = (acc[id] || 0) + t.amount;
            return acc;
        }, {} as Record<number, number>);
        return categories.map(cat => ({
            ...cat,
            total: totalsMap[cat.id] || 0
        }));
    }, [categories, transactions]);

    const chartData = useMemo(() => {
        const today = new Date();
        const labels: string[] = [];
        const incomeTotals = new Array(12).fill(0);
        const expenseTotals = new Array(12).fill(0);

        // 1. Generate Labels for the last 12 months (Left = Oldest, Right = Newest)
        // We loop 11 down to 0 so the chart goes from [11 months ago] -> [Today]
        for (let i = 11; i >= 0; i--) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            // Creates labels like "Jan", "Feb" (or "Jan 24" if you want)
            labels.push(d.toLocaleString('en-US', { month: 'short' }));
        }

        transactions.forEach(t => {
            const tDate = new Date(t.date);

            // 2. Calculate "Months Ago"
            // This math handles different years correctly (e.g. Dec 2025 vs Jan 2026)
            const monthsAgo = (today.getFullYear() - tDate.getFullYear()) * 12 +
                (today.getMonth() - tDate.getMonth());

            // 3. Only include transactions from 0 to 11 months ago
            if (monthsAgo >= 0 && monthsAgo < 12) {
                // Map "0 months ago" (Today) to index 11 (End of chart)
                // Map "11 months ago" to index 0 (Start of chart)
                const index = 11 - monthsAgo;

                const category = categories.find(c => c.id === t.categoryId);
                if (category) {
                    if (category.transactionType === 1) {
                        incomeTotals[index] += t.amount;
                    } else if (category.transactionType === 2) {
                        expenseTotals[index] += t.amount;
                    }
                }
            }
        });

        return {
            labels, // 👈 Now dynamic!
            datasets: [
                {
                    label: 'Income',
                    data: incomeTotals,
                    backgroundColor: 'rgba(75, 192, 192, 0.6)',
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderRadius: 4,
                },
                {
                    label: 'Expense',
                    data: expenseTotals,
                    backgroundColor: 'rgba(255, 99, 132, 0.6)',
                    borderColor: 'rgba(255, 99, 132, 1)',
                    borderRadius: 4,
                },
            ],
        };
    }, [transactions, categories]);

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
                                        <ul className="dropdown-menu">
                                            {wallets.map(wallet => (
                                                <li key={wallet.id}><a className="dropdown-item" href="#" onClick={() => setWallet(wallet)}>{wallet.name}</a></li>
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
                                                        <h5 className="card-title">{category.name}</h5>
                                                        <p className="card-text">Type: {category.transactionType === 1 ? "Income" : "Expense"}</p>
                                                        <p className="card-text fw-bold text-success">
                                                            ${category.total.toFixed(2)}
                                                        </p>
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
                                                        <p className="fs-5 fw-bold text-danger">Click the row to update or delete it.</p>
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
                                                                {sortedTransactions.map(transaction => (
                                                                    <tr key={transaction.id}
                                                                        onClick={() => setTransactionToUpdate(transaction)}
                                                                        data-bs-toggle="modal"
                                                                        data-bs-target="#transactionUpdateModal"
                                                                    >
                                                                        <td>{transaction.id}</td>
                                                                        <td>${transaction.amount.toFixed(2)}</td>
                                                                        <td>{categories.find(c => c.id == transaction.categoryId)?.name}</td>
                                                                        <td>{wallets.find(w => w.id == transaction.walletId)?.name}</td>
                                                                        <td>{wallets.find(w => w.id == transaction.walletDestinationId)?.name || "-"}</td>
                                                                        <td>{new Date(transaction.date).toLocaleDateString("en-US")}</td>
                                                                    </tr>
                                                                ))}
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