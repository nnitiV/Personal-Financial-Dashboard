"use client";
import Link from "next/link";
import { handleLogin, handleRegister } from "../services/auth-service";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Register() {
    const route = useRouter();
    const [registering, setRegistering] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const handleSubmmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setRegistering(true);
        console.log("Register form submitted with:", { email, username, password, confirmPassword });
        setError("");
        try {
            await handleRegister(email, username, password, confirmPassword);
            route.push("/dashboard");
        } catch (error) {
            setError((error as Error).message);
        } finally {
            setRegistering(false);
        }
    }

    return (
        <form className="row g-3 m-auto shadow p-3 py-5 mb-5 bg-body rounded mt-5" style={{ "maxWidth": "50vw", "minWidth": "275px" }} onSubmit={handleSubmmit}>
            <h1 className="text-center">
                Register
            </h1>
            {error && <div className="alert alert-danger">{error}</div>}
            <div className="row g-3 mt-3 text-center m-auto" style={{ "maxWidth": "50vw", "minWidth": "225px" }}>
                <div className="col-12 col-lg-6">
                    <label htmlFor="email" className="form-label">Email address</label>
                    <input type="email" className="form-control m-auto" style={{ "maxWidth": "25vw", "minWidth": "100%" }} id="email" aria-describedby="emailHelp" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="col-12 col-lg-6">
                    <label htmlFor="username" className="form-label">Username</label>
                    <input type="text" className="form-control m-auto" style={{ "maxWidth": "25vw", "minWidth": "100%" }} id="username" aria-describedby="emailHelp" value={username} onChange={(e) => setUsername(e.target.value)} />
                </div>
            </div>
            <div className="row g-3 mt-0 mb-5 text-center m-auto" style={{ "maxWidth": "50vw", "minWidth": "225px" }}>
                <div className="col-12 col-lg-6">
                    <label htmlFor="password" className="form-label">Password</label>
                    <input type="password" className="form-control m-auto" style={{ "maxWidth": "25vw", "minWidth": "100%" }} id="password" value={password} onChange={(e) => setPassword(e.target.value)}
                        autoComplete="new-password"
                    />
                </div>
                <div className="col-12 col-lg-6">
                    <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
                    <input type="password" className="form-control m-auto" style={{ "maxWidth": "25vw", "minWidth": "100%" }} id="confirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                    />
                </div>
            </div>
            {registering ?
                <button className="btn btn-primary m-auto mb-3" style={{ "maxWidth": "25vw", "minWidth": "200px" }} type="button" disabled>
                    <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
                    <span className="visually-hidden" role="status">Loading...</span>
                </button>
                :
                <button type="submit" className="btn btn-primary m-auto mb-3" style={{ "maxWidth": "25vw", "minWidth": "200px" }} >Register</button>
            }
            <hr className="m-auto my-3" style={{ "maxWidth": "50vw" }} />
            <p className="text-center text-secondary">Already have an account?</p>
            <Link href="/login" className="btn btn-secondary m-auto" style={{ "maxWidth": "25vw", "minWidth": "200px" }} >Log in</Link>
        </form>
    )
}