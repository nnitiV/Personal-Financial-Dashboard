import { WalletCreation } from "@/app/dashboard/page";
import { Dispatch, FormEvent, SetStateAction } from "react";

interface WalletModalProps {
    error: string;
    walletCreation: WalletCreation;
    handleWalletCreation: (e: FormEvent) => Promise<void>;
    setWalletCreation: Dispatch<SetStateAction<WalletCreation>>;
    isCreating: boolean;
}

export default function WalletCreationModal({
    error,
    walletCreation,
    handleWalletCreation,
    setWalletCreation,
    isCreating
}: WalletModalProps) {
    return (
        <div className="modal fade" id="walletCreationModal" tabIndex={-1} aria-labelledby="walletCreationModal" aria-hidden="true">
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h1 className="modal-title fs-5" id="walletCreationModal">Wallet creation</h1>
                        <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div className="modal-body">
                        {error &&
                            <p className="text-danger bg-danger-subtle py-3 text-center rounded fw-bold">
                                {error}
                            </p>
                        }
                        <form id="create-wallet-form" onSubmit={e => handleWalletCreation(e)}>
                            <div className="mb-3">
                                <label htmlFor="wallet-name" className="col-form-label">Wallet name:</label>
                                <input type="text" className="form-control" id="wallet-name"
                                    value={walletCreation.name}
                                    onChange={(e) => setWalletCreation(prevWallet => ({
                                        ...prevWallet,
                                        name: e.target.value
                                    }))}
                                />
                            </div>
                            <div className="mb-3">
                                <label htmlFor="wallet-balance" className="col-form-label">Balance:</label>
                                <input type="number" className="form-control" id="wallet-balance"
                                    value={walletCreation.balance}
                                    onChange={(e) => setWalletCreation(prevWallet => ({
                                        ...prevWallet,
                                        balance: Number(e.target.value)
                                    }))}
                                />
                            </div>
                        </form>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        {isCreating ?
                            <button className="btn btn-primary" type="button" disabled>
                                <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
                            </button>
                            :
                            <button type="submit" className="btn btn-primary" form="create-wallet-form" data-bs-dismiss="modal">Create wallet</button>
                        }
                    </div>
                </div>
            </div>
        </div>
    )
}