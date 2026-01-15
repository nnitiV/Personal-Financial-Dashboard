import { getMe, handleLogout, isAuthenticated } from "@/features/auth/services/auth-service";
import { getUserSession } from "@/features/auth/utils";
import Link from "next/link";
import UserMenu from "./user-menu";
import { URL } from "@/constants";
import { ThemeIcon } from "../themeIcon";

export default async function Navbar() {
    const [isAuth, userSession] = await Promise.all([
        isAuthenticated(),
        getMe()
    ]);
    console.log("Navbar - isAuth:", isAuth, "userSession:", userSession);

    return (
        <nav className="navbar navbar-expand-lg ps-3 pe-3 sticky-top shadow-sm z-1 bg-body z-2 border-bottom">
            <div className="container-fluid">
                <Link className="navbar-brand fs-1 fw-bold text-primary m-0 p-0" href="/">Finance</Link>
                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent"
                    aria-expanded="false" aria-label="Toggle navigation">
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse" id="navbarSupportedContent">
                    <ul className="navbar-nav ms-auto mb-2 mb-lg-0 fs-5 d-flex align-items-center gap-2 gap-lg-4">
                        <ThemeIcon />
                        <li className="nav-item">
                            <Link className="nav-link" href="/">Home</Link>
                        </li>
                        {isAuth ? (
                            <>
                                <li className="nav-item">
                                    <Link className="nav-link" href="/dashboard">Dashboard</Link>
                                </li>
                                <UserMenu profilePictureUrl={userSession.user.profilePictureUrl} />
                            </>
                        ) :
                            <>
                                <li className="nav-item">
                                    <Link className="nav-link" href="/login">Log in</Link>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link" href="/register">Register</Link>
                                </li>
                            </>
                        }
                    </ul>
                </div>
            </div>
        </nav >
    )
}