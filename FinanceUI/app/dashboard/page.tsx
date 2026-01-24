"use client";
import { useDashboard } from "@/features/dashboard/hooks/useDashboard";
import DashboardCustomStyles from "@/features/dashboard/components/dashboardCustomStyles";
import Loading from "@/components/layout/loading";
import WalletsHeader from "@/features/dashboard/components/walletsHeader";
import CategoriesSection from "@/features/dashboard/components/categoriesSection";
import EmptyCategory from "@/features/dashboard/components/emptyCategory";
import TransactionHistory from "@/features/dashboard/components/transactionHistory";
import EmptyTransactions from "@/features/dashboard/components/emptyTransactions";
import Chart from "@/features/dashboard/components/chart";
import EmptyDashboard from "@/features/dashboard/components/emptyDashboard";
import DashboardDialogs from "@/features/dashboard/components/dashboardDialogs";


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
        <DashboardCustomStyles />
        <div>
            {isLoading ? (
                <Loading />
            ) : (
                <>
                    {
                        wallets.length > 0 ? (
                            <>
                                <WalletsHeader confirmDeletion={confirmDeletion} handleWalletDeletion={handleWalletDeletion} setWallet={setWallet}
                                    wallet={wallet} wallets={wallets} />
                                {categories.length > 0 ? (
                                    <CategoriesSection categoriesWithTotals={categoriesWithTotals} confirmDeletion={confirmDeletion} handleCategoryDeletionById={handleCategoryDeletionById} />
                                ) : (
                                    <EmptyCategory />
                                )}
                                <div className="row g-1 p-1 w-100" style={{ height: "calc(100vh - 350px)" }}>
                                    <div className="col-12 col-lg-6">
                                        <div className="d-flex flex-column border rounded shadow-sm h-100">
                                            {transactions.length > 0 ?
                                                (
                                                    <TransactionHistory categories={categories} confirmDeletion={confirmDeletion} handleDeleteAllTransactions={handleDeleteAllTransactions}
                                                        requestSort={requestSort} setTime={setTime} setTransactionToUpdate={setTransactionToUpdate} sortConfig={sortConfig} sortedTransactions={sortedTransactions}
                                                        time={time} transactions={transactions} wallet={wallet} wallets={wallets}
                                                    />
                                                )
                                                :
                                                (
                                                    <EmptyTransactions categories={categories} />
                                                )
                                            }
                                        </div>
                                    </div>
                                    <Chart chartData={chartData} />
                                </div>
                            </>
                        ) : (
                            <EmptyDashboard />
                        )
                    }
                    <DashboardDialogs wallets={wallets} walletCreation={walletCreation} categories={categories} categoryCreation={categoryCreation}
                        transactionCreation={transactionCreation} transactionToUpdate={transactionToUpdate} isCreating={isCreating}
                        isDeleting={isDeleting} updatingTransaction={updatingTransaction} deletingTransaction={deletingTransaction}
                        error={error} setWalletCreation={setWalletCreation} setCategoryCreation={setCategoryCreation}
                        setTransactionCreation={setTransactionCreation} setTransactionToUpdate={setTransactionToUpdate}
                        handleWalletCreation={handleWalletCreation} handleCategoryCreation={handleCategoryCreation}
                        handleTransactionCreation={handleTransactionCreation} handleTransactionUpdate={handleTransactionUpdate}
                        handleDeleteTransactionRow={handleDeleteTransactionRow} handleDeleteWithId={handleDeleteWithId}
                    />
                </>
            )
            }
        </div >
    </>
    )
}   