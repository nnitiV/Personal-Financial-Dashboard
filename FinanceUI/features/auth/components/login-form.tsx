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
            console.error(error);
        }
    }
    return (
        <form className="text-center row m-auto shadow px-3 py-5 mb-5 bg-body rounded mt-5" style={{ "maxWidth": "40vw", "minWidth": "250px" }} onSubmit={handleSubmmit}>
            <h1>Login</h1>
            {error && <div className="alert alert-danger">{error}</div>}
            <div className="mb-3 mt-5 p-0">
                <label htmlFor="email" className="form-label">Email address</label>
                <input type="email" style={{ "maxWidth": "35vw", "minWidth": "225px" }} className="form-control m-auto" id="email" aria-describedby="emailHelp" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="mb-4 mt-3 p-0">
                <label htmlFor="password" className="form-label">Password</label>
                <input type="password" style={{ "maxWidth": "35vw", "minWidth": "225px" }} className="form-control m-auto" id="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div style={{ "maxWidth": "35vw", "minWidth": "225px" }} className="form-check text-start m-auto">
                <input type="checkbox" className="form-check-input" id="exampleCheck1" checked={rememberMe} onChange={(e) => setRememberme(e.target.checked)} />
                <label className="form-check-label text-start" htmlFor="exampleCheck1">Remember me</label>
            </div>
            <button type="submit" style={{ "maxWidth": "10vw", "minWidth": "225px" }} className="btn btn-primary m-auto pt-2 pb-2">Log in</button>
            <hr className="m-auto my-3" style={{ "maxWidth": "35vw", "minWidth": "225px" }} />
            <p className="text-secondary">Don't have an account yet?</p>
            <Link href="/register" style={{ "maxWidth": "10vw", "minWidth": "225px" }} className="btn btn-secondary m-auto pt-2 pb-2">Register</Link>
        </form>
    )
}