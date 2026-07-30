import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import dashboardService from "../services/dashboardService";

const bookingStatusLabels = {
    pending: "Chờ xác nhận",
    confirmed: "Đã xác nhận",
    cancelled: "Đã hủy",
    completed: "Hoàn thành",
};

const orderStatusLabels = {
    pending: "Chờ xác nhận",
    confirmed: "Đã xác nhận",
    shipping: "Đang giao",
    completed: "Hoàn thành",
    cancelled: "Đã hủy",
};

function DashboardPage() {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadDashboard = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response =
                await dashboardService.getOverview();

            setDashboard(response.data);
        } catch (err) {
            console.error("Lỗi tải Dashboard:", err);

            setError(
                err.response?.data?.message ||
                "Không thể tải dữ liệu Dashboard",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timeoutId = window.setTimeout(
            loadDashboard,
            0,
        );

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [loadDashboard]);

    const formatPrice = (value) => {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
        }).format(Number(value || 0));
    };

    const formatDate = (value) => {
        if (!value) {
            return "—";
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "—";
        }

        return new Intl.DateTimeFormat("vi-VN", {
            dateStyle: "short",
            timeStyle: "short",
        }).format(date);
    };

    const monthlyStatistics = useMemo(
        () => (
            dashboard?.monthly_statistics || []
        ),
        [dashboard],
    );

    const maxRevenue = useMemo(() => {
        const values = monthlyStatistics.map(
            (item) => Number(item.total_revenue || 0),
        );

        return Math.max(...values, 1);
    }, [monthlyStatistics]);

    const maxActivity = useMemo(() => {
        const values = monthlyStatistics.flatMap(
            (item) => [
                Number(item.booking_count || 0),
                Number(item.order_count || 0),
            ],
        );

        return Math.max(...values, 1);
    }, [monthlyStatistics]);

    if (loading) {
        return (
            <section className="dashboard-page">
                <div className="dashboard-loading">
                    Đang tải dữ liệu Dashboard...
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section className="dashboard-page">
                <div className="alert alert-error">
                    {error}
                </div>

                <button
                    type="button"
                    className="primary-button"
                    onClick={loadDashboard}
                >
                    Thử lại
                </button>
            </section>
        );
    }

    const summary = dashboard?.summary || {};

    const summaryCards = [
        {
            title: "Tổng doanh thu",
            value: formatPrice(summary.total_revenue),
            description: "Booking và đơn hàng hoàn thành",
            icon: "₫",
        },
        {
            title: "Doanh thu đặt sân",
            value: formatPrice(summary.booking_revenue),
            description: `${summary.total_bookings || 0} lượt đặt sân`,
            icon: "B",
        },
        {
            title: "Doanh thu bán hàng",
            value: formatPrice(summary.order_revenue),
            description: `${summary.total_orders || 0} đơn hàng`,
            icon: "O",
        },
        {
            title: "Khách hàng",
            value: summary.total_customers || 0,
            description: "Tài khoản có vai trò user",
            icon: "U",
        },
        {
            title: "Sân",
            value: summary.total_courts || 0,
            description: `${summary.active_courts || 0} sân hoạt động`,
            icon: "C",
        },
        {
            title: "Sản phẩm",
            value: summary.total_products || 0,
            description: `${summary.active_products || 0} sản phẩm hoạt động`,
            icon: "P",
        },
        {
            title: "Booking hôm nay",
            value: summary.bookings_today || 0,
            description: `${summary.pending_bookings || 0} booking chờ xử lý`,
            icon: "D",
        },
        {
            title: "Đơn hàng hôm nay",
            value: summary.orders_today || 0,
            description: `${summary.pending_orders || 0} đơn chờ xử lý`,
            icon: "N",
        },
    ];

    return (
        <section className="dashboard-page">
            <div className="dashboard-header">
                <div>
                    <h1>Tổng quan hệ thống</h1>
                    <p>
                        Theo dõi hoạt động đặt sân và bán hàng.
                    </p>
                </div>

                <button
                    type="button"
                    className="secondary-button"
                    onClick={loadDashboard}
                >
                    Làm mới
                </button>
            </div>

            <div className="dashboard-summary-grid">
                {summaryCards.map((card) => (
                    <article
                        className="dashboard-summary-card"
                        key={card.title}
                    >
                        <div className="dashboard-card-icon">
                            {card.icon}
                        </div>

                        <div>
                            <span>{card.title}</span>
                            <strong>{card.value}</strong>
                            <small>{card.description}</small>
                        </div>
                    </article>
                ))}
            </div>

            <div className="dashboard-chart-grid">
                <article className="dashboard-panel">
                    <div className="dashboard-panel-header">
                        <div>
                            <h2>Doanh thu 6 tháng gần nhất</h2>
                            <p>
                                Tổng doanh thu booking và đơn hàng
                                hoàn thành.
                            </p>
                        </div>
                    </div>

                    <div className="revenue-chart">
                        {monthlyStatistics.map((item) => {
                            const height =
                                (Number(item.total_revenue || 0) /
                                    maxRevenue) *
                                100;

                            return (
                                <div
                                    className="chart-column"
                                    key={`${item.year}-${item.month}`}
                                >
                                    <div className="chart-value">
                                        {formatPrice(item.total_revenue)}
                                    </div>

                                    <div className="chart-bar-area">
                                        <div
                                            className="chart-bar revenue-bar"
                                            style={{
                                                height: `${Math.max(
                                                    height,
                                                    item.total_revenue > 0
                                                        ? 8
                                                        : 0,
                                                )}%`,
                                            }}
                                        />
                                    </div>

                                    <span>{item.short_label}</span>
                                </div>
                            );
                        })}
                    </div>
                </article>

                <article className="dashboard-panel">
                    <div className="dashboard-panel-header">
                        <div>
                            <h2>Booking và đơn hàng</h2>
                            <p>
                                Số lượng phát sinh theo từng tháng.
                            </p>
                        </div>
                    </div>

                    <div className="activity-chart">
                        {monthlyStatistics.map((item) => {
                            const bookingHeight =
                                (Number(item.booking_count || 0) /
                                    maxActivity) *
                                100;

                            const orderHeight =
                                (Number(item.order_count || 0) /
                                    maxActivity) *
                                100;

                            return (
                                <div
                                    className="activity-column"
                                    key={`${item.year}-${item.month}`}
                                >
                                    <div className="activity-bars">
                                        <div
                                            className="activity-bar booking-bar"
                                            style={{
                                                height: `${Math.max(
                                                    bookingHeight,
                                                    item.booking_count > 0
                                                        ? 8
                                                        : 0,
                                                )}%`,
                                            }}
                                            title={`Booking: ${item.booking_count}`}
                                        />

                                        <div
                                            className="activity-bar order-bar"
                                            style={{
                                                height: `${Math.max(
                                                    orderHeight,
                                                    item.order_count > 0
                                                        ? 8
                                                        : 0,
                                                )}%`,
                                            }}
                                            title={`Đơn hàng: ${item.order_count}`}
                                        />
                                    </div>

                                    <span>{item.short_label}</span>
                                </div>
                            );
                        })}
                    </div>

                    <div className="chart-legend">
                        <span>
                            <i className="legend-booking" />
                            Booking
                        </span>

                        <span>
                            <i className="legend-order" />
                            Đơn hàng
                        </span>
                    </div>
                </article>
            </div>

            <div className="dashboard-list-grid">
                <article className="dashboard-panel">
                    <div className="dashboard-panel-header">
                        <div>
                            <h2>Booking mới nhất</h2>
                            <p>5 lượt đặt sân gần đây.</p>
                        </div>
                    </div>

                    {!dashboard.recent_bookings?.length ? (
                        <div className="dashboard-empty">
                            Chưa có booking.
                        </div>
                    ) : (
                        <div className="dashboard-list">
                            {dashboard.recent_bookings.map(
                                (booking) => (
                                    <div
                                        className="dashboard-list-item"
                                        key={booking.id}
                                    >
                                        <div>
                                            <strong>
                                                {booking.court?.name ||
                                                    "Sân không tồn tại"}
                                            </strong>

                                            <span>
                                                {booking.user?.full_name ||
                                                    booking.user?.email ||
                                                    "Khách hàng"}
                                            </span>

                                            <small>
                                                {formatDate(booking.start_time)}
                                            </small>
                                        </div>

                                        <div className="dashboard-list-right">
                                            <strong>
                                                {formatPrice(
                                                    booking.total_price,
                                                )}
                                            </strong>

                                            <span
                                                className={`dashboard-status status-${booking.status}`}
                                            >
                                                {bookingStatusLabels[
                                                    booking.status
                                                ] || booking.status}
                                            </span>
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>
                    )}
                </article>

                <article className="dashboard-panel">
                    <div className="dashboard-panel-header">
                        <div>
                            <h2>Đơn hàng mới nhất</h2>
                            <p>5 đơn hàng gần đây.</p>
                        </div>
                    </div>

                    {!dashboard.recent_orders?.length ? (
                        <div className="dashboard-empty">
                            Chưa có đơn hàng.
                        </div>
                    ) : (
                        <div className="dashboard-list">
                            {dashboard.recent_orders.map((order) => (
                                <div
                                    className="dashboard-list-item"
                                    key={order.id}
                                >
                                    <div>
                                        <strong>{order.code}</strong>

                                        <span>
                                            {order.recipient_name ||
                                                order.user?.full_name ||
                                                "Khách hàng"}
                                        </span>

                                        <small>
                                            {formatDate(order.created_at)}
                                        </small>
                                    </div>

                                    <div className="dashboard-list-right">
                                        <strong>
                                            {formatPrice(order.total_amount)}
                                        </strong>

                                        <span
                                            className={`dashboard-status status-${order.status}`}
                                        >
                                            {orderStatusLabels[order.status] ||
                                                order.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </article>
            </div>
        </section>
    );
}

export default DashboardPage;
