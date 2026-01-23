import { CategoryCreation } from "@/types/dashboard.type";
import { Dispatch, FormEvent, SetStateAction } from "react";

interface CategoryModalProps {
    error: string;
    categoryCreation: CategoryCreation;
    handleCategoryCreation: (e: FormEvent) => Promise<void>;
    setCategoryCreation: Dispatch<SetStateAction<CategoryCreation>>;
    isCreating: boolean;
}

export default function CategoryCreationModal({
    error,
    categoryCreation,
    handleCategoryCreation,
    setCategoryCreation,
    isCreating,
}: CategoryModalProps) {
    return (
        <div className="modal fade" id="categoryModal" tabIndex={-1} aria-labelledby="categoryModalLabel" aria-hidden="true">
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h1 className="modal-title fs-5" id="categoryModalLabel">Category creation</h1>
                        <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div className="modal-body">
                        {error &&
                            <p className="text-danger bg-danger-subtle py-3 text-center rounded fw-bold">
                                {error}
                            </p>
                        }
                        <form id="create-category-form" onSubmit={e => handleCategoryCreation(e)}>
                            <div className="mb-3">
                                <label htmlFor="recipient-name" className="col-form-label">Category name:</label>
                                <input type="text" className="form-control" id="recipient-name"
                                    value={categoryCreation.name}
                                    onChange={(e) => setCategoryCreation(prevCategory => ({
                                        ...prevCategory,
                                        name: e.target.value
                                    }))}
                                />
                            </div>
                            <div className="mb-3">
                                <label htmlFor="message-text" className="col-form-label">Description:</label>
                                <textarea className="form-control" id="exampleFormControlTextarea1" rows={3}
                                    onChange={(e) => setCategoryCreation(prevCategory => ({
                                        ...prevCategory,
                                        description: String(e.target.value)
                                    }))}
                                    value={categoryCreation.description}
                                ></textarea>
                            </div>
                            <div className="mb-3">
                                <label htmlFor="message-text" className="col-form-label">Transaction Type:</label>
                                <select className="form-select" aria-label="Default select example"
                                    onChange={(e) => setCategoryCreation(prevCategory => ({
                                        ...prevCategory,
                                        transactionType: Number(e.target.value)
                                    }))}
                                    defaultValue={categoryCreation.transactionType}
                                    value={categoryCreation.transactionType}
                                >
                                    <option value={0}>Select Transaction Type</option>
                                    <option value={1}>Income</option>
                                    <option value={2}>Expense</option>
                                </select>
                            </div>
                        </form>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" id="createCategoryModal" data-bs-dismiss="modal">Close</button>
                        {isCreating ?
                            <button className="btn btn-primary" type="button" disabled>
                                <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
                            </button>
                            :
                            <button type="submit" className="btn btn-primary" form="create-category-form">Create Category</button>
                        }
                    </div>
                </div>
            </div>
        </div>
    )
}