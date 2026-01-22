"use client"; // Required for interaction

import { useState } from "react";
import Link from "next/link";
import { handleLogout } from "@/features/auth/services/auth-service";
import { URL } from "@/constants";

export default function UserMenu({ profilePictureUrl }: { profilePictureUrl: string }) {
    const [isOpen, setIsOpen] = useState(false);
    const toggleDropdown = () => setIsOpen(!isOpen);
    const newProfilePictureUrl = profilePictureUrl != null && URL + profilePictureUrl.slice(22)
    return (
        <>
            <style jsx>{`
                @media (max-width: 991px) { /* Mobile only */
                    .dropdown-menu.mobile-center {
                        left: 50% !important;
                        right: auto !important;
                        transform: translateX(-50%) !important;
                    }
                }
            `}</style>
            <div className="dropdown position-relative d-inline-block">
                {/* 1. TRIGGER BUTTON */}
                <button
                    className="btn p-0 border-0 bg-transparent" // Removes padding, border, and gray background
                    type="button"
                    onClick={toggleDropdown}
                    aria-expanded={isOpen}
                >
                    {profilePictureUrl ? (
                        <img
                            src={newProfilePictureUrl}
                            alt="Profile"
                            className="rounded-circle shadow-sm"
                            style={{ width: "50px", height: "50px", objectFit: "cover" }}
                        />
                    ) : (
                        <img
                            src="https://placehold.co/45" // Match the size of the real image
                            alt="Profile"
                            className="rounded-circle shadow-sm"
                            style={{ width: "50px", height: "50px", objectFit: "cover" }}
                        />
                    )}
                </button>

                <ul
                    className={`dropdown-menu dropdown-menu-lg-end position-absolute mobile-center ${isOpen ? "show" : ""} mt-2 z-3`}
                    style={{ right: 0, left: "auto" }}
                >
                    <li><Link className="dropdown-item" href="/profile/seeProfile" onClick={toggleDropdown}>Profile</Link></li>
                    <li><Link className="dropdown-item" href="#" onClick={toggleDropdown}>Settings</Link></li>
                    <li><hr className="dropdown-divider" /></li>
                    <li>
                        <button className="dropdown-item text-danger" onClick={() => handleLogout(window.location.href)}>
                            Logout
                        </button>
                    </li>
                </ul>
            </div>
        </>
    );
}