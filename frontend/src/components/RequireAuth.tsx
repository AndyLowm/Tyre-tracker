import { Navigate, Outlet } from "react-router";
interface RequireAuthProps {
    user: string | null;
}
export function RequireAuth ({user}: RequireAuthProps ) {
    if(user) {
        return <Outlet />
    }
    return <Navigate to="/login" replace />
}