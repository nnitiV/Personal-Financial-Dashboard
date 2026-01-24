"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getToken } from "../utils";
import { jwtDecode } from "jwt-decode";
import { TokenPayload } from "@/types/schema";
import { BASE_ROUTE_URL } from "@/constants";
import { get } from "http";

const route = "/auth";

export const handleLogin = async (email: string, password: string, rememberMe: boolean) => {
    const cookieStore = await cookies();
    console.log("Logging in with:", { email, password, rememberMe });
    const res = await fetch(`${BASE_ROUTE_URL}${route}/login`, {
        method: "POST",
        body: JSON.stringify({ email, password, rememberMe }),
        headers: {
            "Content-Type": "application/json"
        }
    });
    if (!res.ok) {
        // 1. Read the raw text ONCE. This drains the stream safely.
        const errorBody = await res.text();

        // 2. Try to parse it manually
        let errorMessage = "Login failed";
        try {
            const errorJson = JSON.parse(errorBody);
            errorMessage = errorJson.message || errorBody; // Use JSON message OR fallback to raw text
        } catch {
            errorMessage = errorBody; // It wasn't JSON, just use the raw text
        }

        console.log("Login error response:", errorMessage);
        throw new Error(errorMessage);
    }

    const data = await res.json();

    if (rememberMe) {
        const decode = jwtDecode<TokenPayload>(data.token);

        const expireDate = new Date(decode.exp * 1000);
        cookieStore.set({
            name: "token",
            httpOnly: false,
            value: data.token,
            expires: expireDate
        });
    } else {
        cookieStore.set({
            name: "token",
            value: data.token,
        });
    }
}

export const handleRegister = async (email: string, username: string, password: string, confirmPassword: string) => {
    const dataToRegister = {
        email,
        username,
        password,
        confirmPassword
    }
    console.log("Registering user with data:", dataToRegister);
    const res = await fetch(`${BASE_ROUTE_URL}${route}/register`, {
        method: "POST",
        body: JSON.stringify(dataToRegister),
        headers: {
            "Content-Type": "application/json"
        }
    });

    if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Registration failed");
    }

    const data = await res.json();
    console.log("Register response data:", data);
}

export const handleLogout = async (url: string) => {
    const cookieStore = await cookies();
    cookieStore.delete("token");
    if (url.toLowerCase().match("http://localhost:3000/")) {
        return redirect("/");
    }
    redirect("/login");
}

export const isAuthenticated = async () => {
    const cookieStore = await cookies();
    const cookie = cookieStore.get("token");
    const token = cookie?.value;
    return !!token;
}

export const getLoggedUserToken = async () => {
    const token = await getToken();
    if (!token) {
        throw new Error("No user token found");
    }
    return token;
}

// Input is the RAW STRING (the "Passport")
export const setLoggedUserToken = async () => {
    const cookieStore = await cookies();
    const me = await getMe();
    cookieStore.set({
        name: "token",
        value: me.token,
    });
}

export const getMe = async () => {
    try {
        const token = await getLoggedUserToken();
        console.log("User token", token)
        console.log("Url:", `${BASE_ROUTE_URL}${route}/me`);
        const res = await fetch(`${BASE_ROUTE_URL}${route}/me`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!res.ok) {
            console.error("API Error:", res.status, await res.text());
            return null; // 👈 Return null instead of throwing
        }
        return await res.json();
    } catch (e) {
        console.error("getMe failed:", e);
        return null;
    }
}

export const updateProfile = async (formData: FormData) => {
    const token = await getLoggedUserToken();
    const res = await fetch(`${BASE_ROUTE_URL}${route}/update-profile`, {
        method: "PUT", // Make sure this matches your C# [HttpPut]
        headers: {
            "Authorization": `Bearer ${token}`
        },
        body: formData
    });

    if (!res.ok) {
        console.error("API Error:", res.status, await res.text());
        return { success: false, message: "Connection failed" };
    }

    const data = await res.json();
    return { success: true, data: data };
}

