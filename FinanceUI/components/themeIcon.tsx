"use client";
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
        <div className="mt-2">
            {theme === "light" ? (
                <li className="nav-items" onClick={toggleTheme} style={{ cursor: "pointer" }}>
                    <i className="bi bi-moon"></i>
                </li>
            ) : (
                <li className="nav-items" onClick={toggleTheme} style={{ cursor: "pointer" }}>
                    <i className="bi bi-lightbulb"></i>
                </li>
            )}
        </div>
    )
}