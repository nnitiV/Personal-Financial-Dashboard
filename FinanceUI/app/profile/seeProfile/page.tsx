"use client";
import { URL } from "@/constants";
import { getMe } from "@/features/auth/services/auth-service";
import { UserProfile } from "@/types/schema";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Profile() {
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState<UserProfile>({
        id: "",
        name: "",
        email: "",
        phone_number: "",
        profile_picture_url: ""
    });
    const router = useRouter();

    useEffect(() => {
        const fetchUserProfile = async () => {
            const profile = await getMe();
            if (profile) {
                console.log("Profile fetched:" + JSON.stringify(profile));
                const profilePicture = (URL + (profile.profilePictureUrl || "").slice(22));
                console.log("Profile picture: " + profilePicture);
                setUser({
                    id: profile.id, name: profile.username, email: profile.email,
                    phone_number: profile.phoneNumber ? profile.phoneNumber : "No phone number.",
                    profile_picture_url: profilePicture || ""
                });
            }
            setIsLoading(false);
        }
        fetchUserProfile();
    }, []);

    const goToProfilePage = () => {
        console.log("Going to edit profile page...");
        router.push("/profile/editProfile");
    }

    return (
        <div className="w-50 container text-center shadow-sm rounded p-3 mt-5">
            <h1 className="mb-4">Profile</h1>
            {isLoading ? (
                <div className="spinner-border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            ) : (
                <>
                    {
                        user.profile_picture_url ?
                            (
                                <img src={`${user.profile_picture_url}`} className="img-fluid rounded-circle m-auto" style={{ width: "150px", height: "150px", objectFit: "cover" }} />
                            )
                            :
                            (
                                <img src="https://placehold.co/400" className="img-fluid rounded-circle m-auto" style={{ width: "150px", height: "150px", objectFit: "cover" }} />
                            )
                    }
                    <div className="row mb-3 mt-3 text-center">
                        <div className="col container">
                            <h5>Name:</h5>
                            <p>{user.name}</p>
                        </div>
                        <div className="col container">
                            <h5>Email:</h5>
                            <p>{user.email}</p>
                        </div>
                    </div>
                    <div className="row mb-3 mt-3 text-center">
                        <div className="col container">
                            <h5>Phone Number:</h5>
                            <p>{user.phone_number}</p>
                        </div>
                    </div>
                    <button className="btn btn-primary w-25 p-2 text-decoration-none" onClick={goToProfilePage}>
                        Edit Profile
                    </button>
                </>
            )}
        </div>
    )
}