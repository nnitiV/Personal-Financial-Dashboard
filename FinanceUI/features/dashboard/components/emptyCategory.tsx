export default function EmptyCategory() {
    return (
        <div className="d-flex w-100 justify-content-between border">
            <div className="d-flex align-items-center flex-grow-1 px-5 py-3 my-4">
                <div
                    className="bg-secondary bg-opacity-10 text-secondary rounded-circle d-flex align-items-center 
                                            justify-content-center me-4 flex-shrink-0"
                    style={{ width: '80px', height: '80px' }}>
                    <i className="bi bi-tags fs-1"></i>
                </div>
                <div>
                    <h4 className="fw-bold mb-1">No categories found</h4>
                    <p className="text-muted mb-0">
                        It looks like you haven't created a category yet.
                        <br className="d-none d-md-block" />
                        Start managing your money now.
                    </p>
                </div>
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