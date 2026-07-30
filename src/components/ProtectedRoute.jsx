import {
    Navigate,
    Outlet,
} from "react-router-dom";

import authService from "../services/authService";


function ProtectedRoute() {
    if (!authService.isAuthenticated()) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    const user = authService.getCurrentUser();

    const allowedRoles = [
        "admin",
        "staff",
    ];

    if (!allowedRoles.includes(user?.role)) {
        authService.logout();

        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    return <Outlet />;
}

export default ProtectedRoute;
