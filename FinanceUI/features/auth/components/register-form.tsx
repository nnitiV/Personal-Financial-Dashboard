"use client";
import Link from "next/link";
import { handleLogin, handleRegister } from "../services/auth-service";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Register() {
    const route = useRouter();

    const [error, setError] = useState<string | null>(null);
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const handleSubmmit = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Register form submitted with:", { email, username, password, confirmPassword });
        setError("");
        try {
            await handleRegister(email, username, password, confirmPassword);
            route.push("/dashboard");
        } catch (error) {
            setError((error as Error).message);
        }
    }

    return (
        <form className="row g-3 w-50 m-auto shadow p-3 mb-5 bg-body rounded mt-5" onSubmit={handleSubmmit}>
            <h1>Register</h1>
            {error && <div className="alert alert-danger">{error}</div>}
            <div className="row mb-3 mt-3 text-center">
                <div className="col container">
                    <label htmlFor="email" className="form-label">Email address</label>
                    <input type="email" className="form-control" id="email" aria-describedby="emailHelp" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="col container">
                    <label htmlFor="username" className="form-label">Username</label>
                    <input type="text" className="form-control" id="username" aria-describedby="emailHelp" value={username} onChange={(e) => setUsername(e.target.value)} />
                </div>
            </div>
            <div className="row mb-3 mt-3 text-center">
                <div className="col container">
                    <label htmlFor="password" className="form-label">Password</label>
                    <input type="password" className="form-control" id="password" value={password} onChange={(e) => setPassword(e.target.value)}
                        autoComplete="new-password"
                    />
                </div>
                <div className="col container">
                    <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
                    <input type="password" className="form-control" id="confirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                    />
                </div>
            </div>
            <button type="submit" className="btn btn-primary m-auto pt-2 pb-2">Register</button>
            <hr />
            <Link href="/login" className="btn btn-secondary m-auto pt-2 pb-2">Log in</Link>
        </form>
    )
}