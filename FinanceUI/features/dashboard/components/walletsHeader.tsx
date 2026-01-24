import { Category, Wallet } from "@/types/dashboard.type"
import Link from "next/link";
import { SetStateAction } from "react";

type WalletsHeaderProps = {
    wallet: Wallet;
    wallets: Wallet[];
    handleWalletDeletion: (id: number) => Promise<void>;
    setWallet: (value: SetStateAction<Wallet>) => void;
    confirmDeletion: (id: number, deletionFunction: (id: number) => Promise<void>) => void
}

export default function WalletsHeader({
    wallet,
    wallets,
    handleWalletDeletion,
    setWallet,
    confirmDeletion,
}: WalletsHeaderProps) {
    return <div className="bg-primary w-100 py-3 px-3 d-flex flex-wrap g-3 justify-content-between align-items-center sticky-top z-1" style={{ top: "60px" }}>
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
}