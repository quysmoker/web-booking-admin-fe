import { NavLink, Outlet, useNavigate } from "react-router-dom";
import authService from "../services/authService";

function AdminLayout() {
    const navigate = useNavigate();
    const user = authService.getCurrentUser();

    const handleLogout = () => {
        authService.logout();
        navigate("/login", { replace: true });
    };

    return (
        <div className="admin-layout">
            <aside className="sidebar">
                <div className="sidebar-logo">
                    <h2>Booking Admin</h2>
                    <p>Quản lý hệ thống</p>
                </div>

                <nav className="sidebar-menu">
                    <NavLink to="/dashboard">Tổng quan</NavLink>
                    <NavLink to="/courts">Quản lý sân</NavLink>
                    <NavLink to="/bookings">Đặt sân</NavLink>
                    <NavLink to="/products">Sản phẩm</NavLink>
                    <NavLink to="/orders">Đơn hàng</NavLink>
                    <NavLink to="/users">Người dùng</NavLink>
                    <NavLink to="/vouchers">Voucher</NavLink>
                    <NavLink to="/reviews">Đánh giá</NavLink>
                    <NavLink to="/notifications">Thông báo</NavLink>
                    <NavLink to="/payments">Thanh toán</NavLink>
                    <NavLink to="/reports">Báo cáo</NavLink>
                </nav>
            </aside>

            <div className="admin-content">
                <header className="admin-header">
                    <div>
                        <strong>Hệ thống quản trị</strong>
                    </div>

                    <div className="header-user">
                        <span>{user?.email || "Admin"}</span>

                        <button type="button" onClick={handleLogout}>
                            Đăng xuất
                        </button>
                    </div>
                </header>

                <main className="admin-main">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AdminLayout;
