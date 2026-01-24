import { Wallet, WalletCreation } from "@/types/dashboard.type";
import { Dispatch, FormEvent, SetStateAction, useEffect, useState } from "react";
import { addWallet, deleteWalletById, getAllWalletsFromUser } from "../../services/dashboardService";
import { toast } from "react-toastify";

type useWalletsProps = {
    setIsCreating: Dispatch<SetStateAction<boolean>>;
    setError: Dispatch<SetStateAction<string>>;
}

export default function useWallets({
    setIsCreating,
    setError
}: useWalletsProps) {
    const [wallets, setWallets] = useState<Wallet[]>([]);
    const [wallet, setWallet] = useState<Wallet>({
        id: 0,
        name: "",
        userId: "",
        balance: 0
    });
    const [walletCreation, setWalletCreation] = useState<WalletCreation>({
        name: "",
        balance: 0
    })

    useEffect(() => {
        if (wallets.length > 0 && wallet.id === 0) {
            setWallet(wallets[0]);
        }
    }, [wallets, wallet]);

    // Wallet - Functions
    const handleWalletCreation = async (e: FormEvent) => {
        setIsCreating(true);
        e.preventDefault();
        setError("");
        try {
            if (!walletCreation.name || walletCreation.name.length <= 2) {
                setError("Please, set a valid wallet name bigger than 2 character.");
                return;
            }
            const result = await addWallet(walletCreation);
            if (result) {
                const userWallets = await getAllWalletsFromUser();
                setWallets(userWallets);
                if (userWallets.length == 1) setWallet(userWallets[0]);
                toast.success("Wallet created successfully!");
            }
            setWalletCreation({
                name: "",
                balance: 0
            })
            document.getElementById("createWalletModal")?.click();
        } catch (error) {
            console.error(error);
        } finally {
            setIsCreating(false);
        }
    }

    const handleWalletDeletion = async (id: number) => {
        try {
            const walletIndex = wallets.findIndex(wallet => wallet?.id == id);
            console.log("Wallet index to delete:", walletIndex);
            if (walletIndex > 0) setWallet(wallets[walletIndex - 1]);
            else setWallet(wallets[walletIndex + 1]);
            setWallets(wallets.filter(wallet => wallet?.id != id));
            await deleteWalletById(id);
            document.getElementById("closeConfirmationModal")?.click();
        } catch (error) {
            console.error(error);
        }
        toast.success("Wallet deleted successfully!");
    }
    return {
        wallet, setWallet,
        wallets, setWallets,
        walletCreation, setWalletCreation,
        handleWalletCreation,
        handleWalletDeletion
    }
}