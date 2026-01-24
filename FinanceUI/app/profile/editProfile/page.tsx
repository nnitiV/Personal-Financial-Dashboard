"use client";
import { URL as BASE_URL, URL } from "@/constants";
import { getLoggedUserToken, getMe, setLoggedUserToken, updateProfile } from "@/features/auth/services/auth-service";
import { TokenPayload, UserProfile } from "@/types/schema";
import { jwtDecode } from "jwt-decode";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function Profile() {
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [file, setFile] = useState<File | null>(null);
    const [user, setUser] = useState<UserProfile>({
        id: "",
        name: "",
        email: "",
        phone_number: "",
        profile_picture_url: ""
    });
    const [preview, setPreview] = useState((URL + user.profile_picture_url.slice(22)) || "https://placehold.co/400");
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    useEffect(() => {
        async function fetchUser() {
            try {
                const data = await getMe();
                console.log("Fetched user data:", JSON.stringify(data.user));
                if (data.user.id) {
                    setUser(oldUser => ({
                        ...oldUser,
                        id: data.user.id,
                        name: data.user.username,
                        email: data.user.email,
                        phone_number: data.user.phoneNumber || "",
                        profile_picture_url: data.user.profilePictureUrl || ""
                    }));
                    setPreview((URL + data.user.profilePictureUrl.slice(22)) || "https://placehold.co/200");
                }
            } catch (error) {
                console.error("Failed to load user");
            } finally {
                setIsLoading(false);
            }
        }
        fetchUser();
    }, []);

    const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const objectUrl = URL.createObjectURL(file);
        setPreview(objectUrl);

        setUser(oldUser => ({
            ...oldUser,
            profile_picture_url: objectUrl
        }));
        setFile(file);

        const formData = new FormData();
        formData.append("file", file);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsLoading(true);

        const formdata = new FormData();
        formdata.append("email", user.email);
        formdata.append("userName", user.name);
        formdata.append("phoneNumber", user.phone_number);

        if (file) {
            formdata.append("profilePicture", file);
        }

        console.log("Form data entries:");
        for (const pair of formdata.entries()) {
            console.log(`${pair[0]}: ${pair[1]}`);
        }

        const token = await getLoggedUserToken();

        console.log("Using token:", token);

        try {
            const result = await updateProfile(formdata);

            if (result?.success) {
                console.log("Profile updated!", result);
                setLoggedUserToken();
                router.refresh();
            } else {
                if (result.message) {
                    console.error("Server rejected:", result?.message);
                    setError(result.message);
                }
            }
        } catch (error) {
            console.error("Unexpected error:", error);
            setError("Something went wrong");
        }

        setIsLoading(false);
    };

    useEffect(() => {
        console.log("User state changed: ", user);
    }, [user.email, user.name, user.phone_number, user.profile_picture_url]);


    return (
        <>
            <style>
                {`
                    .profile-close-btn {
                        top: 0px !important;
                        right: -10px !important;
                    }

                    @media (min-width: 768px) {
                    .profile-close-btn {
                        top: 5px !important;
                        right: 10px !important;
                    }
                `}
            </style>
            <div className="w-50 container text-center shadow-sm rounded px-4 py-5 mt-5 border" style={{ "maxWidth": "40vw", "minWidth": "250px" }}>
                <div className="position-relative">
                    <h1 className="mb-4">Edit Profile</h1>
                    <Link
                        className="btn btn-secondary btn-block position-absolute profile-close-btn"
                        href="/profile/seeProfile"
                    >
                        X
                    </Link>
                </div>
                {isLoading ? (
                    <div className="spinner-border" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        {error && <div className="alert alert-danger">{error}</div>}
                        <div className="d-flex flex-column align-items-center mb-4">
                            <div
                                className="position-relative"
                                style={{ width: "150px", height: "150px", cursor: "pointer" }}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <img
                                    src={preview}
                                    alt="Profile Preview"
                                    className="rounded-circle w-100 h-100 object-fit-cover border"
                                />

                                <div className="position-absolute bottom-0 end-0 bg-primary text-white p-2 rounded-circle">
                                    <i className="bi bi-camera-fill"></i>
                                </div>
                            </div>
                            <small className="text-muted mt-2">Click image to change</small>

                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImageSelect}
                                className="d-none"
                                accept="image/png, image/jpeg"
                            />
                        </div>
                        <div className="row mb-3 mt-3 text-center">
                            <div className="col-12 col-lg-6 g-3 container">
                                <label htmlFor="email" className="form-label">Email address</label>
                                <input type="email" className="form-control" id="email" aria-describedby="emailHelp" value={user.email}
                                    onChange={e => setUser(oldUser => ({
                                        ...oldUser, email: e.target.value
                                    }))}
                                />
                            </div>
                            <div className="col-12 col-lg-6 g-3 container">
                                <label htmlFor="username" className="form-label">Name</label>
                                <input type="text" className="form-control" id="username" value={user.name}
                                    onChange={e => setUser(oldUser => ({
                                        ...oldUser, name: e.target.value
                                    }))}
                                />
                            </div>
                            <div className="col-12 col-lg-6 g-3 container">
                                <label htmlFor="phone" className="form-label">Phone address</label>
                                <input type="tel" className="form-control" id="phone" value={user.phone_number}
                                    onChange={e => setUser(oldUser => ({
                                        ...oldUser, phone_number: e.target.value
                                    }))}
                                />
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ "maxWidth": "25vw", "minWidth": "150px" }}>Save profile</button>
                    </form>
                )
                }
            </div >
        </>
    )
}