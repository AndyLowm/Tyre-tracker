import { useState, type SubmitEvent } from "react";
import { Link } from "react-router";

interface SignUpRequest {
    username: string;
    password: string;
    confirm_password: string;
};

interface SignUpProps {
    onSignUp: (username: string) => void;
};

interface User {
    username: string
};

export function SignUpForm({onSignUp}: SignUpProps) {
    const [username, setUsername] = useState("");
    const [pw, setPw] = useState("");
    const [confirmPw, setConfirmPw] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e:SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        const payload: SignUpRequest = {
            username : username,
            password : pw,
            confirm_password : confirmPw
        }
        try{
            const res = await fetch("/api/auth/signup",{
                method : "POST",
                headers : {"Content-Type": "application/json"},
                body : JSON.stringify(payload)
            });
            if(!res.ok) {
                const data = await res.json();
                setError(typeof data.detail === "string" ? data.detail : "Username must be 4-24 characters and password 8-128 characters");
                return
            };
            const data: User = await res.json();
            onSignUp(data.username);
        }
        catch {
            setError("Something went wrong, please try again");
        };
    };

    return (
        <>
            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="username">Username</label>
                    <input required id="username" autoComplete="username" minLength={4} maxLength={24} type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />      
                    <p>Username must be 4-24 characters in length</p>         
                </div>
                <div>
                    <label htmlFor="password">Password</label>
                    <input required id="password" autoComplete="new-password" minLength={8} maxLength={128} type="password" placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} />
                    <p>Password must be 8-128 characters in length</p>
                </div>
                <div>
                    <label htmlFor="confirm-password">Confirm Password</label>
                    <input required id="confirm-password" autoComplete="new-password" type="password" placeholder="Confirm Password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} />
                </div>
                <button type="submit">Sign Up</button>
            </form>
            {error && <p>{error}</p>}
            <p>Already have an account?</p>
            <Link to="/login">Log In</Link>
        </>
    )
}