import { useState, type SubmitEvent } from "react";

interface User {
    username: string
};
interface LoginProps {
    onLogin: (username: string) => void;
    onShowSignUp: () => void;
}
export function LoginForm({ onLogin, onShowSignUp }: LoginProps) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError("")
        const payload = {
            username,
            password
        };

        try {
            const res = await fetch("/api/auth/login",{
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(payload)
            });
            if(!res.ok) {
                const data = await res.json();
                setError(typeof data.detail === "string" ? data.detail : "Login Failed");
                return
            };
            const data: User = await res.json();
            onLogin(data.username);
        }
        catch {
            setError("Something went wrong! Try again.")
        };
    };

    return (
        <>
            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="username">Username</label>
                    <input id="username" autoComplete="username" placeholder="Username" type="text" value={username} onChange={(e)=> setUsername(e.target.value)} />                   
                </div>
                <div>
                    <label htmlFor="password">Password</label>
                    <input id="password" autoComplete="current-password" placeholder="Password" type="password" value={password} onChange={(e)=> setPassword(e.target.value)} />
                </div>
                <button type="submit">Log In</button>
            </form>
            {error && <p>{error}</p>}
            <p>Don't have an account?</p>
            <button type="button" onClick={onShowSignUp}>Sign Up</button>
        </>
    )
}