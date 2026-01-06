"use client";
import Link from "next/link";
import { handleLogin } from "../services/auth-service";
import { use, useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
    const route = useRouter();

    const [error, setError] = useState<string | null>(null);
    const [email, setEmail] = useState("");
    const [rememberMe, setRememberme] = useState(false);
    const [password, setPassword] = useState("");

    const handleSubmmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            await handleLogin(email, password, rememberMe);
            route.push("/dashboard");
        } catch (error) {
            setError((error as Error).message);
        }
    }
    return (
        <form className="text-center row g-3 w-50 m-auto shadow p-3 mb-5 bg-body rounded mt-5" onSubmit={handleSubmmit}>
            <h1>Login</h1>
            {error && <div className="alert alert-danger">{error}</div>}
            <div className="mb-3">
                <label htmlFor="email" className="form-label">Email address</label>
                <input type="email" className="form-control" id="email" aria-describedby="emailHelp" value={email} onChange={(e) => setEmail(e.target.value)} />
                <div id="emailHelp" className="form-text">We'll never share your email with anyone else.</div>
            </div>
            <div className="mb-3">
                <label htmlFor="password" className="form-label">Password</label>
                <input type="password" className="form-control" id="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="mb-3 form-check text-start">
                <input type="checkbox" className="form-check-input" id="exampleCheck1" checked={rememberMe} onChange={(e) => setRememberme(e.target.checked)} />
                <label className="form-check-label text-start" htmlFor="exampleCheck1">Remember me</label>
            </div>
            <button type="submit" className="btn btn-primary m-auto pt-2 pb-2">Login</button>
            <hr />
            <Link href="/register" className="btn btn-secondary m-auto pt-2 pb-2">Register</Link>
        </form>
    )
}