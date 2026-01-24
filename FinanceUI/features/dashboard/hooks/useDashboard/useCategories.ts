import { Category, CategoryCreation, Transaction, Wallet } from "@/types/dashboard.type";
import { Dispatch, FormEvent, SetStateAction, useMemo, useState } from "react";
import { addCategory, deleteCategoryById, getAllCategories } from "../../services/dashboardService";
import { toast } from "react-toastify";

type useCategoriesProps = {
    wallet: Wallet;
    transactions: Transaction[];
    setError: Dispatch<SetStateAction<string>>;
    setIsCreating: Dispatch<SetStateAction<boolean>>;
    setTransactions: Dispatch<SetStateAction<Transaction[]>>
}

export default function useCategories({
    wallet,
    transactions,
    setIsCreating,
    setError,
    setTransactions,
}: useCategoriesProps) {
    const [categories, setCategories] = useState<Category[]>([]);
    const [categoryCreation, setCategoryCreation] = useState<CategoryCreation>({
        name: "",
        description: "",
        transactionType: 0
    })

    // Category - Functions
    const handleCategoryCreation = async (e: FormEvent) => {
        setIsCreating(true);
        e.preventDefault();
        setError("");

        if (!categoryCreation.name || categoryCreation.name.length <= 2) {
            setError("Please, set a valid wallet name bigger than 2 character.");
            setIsCreating(false);
            return;
        }
        if (categoryCreation.transactionType == 0) {
            setError("Please, select a category type.");
            setIsCreating(false);
            return;
        }
        const oldCategory = categories.find(c => c.name.toLowerCase() == categoryCreation.name.toLowerCase());
        if (oldCategory != null) {
            setError("You can't create a category with a name that already exists.");
            setIsCreating(false);
            return;
        }

        try {
            const result = await addCategory(categoryCreation);
            if (result) {
                const userCategories = await getAllCategories();
                setCategories(userCategories);
            }
            setCategoryCreation({
                name: "",
                description: "",
                transactionType: 0
            })
            document.getElementById("createCategoryModal")?.click();
            toast.success("Category created successfully!");
        } catch (e) {
            setError((e as Error).message);
        }
        setIsCreating(false);
    }

    const handleCategoryDeletionById = async (categoryId: number) => {
        try {
            setCategories(categories.filter(category => category.id != categoryId));
            await deleteCategoryById(categoryId);
            const updatedTransactions: Transaction[] = transactions.map(t => {
                if (t.categoryId === categoryId) {
                    return { ...t, categoryId: null } as Transaction;
                }
                return t;
            });
            setTransactions(updatedTransactions);
            document.getElementById("closeConfirmationModal")?.click();
        } catch (error) {
            console.error(error);
        }
    }

    // Memo 
    const categoriesWithTotals: Category[] = useMemo(() => {

        // 1. Calculate totals using a readable Reduce function
        const totalsMap = transactions.reduce((runningTotals, transaction) => {
            const categoryId = transaction.categoryId ? transaction.categoryId : 0;
            const category = categories.find(c => c.id === categoryId);

            // Initialize the total for this category if it doesn't exist yet
            if (!runningTotals[categoryId]) {
                runningTotals[categoryId] = 0;
            }

            // --- TRANSFER LOGIC ---
            const isTransfer = !!transaction.walletDestinationId && transaction.walletDestinationId !== 0;
            const isReceiver = isTransfer && transaction.walletDestinationId === wallet?.id;

            // Determine if money is entering or leaving the wallet
            // Inflow: I am the Receiver OR it is a standard Income (Type 1)
            // Outflow: I am the Sender OR it is a standard Expense (Type 2)
            const isInflow = isReceiver || (!isTransfer && category?.transactionType === 1);
            const isOutflow = !isReceiver || (!isTransfer && category?.transactionType === 2);

            if (category) {
                if (category.transactionType === 1) {
                    // INCOME CATEGORY:
                    // Add Inflows, Subtract Outflows
                    if (isInflow) runningTotals[categoryId] += transaction.amount;
                    else runningTotals[categoryId] -= transaction.amount;
                } else {
                    // EXPENSE CATEGORY:
                    // Add Outflows (Cost increases), Subtract Inflows (Refunds)
                    if (isOutflow) runningTotals[categoryId] += transaction.amount;
                    else runningTotals[categoryId] -= transaction.amount;
                }
            } else {
                // Fallback if category is missing (just add it)
                runningTotals[categoryId] += transaction.amount;
            }

            return runningTotals;
        }, {} as Record<number, number>);

        // 2. Map the totals back to the category objects
        return categories.map(category => ({
            ...category,
            total: totalsMap[category.id] || 0
        }));

    }, [categories, transactions, wallet?.id]);

    return {
        categories, setCategories,
        categoryCreation, setCategoryCreation,
        handleCategoryCreation,
        handleCategoryDeletionById,
        categoriesWithTotals
    }
}