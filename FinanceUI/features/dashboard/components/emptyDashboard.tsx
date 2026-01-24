export default function EmptyDashboard() {
    return (
        <>
            <div className="bg-primary ps-4 pe-4 py-2 d-flex justify-content-between align-items-center sticky-top" style={{ top: "86px", zIndex: 1000 }}>
                <h1 className="text-light">Dashboard</h1>
                <div>
                    <div className="d-flex align-items-center">
                        <button className="btn btn-light h-25 d-flex align-items-center" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                            <i className="bi bi-wallet2 mr-2"></i>
                            <p className="p-0 m-0 ms-2">No wallets.</p>
                        </button>
                        <ul className="dropdown-menu">
                            <li className="ps-3">No wallets.</li>
                        </ul>
                    </div>
                </div>
            </div>
            <div className="container d-flex justify-content-center my-5">
                <div className="text-center p-5 rounded-4 shadow-sm " style={{ maxWidth: "400px", width: "100%" }}>

                    <div className="mb-3 opacity-50">
                        <i className="bi bi-wallet2" style={{ fontSize: "4rem" }}></i>
                    </div>

                    <h2 className="fw-bold ">No wallets found</h2>
                    <p className="text-muted mb-4">
                        It looks like you haven't created a wallet yet. Start tracking your money now.
                    </p>

                    <button
                        type="button"
                        className="btn btn-primary btn-lg w-100 rounded-pill fw-bold"
                        data-bs-toggle="modal"
                        data-bs-target="#walletCreationModal"
                    >
                        <i className="bi bi-plus-lg me-2"></i>
                        Create Wallet
                    </button>

                </div>
            </div>
        </>
    )
}