import { Category, SortConfig, Transaction, Wallet } from "@/types/dashboard.type";
import Link from "next/link";
import { SetStateAction } from "react";

type TransactionHistoryProps = {
    wallet: Wallet;
    wallets: Wallet[];
    categories: Category[];
    transactions: Transaction[];
    sortedTransactions: Transaction[];
    time: number | null;
    sortConfig: SortConfig;
    handleDeleteAllTransactions: () => Promise<void>;
    setTransactionToUpdate: (value: SetStateAction<Transaction>) => void;
    confirmDeletion: (id: number, deletionFunction: (id: number) => Promise<void>) => void;
    requestSort: (key: keyof Transaction | null) => void;
    setTime: (value: SetStateAction<number | null>) => void;
}

export default function TransactionHistory({
    wallet,
    wallets,
    categories,
    transactions,
    sortedTransactions,
    time,
    sortConfig,
    handleDeleteAllTransactions,
    setTransactionToUpdate,
    confirmDeletion,
    requestSort,
    setTime
}: TransactionHistoryProps) {
    return (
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
                <div className="col-12 col-lg-4 d-flex pe-0 justify-content-end align-items-center gap-2">
                    {transactions.length > 1 &&
                        <button className="btn btn-danger py-0 h-75"
                            data-bs-toggle="modal"
                            data-bs-target="#confirmDeletionModal"
                            onClick={() => confirmDeletion(0, handleDeleteAllTransactions)}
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
}