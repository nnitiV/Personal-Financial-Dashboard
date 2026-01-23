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
import { Category, CategoryCreation, SortConfig, Transaction, TransactionCreation, Wallet, WalletCreation } from "@/types/dashboard.type";
import { useDashboard } from "@/features/dashboard/hooks/useDashboard";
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

export default function DashboardPage() {
    const {
        wallet,
        setWallet,
        wallets,
        walletCreation,
        setWalletCreation,
        categories,
        categoriesWithTotals,
        categoryCreation,
        setCategoryCreation,
        transactions,
        setTransactions,
        transactionToUpdate,
        setTransactionToUpdate,
        transactionCreation,
        sortedTransactions,
        error,
        isLoading,
        isCreating,
        isDeleting,
        deletingTransaction,
        setTransactionCreation,
        updatingTransaction,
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
    } = useDashboard();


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
                                                        onClick={() => confirmDeletion(wallet?.id, handleWalletDeletion)}>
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
                                                                onClick={() => confirmDeletion(category.id, handleCategoryDeletionById)}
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
                    <TransactionUpdateModal deleteTransactionRow={handleDeleteTransactionRow} deletingTransaction={deletingTransaction} updatingTransaction={updatingTransaction}
                        setTransactionToUpdate={setTransactionToUpdate} transactionToUpdate={transactionToUpdate} wallets={wallets} updateTransaction={handleTransactionUpdate}
                        categories={categories} error={error}
                    />
                    <ConfirmDeletionModal deleteById={handleDeleteWithId} isDeleting={isDeleting} />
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