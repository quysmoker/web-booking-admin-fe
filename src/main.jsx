import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.jsx";
import "./index.css";
import "./styles/admin.css";
import "./styles/booking.css";
import "./styles/court.css";
import "./styles/dashboard.css";
import "./styles/notification.css";
import "./styles/order.css";
import "./styles/payment.css";
import "./styles/product.css";
import "./styles/report.css";
import "./styles/review.css";
import "./styles/user.css";
import "./styles/voucher.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
