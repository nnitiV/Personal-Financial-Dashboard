import { Category } from "@/types/dashboard.type"

type EmptyTransactionsProps = {
    categories: Category[];
}

export default function EmptyTransactions({ categories }: EmptyTransactionsProps) {
    return (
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