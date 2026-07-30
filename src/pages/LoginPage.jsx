import { useState } from "react";
import {
    Navigate,
    useNavigate,
} from "react-router-dom";

import authService from "../services/authService";


function LoginPage() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (authService.isAuthenticated()) {
        return (
            <Navigate
                to="/dashboard"
                replace
            />
        );
    }

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setLoading(true);

        try {
            const data = await authService.login(
                formData.email.trim(),
                formData.password,
            );

            const token =
                data.access_token ||
                data.access ||
                data.token ||
                data.data?.access_token ||
                data.data?.access ||
                data.data?.token;

            if (!token) {
                throw new Error(
                    "Backend không trả về JWT token",
                );
            }

            const user =
                data.user ||
                data.data?.user || {
                    email: formData.email.trim(),
                };

            const allowedRoles = [
                "admin",
                "staff",
            ];

            if (!allowedRoles.includes(user.role)) {
                authService.logout();

                throw new Error(
                    "Tài khoản không có quyền "
                    + "truy cập trang quản trị",
                );
            }

            localStorage.setItem(
                "access_token",
                token,
            );

            localStorage.setItem(
                "user",
                JSON.stringify(user),
            );

            navigate(
                "/dashboard",
                { replace: true },
            );
        } catch (err) {
            authService.logout();

            setError(
                err.response?.data?.message
                || err.response?.data?.detail
                || err.response?.data?.error
                || err.message
                || "Email hoặc mật khẩu không chính xác",
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <div className="login-heading">
                    <h1>
                        Đăng nhập quản trị
                    </h1>

                    <p>
                        Sport Booking Management System
                    </p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="email">
                            Email
                        </label>

                        <input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="admin@example.com"
                            value={formData.email}
                            onChange={handleChange}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">
                            Mật khẩu
                        </label>

                        <input
                            id="password"
                            name="password"
                            type="password"
                            placeholder="Nhập mật khẩu"
                            value={formData.password}
                            onChange={handleChange}
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    {error && (
                        <div className="form-error">
                            {error}
                        </div>
                    )}

                    <button
                        className="login-button"
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Đang đăng nhập..."
                            : "Đăng nhập"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default LoginPage;
