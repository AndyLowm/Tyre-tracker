import { useState, type SubmitEvent } from "react";

export function LoginForm() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        const payload = {
            username,
            password
        }
        console.log(payload)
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
        </>
    )
}