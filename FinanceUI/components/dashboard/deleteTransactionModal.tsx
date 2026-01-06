type props = {
    transactionId: number;
    deleteTransactionRow: (transactionId: number) => void;
    deletingTransaction: boolean;
}

export function DeleteTransactionModal({ transactionId, deleteTransactionRow, deletingTransaction }: props) {
    return (
        <div className="modal" id="deleteTransactionModal" tabIndex={-1}>
            <div className="modal-dialog">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Delete transaction {transactionId}</h5>
                        <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div className="modal-body">
                        <p>Are you sure you want to delete it?</p>
                    </div>
                    <div className="modal-footer">
                        <button type="button" id="closeTransactionDeletionModal" className="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                        {deletingTransaction
                            ?
                            <button className="btn btn-danger" type="button" disabled>
                                <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
                                <span className="visually-hidden" role="status">Loading...</span>
                            </button>
                            :
                            <button type="button" className="btn btn-danger" onClick={() => deleteTransactionRow(transactionId)}>Delete</button>
                        }
                    </div>
                </div>
            </div>
        </div>
    )
}