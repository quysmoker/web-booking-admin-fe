const typeLabels = {
    system: "Hệ thống",
    booking: "Đặt sân",
    order: "Đơn hàng",
    payment: "Thanh toán",
    voucher: "Voucher",
    review: "Đánh giá",
};

const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date);
};

function NotificationTable({
    notifications,
    loading,
    updatingId,
    onStatusChange,
}) {
    if (loading) {
        return (
            <div className="table-message">
                Đang tải danh sách thông báo...
            </div>
        );
    }

    if (notifications.length === 0) {
        return (
            <div className="table-message">
                Không có thông báo phù hợp.
            </div>
        );
    }

    return (
        <div className="table-wrapper">
            <table className="notification-table">
                <thead>
                    <tr>
                        <th>STT</th>
                        <th>Người nhận</th>
                        <th>Loại</th>
                        <th>Thông báo</th>
                        <th>Đọc</th>
                        <th>Ngày gửi</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>

                <tbody>
                    {notifications.map((notification, index) => {
                        const notificationId =
                            notification.id || notification._id;
                        const recipient = notification.recipient || {};

                        return (
                            <tr key={notificationId}>
                                <td>{index + 1}</td>

                                <td>
                                    <div className="notification-recipient">
                                        <strong>
                                            {recipient.full_name
                                                || "Không xác định"}
                                        </strong>
                                        <small>{recipient.email || "—"}</small>
                                    </div>
                                </td>

                                <td>
                                    <span
                                        className={
                                            `notification-type `
                                            + `notification-type-${notification.notification_type}`
                                        }
                                    >
                                        {typeLabels[notification.notification_type]
                                            || notification.notification_type}
                                    </span>
                                </td>

                                <td>
                                    <div className="notification-content">
                                        <strong>{notification.title}</strong>
                                        <small title={notification.message}>
                                            {notification.message}
                                        </small>
                                    </div>
                                </td>

                                <td>
                                    <span
                                        className={
                                            notification.is_read
                                                ? "read-status read-status-read"
                                                : "read-status read-status-unread"
                                        }
                                    >
                                        {notification.is_read
                                            ? "Đã đọc"
                                            : "Chưa đọc"}
                                    </span>
                                </td>

                                <td>{formatDate(notification.created_at)}</td>

                                <td>
                                    <span
                                        className={
                                            notification.is_active
                                                ? "notification-status notification-status-active"
                                                : "notification-status notification-status-inactive"
                                        }
                                    >
                                        {notification.is_active
                                            ? "Đang hoạt động"
                                            : "Đã ẩn"}
                                    </span>
                                </td>

                                <td>
                                    <button
                                        className={
                                            notification.is_active
                                                ? "lock-button"
                                                : "unlock-button"
                                        }
                                        type="button"
                                        disabled={updatingId === notificationId}
                                        onClick={() => {
                                            onStatusChange(notification);
                                        }}
                                    >
                                        {updatingId === notificationId
                                            ? "Đang lưu..."
                                            : notification.is_active
                                                ? "Ẩn"
                                                : "Khôi phục"}
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

export default NotificationTable;
