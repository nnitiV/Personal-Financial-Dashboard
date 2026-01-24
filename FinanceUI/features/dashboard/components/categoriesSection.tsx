import { Category } from "@/types/dashboard.type"

type CategoriesSectionProps = {
    categoriesWithTotals: Category[];
    confirmDeletion: (id: number, deletionFunction: (id: number) => Promise<void>) => void
    handleCategoryDeletionById: (categoryId: number) => Promise<void>;
}

export default function CategoriesSection({
    categoriesWithTotals,
    confirmDeletion,
    handleCategoryDeletionById
}: CategoriesSectionProps) {
    return (
        <div className="d-flex justify-content-between border w-100">
            <div className="d-flex px-3 overflow-auto mt-4 pb-3 w-100">
                {categoriesWithTotals.map(category => (
                    <div
                        className="me-3 flex-shrink-0 border rounded px-3 py-4"
                        style={{ width: "25vw", maxWidth: "400px", minWidth: "128px" }}
                        key={category.id}
                    >
                        <div className="card-body">
                            <h5 className="card-title d-flex justify-content-between align-items-center">
                                <span className="text-truncate" style={{ maxWidth: "150px" }} title={category.name}>
                                    {category.name}
                                </span>
                                <i
                                    className="bi bi-trash text-danger icon-hover"
                                    role="button"
                                    data-bs-toggle="modal"
                                    data-bs-target="#confirmDeletionModal"
                                    onClick={() => confirmDeletion(category.id, handleCategoryDeletionById)}
                                ></i>
                            </h5>

                            <p className="card-text text-muted small mb-2">
                                {category.transactionType === 1 ? "Income" : "Expense"}
                            </p>

                            <h4 className={category.transactionType === 1 ? "text-success fw-bold" : "text-danger fw-bold"}>
                                ${category.total.toFixed(2)}
                            </h4>
                        </div>
                    </div>
                ))}
            </div>
            <div className="d-flex align-items-center border-start px-5">
                <button
                    type="button"
                    className="btn btn-primary btn-lg m-auto rounded-pill"
                    data-bs-toggle="modal"
                    data-bs-target="#categoryModal"
                >
                    <i className="bi bi-plus-lg fs-3"></i>
                </button>
            </div>
        </div>
    )
}