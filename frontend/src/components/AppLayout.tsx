import { NavLink, Outlet } from "react-router";

interface AppLayoutProps {
    user:string;
    onLogout: ()=> void;
};

const NavLinkClass = ({isActive}: {isActive: boolean}) => isActive ? "font-bold text-brand": "text-gray-600 hover:text-gray-900";
export function AppLayout({user, onLogout}: AppLayoutProps) {
    return (
        <>
        <header className="flex items-center justify-between px-6 py-4">
            <nav className="flex gap-6">
            <NavLink className={NavLinkClass} to="/">Home</NavLink>
            <NavLink className={NavLinkClass} to="/search">Search Tyres</NavLink>
            <NavLink className={NavLinkClass} to="/create-tyre">Create Tyre</NavLink>
            </nav>
            <div className="flex items-center gap-4">
                <span className="capitalize">{user}</span>
                <button onClick={onLogout}>Log Out</button>
            </div>
        </header>
        <main className="mx-auto max-w-5xl p-6" >
            <Outlet />
        </main>
        </>
    )
}