import { handleLogout, isAuthenticated } from "@/features/auth/services/auth-service";
import { getUserSession } from "@/features/auth/utils";
import Link from "next/link";
import UserMenu from "./user-menu";
import { ThemeIcon } from "../themeIcon";
import { URL } from "@/constants";

export default async function Navbar() {
    const isAuth = await isAuthenticated();
    const userPromise = await getUserSession();

    console.log("Profile picture url: " + URL);
    const profilePictureUrl = URL + (userPromise?.picture?.toString() || "").slice(22);
    console.log("Profile picture url: " + profilePictureUrl);

    return (
        <nav className="navbar navbar-expand-lg ps-5 pe-5 sticky-top shadow-sm z-1 bg-body">
            <div className="container-fluid">
                <Link className="navbar-brand fs-1 fw-bold text-primary" href="/">Finance</Link>
                <div className="w-25" id="navbarNav">
                    <ul className="navbar-nav nav me-auto mb-2 mb-lg-0 fs-5 w-100 d-flex justify-content-around">
                        <ThemeIcon />
                        <li className="nav-item">
                            <Link className="nav-link" href="/">Home</Link>
                        </li>
                        {isAuth ? (
                            <>
                                <li className="nav-item">
                                    <Link className="nav-link" href="/dashboard">Dashboard</Link>
                                </li>
                                <UserMenu profilePictureUrl={profilePictureUrl} />
                            </>
                        ) :
                            <>
                                <li className="nav-item">
                                    <Link className="nav-link" href="/login">Login</Link>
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