import CategoryCreationModal from "@/components/dashboard/categoryCreationModal"
import ConfirmDeletionModal from "@/components/dashboard/confirmDeletionModal"
import TransactionCreationModal from "@/components/dashboard/transactionCreationModal"
import { TransactionUpdateModal } from "@/components/dashboard/transactionUpdateModal"
import WalletCreationModal from "@/components/dashboard/walletCreationModal"
import { Category, CategoryCreation, Transaction, TransactionCreation, Wallet, WalletCreation } from "@/types/dashboard.type"
import { Dispatch, FormEvent, SetStateAction } from "react"
import { ToastContainer } from "react-toastify"

type DashboardDialogsProps = {
    wallets: Wallet[];
    walletCreation: WalletCreation;
    categoryCreation: CategoryCreation;
    categories: Category[];
    transactionCreation: TransactionCreation;
    transactionToUpdate: Transaction;
    isCreating: boolean;
    isDeleting: boolean;
    updatingTransaction: boolean;
    deletingTransaction: boolean;
    error: string;
    setWalletCreation: Dispatch<SetStateAction<WalletCreation>>;
    setCategoryCreation: Dispatch<SetStateAction<CategoryCreation>>;
    setTransactionCreation: Dispatch<SetStateAction<TransactionCreation>>;
    setTransactionToUpdate: Dispatch<SetStateAction<Transaction>>;
    handleWalletCreation: (e: FormEvent<Element>) => Promise<void>;
    handleCategoryCreation: (e: FormEvent<Element>) => Promise<void>;
    handleTransactionCreation: (e: FormEvent<Element>) => Promise<void>;
    handleTransactionUpdate: (e: FormEvent<Element>) => Promise<void>;
    handleDeleteTransactionRow: (transactionId: number) => Promise<void>;
    handleDeleteWithId: () => Promise<void>;
}

export default function DashboardDialogs({
    wallets,
    walletCreation,
    categories,
    categoryCreation,
    transactionToUpdate,
    transactionCreation,
    isCreating,
    isDeleting,
    updatingTransaction,
    deletingTransaction,
    error,
    setWalletCreation,
    setCategoryCreation,
    setTransactionCreation,
    setTransactionToUpdate,
    handleWalletCreation,
    handleCategoryCreation,
    handleTransactionCreation,
    handleTransactionUpdate,
    handleDeleteTransactionRow,
    handleDeleteWithId,
}: DashboardDialogsProps) {
    return (
        <>
            <CategoryCreationModal isCreating={isCreating} error={error} categoryCreation={categoryCreation}
                handleCategoryCreation={handleCategoryCreation} setCategoryCreation={setCategoryCreation} />
            <WalletCreationModal isCreating={isCreating} error={error} walletCreation={walletCreation}
                handleWalletCreation={handleWalletCreation} setWalletCreation={setWalletCreation} />
            <TransactionCreationModal wallets={wallets} categories={categories} error={error} transactionCreation={transactionCreation}
                handleTransactionCreation={handleTransactionCreation} setTransactionCreation={setTransactionCreation} isCreating={isCreating} />
            <TransactionUpdateModal deleteTransactionRow={handleDeleteTransactionRow} deletingTransaction={deletingTransaction}
                updatingTransaction={updatingTransaction} setTransactionToUpdate={setTransactionToUpdate} transactionToUpdate={transactionToUpdate}
                wallets={wallets} updateTransaction={handleTransactionUpdate} categories={categories} error={error} />
            <ConfirmDeletionModal deleteById={handleDeleteWithId} isDeleting={isDeleting} />
            <ToastContainer position="bottom-right" />
        </>
    )
}