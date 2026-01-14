"use client"; // Required for interaction

import { useState } from "react";
import Link from "next/link";
import { handleLogout } from "@/features/auth/services/auth-service";

export default function UserMenu({ profilePictureUrl }: { profilePictureUrl: string }) {
    const [isOpen, setIsOpen] = useState(false);
    const toggleDropdown = () => setIsOpen(!isOpen);

    return (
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
                        src={profilePictureUrl}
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

            {/* 2. DROPDOWN MENU */}
            <ul
                className={`dropdown-menu ${isOpen ? "show" : ""} mt-2 z-2`}
                style={{
                    left: "-50%",                   // Move left edge to the center of the button
                    transform: "translateX(-50%)", // Shift it back by half its own width to perfectly center it
                    minWidth: "200px"              // Optional: Ensure it's not too squashed
                }}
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
    );
}