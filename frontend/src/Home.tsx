
interface HomeProps {
    user: string;
    onLogout: ()=> void
}

export function Home({user, onLogout}: HomeProps) {
    return (
        <>
            <p>{user}</p> 
            <button onClick={onLogout}>Log Out</button>
        </>
    )
}