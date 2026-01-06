import { UserSession } from "@/types/schema";
import { jwtDecode } from "jwt-decode";
import { cookies } from "next/headers";

export async function getUserSession() {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) return null;

    try {
        return jwtDecode<UserSession>(token);
    } catch {
        return null;
    }
}

export async function getToken() {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    return token || null;
}

