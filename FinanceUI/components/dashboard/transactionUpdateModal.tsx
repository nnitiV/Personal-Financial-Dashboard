import { Category, Transaction, Wallet } from "@/types/dashboard.type";
import { Dispatch, FormEvent, SetStateAction, useEffect, useState } from "react";

type props = {
    deleteTransactionRow: (transactionId: number) => void;
    updateTransaction: (e: FormEvent) => void;
    deletingTransaction: boolean;
    updatingTransaction: boolean;
    wallets: Wallet[];
    categories: Category[];
    transactionToUpdate: Transaction;
    setTransactionToUpdate: Dispatch<SetStateAction<Transaction>>;
    error: string;
}

export function TransactionUpdateModal({ deleteTransactionRow, deletingTransaction, updateTransaction, wallets, setTransactionToUpdate,
    transactionToUpdate, updatingTransaction, categories, error
}: props) {
    const [hasDestination, setHasDestination] = useState<boolean>(false);
    const handleCheckboxCheck = (checked: boolean) => {
        setHasDestination(checked)
        if (checked) setTransactionToUpdate(prevTransaction => ({
            ...prevTransaction,
            walletDestinationId: 0
        }))
        else setTransactionToUpdate(prevTransaction => ({
            ...prevTransaction,
            walletDestinationId: null
        }))
    }

    const handleClose = () => {
        setHasDestination(false);
        setTransactionToUpdate(prevTransaction => ({
            ...prevTransaction,
            walletDestinationId: 0
        }))
    }

    useEffect(() => {
        if (transactionToUpdate.walletDestinationId && transactionToUpdate.walletDestinationId > 0) {
            console.log(transactionToUpdate);
            setHasDestination(true);
        }
    }, [transactionToUpdate])

    return (
        <div className="modal" id="transactionUpdateModal" tabIndex={-1}>
            <div className="modal-dialog">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Delete transaction #{transactionToUpdate.id}</h5>
                        <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div className="modal-body">
                        {error &&
                            <p className="text-danger bg-danger-subtle py-3 text-center rounded fw-bold">
                                {error}
                            </p>
                        }
                        <form id="create-wallet-form" onSubmit={e => updateTransaction(e)}>
                            <div className="mb-3">
                                <label htmlFor="recipient-name" className="col-form-label">Amount:</label>
                                <input type="number" value={transactionToUpdate.amount} onChange={e => setTransactionToUpdate(prevTransaction => ({
                                    ...prevTransaction,
                                    amount: Number(e.target.value)
                                }))} className="form-control" />
                            </div>
                            <div className="mb-3">
                                <label htmlFor="message-text" className="col-form-label">Wallet from:</label>
                                <select className="form-select" aria-label="Default select example"
                                    onChange={(e) => setTransactionToUpdate(prevTransaction => ({
                                        ...prevTransaction,
                                        walletId: Number(e.target.value),
                                    }))}
                                    defaultValue={transactionToUpdate.walletId}
                                    value={transactionToUpdate.walletId}
                                >
                                    <option value={0} >Select wallet</option>
                                    {wallets.length > 0 &&
                                        wallets.map(wallet => {
                                            if (wallet.id == transactionToUpdate.walletId) {
                                                return (
                                                    <option key={wallet.id} selected value={wallet.id}>{wallet.name}</option>
                                                )
                                            } else if (wallet.id == transactionToUpdate.walletDestinationId) {
                                                return;
                                            } else {
                                                return (
                                                    <option key={wallet.id} value={wallet.id}>{wallet.name}</option>
                                                )
                                            }
                                        })
                                    }
                                </select>
                            </div>
                            <div className="mb-3">
                                <label htmlFor="message-text" className="col-form-label">Category:</label>
                                <select className="form-select" aria-label="Default select example"
                                    onChange={(e) => setTransactionToUpdate(prevTransaction => ({
                                        ...prevTransaction,
                                        categoryId: Number(e.target.value)
                                    }))}
                                    defaultValue={transactionToUpdate.categoryId ? transactionToUpdate.categoryId : 0}
                                    value={transactionToUpdate.categoryId ? transactionToUpdate.categoryId : 0}
                                >
                                    <option value={0} >Select Category</option>
                                    {categories.length > 0 &&
                                        categories.map(category => {
                                            if (category.id == transactionToUpdate.categoryId) {
                                                return (
                                                    <option key={category.id} selected value={category.id}>{category.name}</option>
                                                )
                                            }
                                            else {
                                                return (
                                                    <option key={category.id} value={category.id}>{category.name}</option>
                                                )
                                            }
                                        })
                                    }
                                </select>
                            </div>
                            <div className="form-check">
                                <input className="form-check-input" type="checkbox" checked={hasDestination}
                                    onChange={(e) => handleCheckboxCheck(e.target.checked)} id="check" />
                                <label className="form-check-label" htmlFor="check">
                                    Will it be sent to another Wallet?
                                </label>
                            </div>
                            {hasDestination &&
                                <div className="mb-3">
                                    <label htmlFor="recipient-name" className="col-form-label">Wallet to:</label>
                                    <select className="form-select" aria-label="Default select example"
                                        onChange={(e) => setTransactionToUpdate(prevTransaction => ({
                                            ...prevTransaction,
                                            walletDestinationId: Number(e.target.value)
                                        }))}
                                        defaultValue={transactionToUpdate.walletDestinationId ? transactionToUpdate.walletDestinationId : 0}
                                        value={transactionToUpdate.walletDestinationId ? transactionToUpdate.walletDestinationId : 0}
                                    >
                                        <option value={0}>Select wallet</option>
                                        {wallets.length > 0 &&
                                            wallets.map(wallet => {
                                                if (wallet.id == transactionToUpdate.walletId) return;
                                                return <option key={wallet.id} value={wallet.id}>{wallet.name}</option>
                                            }

                                            )
                                        }
                                    </select>
                                </div>
                            }
                        </form>
                    </div>
                    <div className="modal-footer">
                        <button type="button" id="closeTransactionUpdateModal" className="btn btn-secondary" onClick={handleClose} data-bs-dismiss="modal">Close</button>
                        {updatingTransaction
                            ?
                            <button className="btn btn-warning" type="button" disabled>
                                <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
                                <span className="visually-hidden" role="status">Loading...</span>
                            </button>
                            :
                            <button type="button" className="btn btn-warning text-white" onClick={updateTransaction}>Update</button>
                        }
                        {deletingTransaction
                            ?
                            <button className="btn btn-danger" type="button" disabled>
                                <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
                                <span className="visually-hidden" role="status">Loading...</span>
                            </button>
                            :
                            <button type="button" className="btn btn-danger" onClick={() => deleteTransactionRow(transactionToUpdate.id)}>Delete</button>
                        }
                    </div>
                </div>
            </div>
        </div>
    )
}