import { WalletCreation } from "@/app/dashboard/page";
import { Dispatch, FormEvent, SetStateAction } from "react";

interface ConfirmDeletionProps {
    deleteById: () => Promise<void>;
    isDeleting: boolean;
}

export default function ConfirmDeletionModal({
    deleteById,
    isDeleting,
}: ConfirmDeletionProps) {
    const deleteObject = async () => {
        if (deleteById) {
            await deleteById();
        }
    }
    return (
        <div className="modal fade" id="confirmDeletionModal" tabIndex={-1}>
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title text-danger">Are you sure you want to delete it?</h5>
                        <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div className="modal-body">
                        <p className="text-warning fw-bold">All of its related values will be deleted.<br /> This action cannot be undone.</p>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" id="closeConfirmationModal" data-bs-dismiss="modal">Close</button>
                        {isDeleting ?
                            <button className="btn btn-danger" type="button" disabled>
                                <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
                            </button>
                            :
                            <button type="button" className="btn btn-danger" onClick={deleteObject}>Delete</button>
                        }
                    </div>
                </div>
            </div>
        </div>
    )
}