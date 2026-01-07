import { BASE_ROUTE_URL, URL } from "@/constants"
import { getLoggedUserToken } from "./auth-service";
import { Transaction, TransactionCreation } from "@/app/dashboard/page";

export const addWallet = async (wallet: { name: string, balance: number }) => {
    const token = await getLoggedUserToken();

    const res = await fetch(`${BASE_ROUTE_URL}/wallets`, {
        method: "POST",
        body: JSON.stringify({ name: wallet.name, balance: wallet.balance }),
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    });

    if (!res.ok) {
        const err = await res.text();
        throw new Error(err || "Wallet creation failed.");
    }

    const walletRegistered = await res.json();
    console.log("Wallet registered: " + walletRegistered);
    return walletRegistered;
}

export const getAllWalletsFromUser = async () => {
    const token = await getLoggedUserToken();
    const res = await fetch(`${BASE_ROUTE_URL}/wallets`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    })

    if (!res.ok) {
        throw new Error(await res.text() || "Fetching all wallets failed");
    }

    return await res.json();
}

export const getAllCategories = async () => {
    const token = await getLoggedUserToken();
    const res = await fetch(`${BASE_ROUTE_URL}/categories`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    })

    if (!res.ok) {
        throw new Error(await res.text() || "Fetching all categories failed");
    }

    return await res.json();
}

export const addCategory = async (category: { name: string, description: string, transactionType: number }) => {
    const token = await getLoggedUserToken();
    const res = await fetch(`${BASE_ROUTE_URL}/categories`, {
        method: "POST",
        body: JSON.stringify(category),
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    })

    if (!res.ok) {
        throw new Error(await res.text() || "Creating category failed");
    }

    return await res.json();
}

export const getAllTransactions = async () => {
    const token = await getLoggedUserToken();
    const res = await fetch(`${BASE_ROUTE_URL}/transactions`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    })
    if (!res.ok) {
        throw new Error(await res.text() || "Error fetching all transactions.");
    }

    return await res.json();
}

export const addTransaction = async (transaction: TransactionCreation) => {
    const token = await getLoggedUserToken();
    console.log("Saving transaction:", transaction);
    const res = await fetch(`${BASE_ROUTE_URL}/transactions`, {
        method: "POST",
        body: JSON.stringify(transaction),
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    });


    if (!res.ok) {
        throw new Error(await res.text() || "Error adding new transaction.");
    }

    return await res.json();
}

export const deleteTransactionById = async (transactionId: number) => {
    const token = await getLoggedUserToken();
    const res = await fetch(`${BASE_ROUTE_URL}/transactions/${transactionId}`, {
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    if (!res.ok) {
        throw new Error(await res.text() || 'Error deleting transaction.');
    }

    return await res.json();
}

export const updateTransaction = async (transaction: Transaction) => {
    const token = await getLoggedUserToken();
    const res = await fetch(`${BASE_ROUTE_URL}/transactions`, {
        method: "PUT",
        body: JSON.stringify(transaction),
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    })

    if (!res.ok) {
        throw new Error(await res.text() || "Error updating transaction.");
    }

    return await res.json();
}

export const deleteWalletById = async (walletId: number) => {
    const token = await getLoggedUserToken();
    const res = await fetch(`${BASE_ROUTE_URL}/wallets/${walletId}`, {
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    })

    if (!res.ok) {
        throw new Error(await res.text() || "Could not delete wallet.")
    }

    return await res.json();
}
export const deleteCategoryById = async (categoryId: number) => {
    const token = await getLoggedUserToken();
    const res = await fetch(`${BASE_ROUTE_URL}/categories/${categoryId}`, {
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${token}`
        }
    })

    if (!res.ok) {
        throw new Error(await res.text() || "Could not delete category.")
    }

    return await res.json();
}