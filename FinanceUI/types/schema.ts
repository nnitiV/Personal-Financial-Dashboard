export interface UserSession {
    email: string;
    nameId: string;
    given_name?: string;
    picture?: string;
}

export interface UserProfile {
    id: string;
    name: string;
    email: string;
    phone_number: string;
    profile_picture_url: string;
}

export interface TokenPayload {
    exp: number; // JWT standard: expiration in "seconds since 1970"
    picture: string;
}