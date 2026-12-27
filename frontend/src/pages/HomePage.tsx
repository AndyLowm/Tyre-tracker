import { Link } from "react-router";

interface HomeProps {
    user: string;
    onLogout: ()=> void
}

export function Home({user, onLogout}: HomeProps) {
    return (
        <>
            <p>{user}</p> 
            <Link to={"/search"}>Search Tyres</Link>
            <Link to={"/create-tyre"}>Create Tyre</Link>
            <button onClick={onLogout}>Log Out</button>
        </>
    )
}