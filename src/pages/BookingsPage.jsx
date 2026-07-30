import { useCallback, useEffect, useMemo, useState } from "react";

import bookingService from "../services/bookingService";

function BookingsPage() {
    const [bookings, setBookings] = useState([]);
    const [selectedBooking, setSelectedBooking] = useState(null);

    const [statusFilter, setStatusFilter] = useState("all");
    const [searchText, setSearchText] = useState("");

    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadBookings = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await bookingService.getAll();

            const bookingList =
                data.results ||
                data.bookings ||
                data.data ||
                (Array.isArray(data) ? data : []);

            setBookings(bookingList);
        } catch (err) {
            console.error("Lỗi lấy danh sách booking:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                err.response?.data?.error ||
                "Không thể tải danh sách đặt sân",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timeoutId = window.setTimeout(
            loadBookings,
            0,
        );

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [loadBookings]);

    const filteredBookings = useMemo(() => {
        const keyword = searchText.trim().toLowerCase();

        return bookings.filter((booking) => {
            const status = booking.status || "";

            const customerName =
                booking.user?.full_name ||
                booking.user?.name ||
                booking.customer_name ||
                booking.customer?.name ||
                "";

            const customerEmail =
                booking.user?.email ||
                booking.customer_email ||
                booking.customer?.email ||
                "";

            const courtName =
                booking.court?.name ||
                booking.court_name ||
                "";

            const matchesStatus =
                statusFilter === "all" ||
                status === statusFilter;

            const searchableContent = [
                customerName,
                customerEmail,
                courtName,
                booking.id,
                booking._id,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                !keyword || searchableContent.includes(keyword);

            return matchesStatus && matchesSearch;
        });
    }, [bookings, searchText, statusFilter]);

    const getBookingId = (booking) => {
        return booking.id || booking._id;
    };

    const getCustomerName = (booking) => {
        return (
            booking.user?.full_name ||
            booking.user?.name ||
            booking.customer?.name ||
            booking.customer_name ||
            booking.user?.email ||
            booking.customer_email ||
            "Chưa xác định"
        );
    };

    const getCustomerEmail = (booking) => {
        return (
            booking.user?.email ||
            booking.customer?.email ||
            booking.customer_email ||
            "—"
        );
    };

    const getCourtName = (booking) => {
        return (
            booking.court?.name ||
            booking.court_name ||
            booking.court_id?.name ||
            "Chưa xác định"
        );
    };

    const getBookingDate = (booking) => {
        return (
            booking.booking_date ||
            booking.date ||
            booking.start_date ||
            booking.start_time ||
            null
        );
    };

    const formatDate = (value) => {
        if (!value) {
            return "—";
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return value;
        }

        return new Intl.DateTimeFormat("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        }).format(date);
    };

    const formatDateTime = (value) => {
        if (!value) {
            return "—";
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return value;
        }

        return new Intl.DateTimeFormat("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        }).format(date);
    };

    const formatTime = (value) => {
        if (!value) {
            return "—";
        }

        if (
            typeof value === "string" &&
            /^\d{1,2}:\d{2}/.test(value)
        ) {
            return value.slice(0, 5);
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return value;
        }

        return new Intl.DateTimeFormat("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
        }).format(date);
    };

    const formatPrice = (value) => {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
        }).format(Number(value || 0));
    };

    const getStatusText = (status) => {
        const labels = {
            pending: "Chờ xác nhận",
            confirmed: "Đã xác nhận",
            paid: "Đã thanh toán",
            completed: "Hoàn thành",
            cancelled: "Đã hủy",
            canceled: "Đã hủy",
        };

        return labels[status] || status || "Chưa xác định";
    };

    const handleUpdateStatus = async (booking, newStatus) => {
        const bookingId = getBookingId(booking);

        if (!bookingId) {
            setError("Không tìm thấy ID booking");
            return;
        }

        if (
            newStatus === "cancelled" &&
            !window.confirm("Bạn có chắc muốn hủy booking này không?")
        ) {
            return;
        }

        setUpdatingId(bookingId);
        setError("");
        setSuccess("");

        try {
            await bookingService.updateStatus(
                bookingId,
                newStatus,
            );

            setSuccess(
                `Đã cập nhật trạng thái thành "${getStatusText(
                    newStatus,
                )}"`,
            );

            await loadBookings();
        } catch (err) {
            console.error("Lỗi cập nhật booking:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                err.response?.data?.error ||
                JSON.stringify(err.response?.data) ||
                "Không thể cập nhật trạng thái booking",
            );
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <section className="booking-page">
            <div className="page-header">
                <div>
                    <h1>Quản lý đặt sân</h1>
                    <p>Theo dõi và xử lý các yêu cầu đặt sân.</p>
                </div>

                <button
                    className="secondary-button"
                    type="button"
                    onClick={loadBookings}
                    disabled={loading}
                >
                    Làm mới
                </button>
            </div>

            {error && (
                <div className="alert alert-error">{error}</div>
            )}

            {success && (
                <div className="alert alert-success">{success}</div>
            )}

            <div className="booking-statistics">
                <article>
                    <span>Tổng booking</span>
                    <strong>{bookings.length}</strong>
                </article>

                <article>
                    <span>Chờ xác nhận</span>
                    <strong>
                        {
                            bookings.filter(
                                (booking) => booking.status === "pending",
                            ).length
                        }
                    </strong>
                </article>

                <article>
                    <span>Đã xác nhận</span>
                    <strong>
                        {
                            bookings.filter(
                                (booking) =>
                                    booking.status === "confirmed",
                            ).length
                        }
                    </strong>
                </article>

                <article>
                    <span>Hoàn thành</span>
                    <strong>
                        {
                            bookings.filter(
                                (booking) =>
                                    booking.status === "completed",
                            ).length
                        }
                    </strong>
                </article>
            </div>

            <div className="booking-table-card">
                <div className="booking-toolbar">
                    <input
                        type="search"
                        placeholder="Tìm khách hàng hoặc tên sân..."
                        value={searchText}
                        onChange={(event) =>
                            setSearchText(event.target.value)
                        }
                    />

                    <select
                        value={statusFilter}
                        onChange={(event) =>
                            setStatusFilter(event.target.value)
                        }
                    >
                        <option value="all">Tất cả trạng thái</option>
                        <option value="pending">Chờ xác nhận</option>
                        <option value="confirmed">Đã xác nhận</option>

                        <option value="completed">Hoàn thành</option>
                        <option value="cancelled">Đã hủy</option>
                    </select>
                </div>

                {loading ? (
                    <div className="table-message">
                        Đang tải danh sách booking...
                    </div>
                ) : filteredBookings.length === 0 ? (
                    <div className="table-message">
                        Không có booking phù hợp.
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table className="booking-table">
                            <thead>
                                <tr>
                                    <th>STT</th>
                                    <th>Khách hàng</th>
                                    <th>Sân</th>
                                    <th>Ngày đặt</th>
                                    <th>Khung giờ</th>
                                    <th>Tổng tiền</th>
                                    <th>Trạng thái</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredBookings.map(
                                    (booking, index) => {
                                        const bookingId =
                                            getBookingId(booking) || index;

                                        const startTime =
                                            booking.start_time ||
                                            booking.startTime;

                                        const endTime =
                                            booking.end_time ||
                                            booking.endTime;

                                        const totalPrice =
                                            booking.total_price ??
                                            booking.total_amount ??
                                            booking.amount;

                                        return (
                                            <tr key={bookingId}>
                                                <td>{index + 1}</td>

                                                <td>
                                                    <strong>
                                                        {getCustomerName(booking)}
                                                    </strong>

                                                    <small>
                                                        {getCustomerEmail(booking)}
                                                    </small>
                                                </td>

                                                <td>{getCourtName(booking)}</td>

                                                <td>
                                                    {formatDate(
                                                        getBookingDate(booking),
                                                    )}
                                                </td>

                                                <td>
                                                    {formatTime(startTime)}
                                                    {" - "}
                                                    {formatTime(endTime)}
                                                </td>

                                                <td>
                                                    {formatPrice(totalPrice)}
                                                </td>

                                                <td>
                                                    <span
                                                        className={`booking-status booking-status-${booking.status}`}
                                                    >
                                                        {getStatusText(
                                                            booking.status,
                                                        )}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="booking-actions">
                                                        <button
                                                            className="view-button"
                                                            type="button"
                                                            onClick={() =>
                                                                setSelectedBooking(booking)
                                                            }
                                                        >
                                                            Xem
                                                        </button>

                                                        {booking.status ===
                                                            "pending" && (
                                                                <button
                                                                    className="confirm-button"
                                                                    type="button"
                                                                    disabled={
                                                                        updatingId === bookingId
                                                                    }
                                                                    onClick={() =>
                                                                        handleUpdateStatus(
                                                                            booking,
                                                                            "confirmed",
                                                                        )
                                                                    }
                                                                >
                                                                    Xác nhận
                                                                </button>
                                                            )}

                                                        {booking.status ===
                                                            "confirmed" && (
                                                                <button
                                                                    className="complete-button"
                                                                    type="button"
                                                                    disabled={
                                                                        updatingId === bookingId
                                                                    }
                                                                    onClick={() =>
                                                                        handleUpdateStatus(
                                                                            booking,
                                                                            "completed",
                                                                        )
                                                                    }
                                                                >
                                                                    Hoàn thành
                                                                </button>
                                                            )}

                                                        {![
                                                            "completed",
                                                            "cancelled",
                                                            "canceled",
                                                        ].includes(booking.status) && (
                                                                <button
                                                                    className="cancel-button"
                                                                    type="button"
                                                                    disabled={
                                                                        updatingId === bookingId
                                                                    }
                                                                    onClick={() =>
                                                                        handleUpdateStatus(
                                                                            booking,
                                                                            "cancelled",
                                                                        )
                                                                    }
                                                                >
                                                                    Hủy
                                                                </button>
                                                            )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    },
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {selectedBooking && (
                <div
                    className="booking-modal-overlay"
                    onClick={() => setSelectedBooking(null)}
                >
                    <div
                        className="booking-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="form-card-header">
                            <h2>Chi tiết booking</h2>

                            <button
                                className="close-button"
                                type="button"
                                onClick={() => setSelectedBooking(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="booking-detail-grid">
                            <div>
                                <span>Mã booking</span>
                                <strong>
                                    {getBookingId(selectedBooking) || "—"}
                                </strong>
                            </div>

                            <div>
                                <span>Khách hàng</span>
                                <strong>
                                    {getCustomerName(selectedBooking)}
                                </strong>
                            </div>

                            <div>
                                <span>Email</span>
                                <strong>
                                    {getCustomerEmail(selectedBooking)}
                                </strong>
                            </div>

                            <div>
                                <span>Sân</span>
                                <strong>
                                    {getCourtName(selectedBooking)}
                                </strong>
                            </div>

                            <div>
                                <span>Ngày đặt</span>
                                <strong>
                                    {formatDate(
                                        getBookingDate(selectedBooking),
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span>Thời gian tạo</span>
                                <strong>
                                    {formatDateTime(
                                        selectedBooking.created_at,
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span>Trạng thái</span>
                                <strong>
                                    {getStatusText(
                                        selectedBooking.status,
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span>Tổng tiền</span>
                                <strong>
                                    {formatPrice(
                                        selectedBooking.total_price ??
                                        selectedBooking.total_amount ??
                                        selectedBooking.amount,
                                    )}
                                </strong>
                            </div>
                        </div>

                        {selectedBooking.note && (
                            <div className="booking-note">
                                <span>Ghi chú</span>
                                <p>{selectedBooking.note}</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}

export default BookingsPage;
