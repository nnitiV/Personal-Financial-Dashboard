import { Category, TransactionCreation, Wallet } from "@/app/dashboard/page";
import { Dispatch, FormEvent, SetStateAction, useEffect, useState } from "react";

interface TransactionModalProps {
    error: string;
    transactionCreation: TransactionCreation;
    handleTransactionCreation: (e: FormEvent) => Promise<void>;
    setTransactionCreation: Dispatch<SetStateAction<TransactionCreation>>;
    wallets: Wallet[];
    categories: Category[];
    isCreating: boolean;
}

export default function TransactionCreationModal({
    error,
    transactionCreation,
    handleTransactionCreation,
    setTransactionCreation,
    wallets,
    categories,
    isCreating,
}: TransactionModalProps) {
    const [hasDestination, setHasDestination] = useState<boolean>(false);
    const handleCheckboxCheck = (checked: boolean) => {
        setHasDestination(checked)
        if (checked) setTransactionCreation(prevTransaction => ({
            ...prevTransaction,
            walletDestinationId: 0
        }))
    }
    return (
        <div className="modal fade" id="transactionModal" tabIndex={-1} aria-labelledby="transactionModalLabel" aria-hidden="true">
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h1 className="modal-title fs-5" id="transactionModalLabel">Transaction creation</h1>
                        <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div className="modal-body">
                        {error &&
                            <p className="text-danger bg-danger-subtle py-3 text-center rounded fw-bold">
                                {error}
                            </p>
                        }
                        <form id="create-transaction-form" onSubmit={e => handleTransactionCreation(e)}>
                            <div className="mb-3">
                                <label htmlFor="recipient-name" className="col-form-label">Wallet from:</label>
                                <select className="form-select" aria-label="Default select example"
                                    onChange={(e) => setTransactionCreation(prevTransaction => ({
                                        ...prevTransaction,
                                        walletId: Number(e.target.value)
                                    }))}
                                    defaultValue={transactionCreation.walletId}
                                    value={transactionCreation.walletId}
                                >
                                    <option value={0}>Select wallet</option>
                                    {wallets.length > 0 &&
                                        wallets.map(wallet => (
                                            <option key={wallet.id} value={wallet.id}>{wallet.name}</option>
                                        ))
                                    }
                                </select>
                            </div>
                            <div className="mb-3">
                                <label htmlFor="message-text" className="col-form-label">Balance:</label>
                                <input type="number" className="form-control" id="recipient-name"
                                    value={transactionCreation.amount}
                                    onChange={(e) => setTransactionCreation(prevTransaction => ({
                                        ...prevTransaction,
                                        amount: Number(e.target.value)
                                    }))}
                                />
                            </div>
                            <div className="mb-3">
                                <label htmlFor="recipient-name" className="col-form-label">Category:</label>
                                <select className="form-select" aria-label="Default select example"
                                    onChange={(e) => setTransactionCreation(prevTransaction => ({
                                        ...prevTransaction,
                                        categoryId: Number(e.target.value)
                                    }))}
                                    defaultValue={transactionCreation.categoryId}
                                    value={transactionCreation.categoryId}
                                >
                                    <option value={0}>Select category</option>
                                    {categories.length > 0 &&
                                        categories.map(category => (
                                            <option key={category.id} value={category.id}>{category.name}</option>
                                        ))
                                    }
                                </select>
                            </div>
                            {wallets.length > 1 && (
                                <>
                                    <div className="form-check">
                                        <input className="form-check-input" type="checkbox" checked={hasDestination}
                                            onChange={(e) => handleCheckboxCheck(e.target.checked)} id="checkDefault" />
                                        <label className="form-check-label" htmlFor="checkDefault">
                                            Will it be sent to another Wallet?
                                        </label>
                                    </div>
                                    {hasDestination && (
                                        <div className="mb-3">
                                            <label htmlFor="recipient-name" className="col-form-label">Wallet to:</label>
                                            <select className="form-select" aria-label="Default select example"
                                                onChange={(e) => setTransactionCreation(prevTransaction => ({
                                                    ...prevTransaction,
                                                    walletDestinationId: Number(e.target.value)
                                                }))}
                                                defaultValue={transactionCreation.walletDestinationId}
                                                value={transactionCreation.walletDestinationId}
                                            >
                                                <option value={0}>Select wallet</option>
                                                {wallets.length > 0 &&
                                                    wallets.map(wallet => {
                                                        if (wallet.id == transactionCreation.walletId) return;
                                                        return <option key={wallet.id} value={wallet.id}>{wallet.name}</option>
                                                    }

                                                    )
                                                }
                                            </select>
                                        </div>
                                    )}
                                </>
                            )}
                        </form>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" id="close-transaction-modal" data-bs-dismiss="modal">Close</button>
                        {isCreating ?
                            <button className="btn btn-primary" type="button" disabled>
                                <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
                            </button>
                            :
                            <button type="submit" className="btn btn-primary" form="create-transaction-form" onClick={() => setHasDestination(false)}>Create Transaction</button>
                        }
                    </div>
                </div>
            </div>
        </div>
    )
}