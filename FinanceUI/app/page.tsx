import { isAuthenticated } from "@/features/auth/services/auth-service";
import Link from "next/link";

export default async function Home() {
  const isAuth = await isAuthenticated();
  return (
    <div className="container-fluid flex-grow-1 d-flex flex-column justify-content-center align-items-center">
      <div className="text-center">
        <h1 className="display-1 fw-bold text-primary">Finance App</h1>
        <p className="fs-4 text-muted">The easiest way to manage your money.</p>
        <div className="mt-4 row g-2 justify-content-around">
          {isAuth ? (
            <Link href="/dashboard" className="btn btn-primary btn-lg" style={{ maxWidth: "250px" }}>Go to your dashboard</Link>
          ) : (
            <>
              <Link href="/register" className="btn btn-primary btn-lg" style={{ "maxWidth": "10vw", "minWidth": "175px" }}>Get Started</Link>
              <Link href="/login" className="btn btn-outline-secondary btn-lg" style={{ "maxWidth": "10vw", "minWidth": "175px" }}>Login</Link>
            </>
          )}
        </div>
      </div>
    </div >
  );
}