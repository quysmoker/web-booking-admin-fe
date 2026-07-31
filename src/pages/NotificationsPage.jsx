import { useCallback, useEffect, useMemo, useState } from "react";

import NotificationForm from "../components/notifications/NotificationForm";
import NotificationTable from "../components/notifications/NotificationTable";
import notificationService from "../services/notificationService";
import userService from "../services/userService";

const initialForm = {
    send_mode: "single",
    recipient_id: "",
    recipient_role: "all",
    notification_type: "system",
    title: "",
    message: "",
    related_type: "",
    related_id: "",
};

const getNotificationId = (notification) => {
    return notification.id || notification._id;
};

const getErrorMessage = (error, fallback) => {
    return (
        error.response?.data?.message
        || error.response?.data?.detail
        || error.response?.data?.error
        || fallback
    );
};

function NotificationsPage() {
    const [notifications, setNotifications] = useState([]);
    const [users, setUsers] = useState([]);
    const [formData, setFormData] = useState(initialForm);
    const [showForm, setShowForm] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");
    const [readFilter, setReadFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadData = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const [notificationData, userData] = await Promise.all([
                notificationService.getAll(),
                userService.getAll(),
            ]);

            const notificationList =
                notificationData.results
                || notificationData.notifications
                || notificationData.data
                || (Array.isArray(notificationData)
                    ? notificationData
                    : []);

            const userList =
                userData.results
                || userData.users
                || userData.data
                || (Array.isArray(userData) ? userData : []);

            setNotifications(notificationList);
            setUsers(
                userList.filter((user) => user.is_active),
            );
        } catch (loadError) {
            setError(
                getErrorMessage(
                    loadError,
                    "Không thể tải dữ liệu thông báo",
                ),
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timeoutId = window.setTimeout(loadData, 0);
        return () => window.clearTimeout(timeoutId);
    }, [loadData]);

    const filteredNotifications = useMemo(() => {
        const keyword = searchText.trim().toLowerCase();

        return notifications.filter((notification) => {
            const matchesType =
                typeFilter === "all"
                || notification.notification_type === typeFilter;

            const matchesRead =
                readFilter === "all"
                || String(notification.is_read) === readFilter;

            const matchesStatus =
                statusFilter === "all"
                || String(notification.is_active) === statusFilter;

            const searchableText = [
                notification.title,
                notification.message,
                notification.recipient?.full_name,
                notification.recipient?.email,
                notification.related_id,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                !keyword || searchableText.includes(keyword);

            return (
                matchesType
                && matchesRead
                && matchesStatus
                && matchesSearch
            );
        });
    }, [
        notifications,
        searchText,
        typeFilter,
        readFilter,
        statusFilter,
    ]);

    const statistics = useMemo(
        () => ({
            total: notifications.length,
            active: notifications.filter(
                (notification) => notification.is_active,
            ).length,
            unread: notifications.filter(
                (notification) => (
                    notification.is_active
                    && !notification.is_read
                ),
            ).length,
            inactive: notifications.filter(
                (notification) => !notification.is_active,
            ).length,
        }),
        [notifications],
    );

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: value,
            ...(name === "send_mode" && value === "single"
                ? { recipient_role: "all" }
                : {}),
            ...(name === "send_mode" && value === "broadcast"
                ? { recipient_id: "" }
                : {}),
        }));
    };

    const resetForm = () => {
        setFormData(initialForm);
        setShowForm(false);
    };

    const openForm = () => {
        setFormData(initialForm);
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        setError("");
        setSuccess("");

        const payload = {
            notification_type: formData.notification_type,
            title: formData.title.trim(),
            message: formData.message.trim(),
            related_type: formData.related_type.trim(),
            related_id: formData.related_id.trim(),
        };

        try {
            if (formData.send_mode === "single") {
                await notificationService.create({
                    ...payload,
                    recipient_id: formData.recipient_id,
                });

                setSuccess("Gửi thông báo thành công");
            } else {
                const response = await notificationService.broadcast({
                    ...payload,
                    recipient_role: formData.recipient_role,
                });

                const sentCount = response.data?.sent_count ?? 0;
                setSuccess(
                    `Đã gửi thông báo cho ${sentCount} tài khoản`,
                );
            }

            resetForm();
            await loadData();
        } catch (submitError) {
            setError(
                getErrorMessage(
                    submitError,
                    "Không thể gửi thông báo",
                ),
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleStatusChange = async (notification) => {
        const notificationId = getNotificationId(notification);
        const newStatus = !notification.is_active;
        const actionText = newStatus ? "khôi phục" : "ẩn";

        if (!notificationId) {
            setError("Không tìm thấy ID thông báo");
            return;
        }

        if (!window.confirm(
            `Bạn có chắc muốn ${actionText} thông báo này không?`,
        )) {
            return;
        }

        setUpdatingId(notificationId);
        setError("");
        setSuccess("");

        try {
            await notificationService.updateStatus(
                notificationId,
                newStatus,
            );
            setSuccess(`Đã ${actionText} thông báo thành công`);
            await loadData();
        } catch (statusError) {
            setError(
                getErrorMessage(
                    statusError,
                    "Không thể cập nhật trạng thái thông báo",
                ),
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const clearFilters = () => {
        setSearchText("");
        setTypeFilter("all");
        setReadFilter("all");
        setStatusFilter("all");
    };

    return (
        <section className="notification-page">
            <div className="page-header">
                <div>
                    <h1>Quản lý thông báo</h1>
                    <p>Gửi và quản lý thông báo trong hệ thống.</p>
                </div>

                <button
                    className="primary-button"
                    type="button"
                    onClick={openForm}
                >
                    + Gửi thông báo
                </button>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <div className="notification-statistics">
                <article><span>Tổng thông báo</span><strong>{statistics.total}</strong></article>
                <article><span>Đang hoạt động</span><strong>{statistics.active}</strong></article>
                <article><span>Chưa đọc</span><strong>{statistics.unread}</strong></article>
                <article><span>Đã ẩn</span><strong>{statistics.inactive}</strong></article>
            </div>

            {showForm && (
                <NotificationForm
                    formData={formData}
                    users={users}
                    submitting={submitting}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    onCancel={resetForm}
                />
            )}

            <div className="notification-table-card">
                <div className="notification-toolbar">
                    <input
                        type="search"
                        value={searchText}
                        onChange={(event) => setSearchText(event.target.value)}
                        placeholder="Tìm tiêu đề, nội dung hoặc người nhận..."
                    />

                    <select
                        value={typeFilter}
                        onChange={(event) => setTypeFilter(event.target.value)}
                    >
                        <option value="all">Tất cả loại</option>
                        <option value="system">Hệ thống</option>
                        <option value="booking">Đặt sân</option>
                        <option value="order">Đơn hàng</option>
                        <option value="payment">Thanh toán</option>
                        <option value="voucher">Voucher</option>
                        <option value="review">Đánh giá</option>
                    </select>

                    <select
                        value={readFilter}
                        onChange={(event) => setReadFilter(event.target.value)}
                    >
                        <option value="all">Tất cả lượt đọc</option>
                        <option value="false">Chưa đọc</option>
                        <option value="true">Đã đọc</option>
                    </select>

                    <select
                        value={statusFilter}
                        onChange={(event) => setStatusFilter(event.target.value)}
                    >
                        <option value="all">Tất cả trạng thái</option>
                        <option value="true">Đang hoạt động</option>
                        <option value="false">Đã ẩn</option>
                    </select>

                    <button
                        className="secondary-button"
                        type="button"
                        onClick={clearFilters}
                    >
                        Xóa lọc
                    </button>
                </div>

                <NotificationTable
                    notifications={filteredNotifications}
                    loading={loading}
                    updatingId={updatingId}
                    onStatusChange={handleStatusChange}
                />
            </div>
        </section>
    );
}

export default NotificationsPage;
