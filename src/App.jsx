import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./layouts/AdminLayout";
import BookingsPage from "./pages/BookingsPage";
import CourtsPage from "./pages/CourtsPage";
import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import NotificationsPage from "./pages/NotificationsPage";
import OrdersPage from "./pages/OrdersPage";
import PaymentsPage from "./pages/PaymentsPage";
import ProductsPage from "./pages/ProductsPage";
import ReviewsPage from "./pages/ReviewsPage";
import UsersPage from "./pages/UsersPage";
import VouchersPage from "./pages/VouchersPage";

// function PlaceholderPage({ title }) {
//   return (
//     <section>
//       <div className="page-header">
//         <div>
//           <h1>{title}</h1>
//           <p>Chức năng đang được xây dựng.</p>
//         </div>
//       </div>

//       <div className="dashboard-section">
//         Chưa có dữ liệu.
//       </div>
//     </section>
//   );
// }

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />

            <Route path="/courts" element={<CourtsPage />} />

            <Route path="/bookings" element={<BookingsPage />} />

            <Route path="/products" element={<ProductsPage />} />

            <Route path="/orders" element={<OrdersPage />} />
            <Route
              path="/payments"
              element={<PaymentsPage />}
            />
            <Route
              path="/users"
              element={<UsersPage />}
            />
            <Route
              path="/vouchers"
              element={<VouchersPage />}
            />

            <Route
              path="/reviews"
              element={<ReviewsPage />}
            />
            <Route
              path="/notifications"
              element={<NotificationsPage />}
            />

          </Route>
        </Route>

        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
