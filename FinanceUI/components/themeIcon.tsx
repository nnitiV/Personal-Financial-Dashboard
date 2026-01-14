"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

// Required for interaction

export function ThemeIcon() {
    const [theme, setTheme] = useState("light");

    useEffect(() => {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            const htmlElement = document.documentElement;
            const currentTheme = htmlElement.getAttribute("data-bs-theme");
            htmlElement.setAttribute("data-bs-theme", "dark");
        }
    }, [])

    function toggleTheme() {
        const htmlElement = document.documentElement;
        const currentTheme = htmlElement.getAttribute("data-bs-theme");
        const newTheme = currentTheme === "light" ? "dark" : "light";
        htmlElement.setAttribute("data-bs-theme", newTheme);
        setTheme(newTheme);
    }
    return (
        <>
            {theme === "light" ? (
                <li className="nav-item" onClick={toggleTheme} style={{ cursor: "pointer" }}>
                    <i className="bi bi-moon m-0 fs-3"></i>
                </li>
            ) : (
                <li className="nav-item" onClick={toggleTheme} style={{ cursor: "pointer" }}>
                    <i className="bi bi-lightbulb"></i>
                </li>
            )}
        </>
    )
}