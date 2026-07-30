import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import orderService from "../services/orderService";

const statusLabels = {
    pending: "Chờ xác nhận",
    confirmed: "Đã xác nhận",
    shipping: "Đang giao",
    completed: "Hoàn thành",
    cancelled: "Đã hủy",
};

const paymentMethodLabels = {
    cod: "Thanh toán khi nhận hàng",
    bank_transfer: "Chuyển khoản",
    vnpay: "VNPay",
    momo: "MoMo",
};

const paymentStatusLabels = {
    unpaid: "Chưa thanh toán",
    paid: "Đã thanh toán",
    refunded: "Đã hoàn tiền",
};

function OrdersPage() {
    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] =
        useState(null);

    const [searchText, setSearchText] = useState("");
    const [statusFilter, setStatusFilter] =
        useState("all");

    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] =
        useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadOrders = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const params =
                statusFilter !== "all"
                    ? { status: statusFilter }
                    : {};

            const response = await orderService.getAll(params);

            setOrders(
                Array.isArray(response.data)
                    ? response.data
                    : [],
            );
        } catch (err) {
            console.error("Lỗi tải đơn hàng:", err);

            setError(
                err.response?.data?.message ||
                "Không thể tải danh sách đơn hàng",
            );
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        const timeoutId = window.setTimeout(
            loadOrders,
            0,
        );

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [loadOrders]);

    const filteredOrders = useMemo(() => {
        const keyword = searchText.trim().toLowerCase();

        if (!keyword) {
            return orders;
        }

        return orders.filter((order) => {
            const searchableText = [
                order.code,
                order.recipient_name,
                order.recipient_phone,
                order.shipping_address,
                order.user?.full_name,
                order.user?.name,
                order.user?.email,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return searchableText.includes(keyword);
        });
    }, [orders, searchText]);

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

        return new Intl.DateTimeFormat("vi-VN", {
            dateStyle: "short",
            timeStyle: "short",
        }).format(new Date(value));
    };

    const getNextStatus = (status) => {
        const transitions = {
            pending: "confirmed",
            confirmed: "shipping",
            shipping: "completed",
        };

        return transitions[status] || null;
    };

    const getNextStatusLabel = (status) => {
        const labels = {
            pending: "Xác nhận đơn",
            confirmed: "Chuyển sang giao hàng",
            shipping: "Hoàn thành đơn",
        };

        return labels[status] || "";
    };

    const handleUpdateStatus = async (order) => {
        const nextStatus = getNextStatus(order.status);

        if (!nextStatus) {
            return;
        }

        const confirmed = window.confirm(
            `Chuyển đơn ${order.code} sang trạng thái "${statusLabels[nextStatus]}"?`,
        );

        if (!confirmed) {
            return;
        }

        setProcessingId(order.id);
        setError("");
        setSuccess("");

        try {
            await orderService.updateStatus(
                order.id,
                nextStatus,
            );

            setSuccess("Cập nhật trạng thái thành công");
            await loadOrders();

            if (selectedOrder?.id === order.id) {
                const response =
                    await orderService.getById(order.id);

                setSelectedOrder(response.data);
            }
        } catch (err) {
            console.error("Lỗi cập nhật đơn:", err);

            setError(
                err.response?.data?.message ||
                "Không thể cập nhật trạng thái đơn hàng",
            );
        } finally {
            setProcessingId("");
        }
    };

    const handleCancel = async (order) => {
        const confirmed = window.confirm(
            `Bạn có chắc muốn hủy đơn ${order.code} không?`,
        );

        if (!confirmed) {
            return;
        }

        setProcessingId(order.id);
        setError("");
        setSuccess("");

        try {
            await orderService.cancel(order.id);

            setSuccess("Hủy đơn hàng thành công");
            setSelectedOrder(null);
            await loadOrders();
        } catch (err) {
            console.error("Lỗi hủy đơn:", err);

            setError(
                err.response?.data?.message ||
                "Không thể hủy đơn hàng",
            );
        } finally {
            setProcessingId("");
        }
    };

    const handleViewDetail = async (orderId) => {
        setError("");

        try {
            const response =
                await orderService.getById(orderId);

            setSelectedOrder(response.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Không thể tải chi tiết đơn hàng",
            );
        }
    };

    const statistics = useMemo(() => {
        return {
            total: orders.length,
            pending: orders.filter(
                (order) => order.status === "pending",
            ).length,
            shipping: orders.filter(
                (order) => order.status === "shipping",
            ).length,
            completed: orders.filter(
                (order) => order.status === "completed",
            ).length,
        };
    }, [orders]);

    return (
        <section className="orders-page">
            <div className="page-header">
                <div>
                    <h1>Quản lý đơn hàng</h1>
                    <p>
                        Theo dõi và cập nhật trạng thái đơn hàng.
                    </p>
                </div>

                <button
                    type="button"
                    className="secondary-button"
                    onClick={loadOrders}
                    disabled={loading}
                >
                    Làm mới
                </button>
            </div>

            {error && (
                <div className="alert alert-error">{error}</div>
            )}

            {success && (
                <div className="alert alert-success">
                    {success}
                </div>
            )}

            <div className="order-statistics">
                <article>
                    <span>Tổng đơn hàng</span>
                    <strong>{statistics.total}</strong>
                </article>

                <article>
                    <span>Chờ xác nhận</span>
                    <strong>{statistics.pending}</strong>
                </article>

                <article>
                    <span>Đang giao</span>
                    <strong>{statistics.shipping}</strong>
                </article>

                <article>
                    <span>Hoàn thành</span>
                    <strong>{statistics.completed}</strong>
                </article>
            </div>

            <div className="order-card">
                <div className="order-toolbar">
                    <input
                        type="search"
                        placeholder="Tìm mã đơn, tên hoặc số điện thoại..."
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
                        <option value="all">
                            Tất cả trạng thái
                        </option>
                        <option value="pending">
                            Chờ xác nhận
                        </option>
                        <option value="confirmed">
                            Đã xác nhận
                        </option>
                        <option value="shipping">
                            Đang giao
                        </option>
                        <option value="completed">
                            Hoàn thành
                        </option>
                        <option value="cancelled">
                            Đã hủy
                        </option>
                    </select>
                </div>

                {loading ? (
                    <div className="table-message">
                        Đang tải danh sách đơn hàng...
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="table-message">
                        Không có đơn hàng phù hợp.
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table className="order-table">
                            <thead>
                                <tr>
                                    <th>Mã đơn</th>
                                    <th>Người nhận</th>
                                    <th>Tổng tiền</th>
                                    <th>Thanh toán</th>
                                    <th>Trạng thái</th>
                                    <th>Ngày tạo</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td>
                                            <strong>{order.code}</strong>
                                        </td>

                                        <td>
                                            <strong>
                                                {order.recipient_name}
                                            </strong>

                                            <small>
                                                {order.recipient_phone}
                                            </small>
                                        </td>

                                        <td>
                                            {formatPrice(order.total_amount)}
                                        </td>

                                        <td>
                                            <span
                                                className={`payment-status payment-${order.payment_status}`}
                                            >
                                                {paymentStatusLabels[
                                                    order.payment_status
                                                ] || order.payment_status}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={`order-status status-${order.status}`}
                                            >
                                                {statusLabels[order.status] ||
                                                    order.status}
                                            </span>
                                        </td>

                                        <td>
                                            {formatDate(order.created_at)}
                                        </td>

                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    type="button"
                                                    className="view-button"
                                                    onClick={() =>
                                                        handleViewDetail(order.id)
                                                    }
                                                >
                                                    Chi tiết
                                                </button>

                                                {getNextStatus(order.status) && (
                                                    <button
                                                        type="button"
                                                        className="edit-button"
                                                        disabled={
                                                            processingId === order.id
                                                        }
                                                        onClick={() =>
                                                            handleUpdateStatus(order)
                                                        }
                                                    >
                                                        {getNextStatusLabel(
                                                            order.status,
                                                        )}
                                                    </button>
                                                )}

                                                {["pending", "confirmed"].includes(
                                                    order.status,
                                                ) && (
                                                        <button
                                                            type="button"
                                                            className="delete-button"
                                                            disabled={
                                                                processingId === order.id
                                                            }
                                                            onClick={() =>
                                                                handleCancel(order)
                                                            }
                                                        >
                                                            Hủy đơn
                                                        </button>
                                                    )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {selectedOrder && (
                <div
                    className="order-modal-overlay"
                    onClick={() => setSelectedOrder(null)}
                >
                    <div
                        className="order-modal"
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >
                        <div className="order-modal-header">
                            <div>
                                <h2>
                                    Chi tiết đơn {selectedOrder.code}
                                </h2>

                                <span
                                    className={`order-status status-${selectedOrder.status}`}
                                >
                                    {statusLabels[selectedOrder.status]}
                                </span>
                            </div>

                            <button
                                type="button"
                                className="close-button"
                                onClick={() =>
                                    setSelectedOrder(null)
                                }
                            >
                                ×
                            </button>
                        </div>

                        <div className="order-detail-grid">
                            <div>
                                <span>Người nhận</span>
                                <strong>
                                    {selectedOrder.recipient_name}
                                </strong>
                            </div>

                            <div>
                                <span>Số điện thoại</span>
                                <strong>
                                    {selectedOrder.recipient_phone}
                                </strong>
                            </div>

                            <div className="full-width">
                                <span>Địa chỉ giao hàng</span>
                                <strong>
                                    {selectedOrder.shipping_address}
                                </strong>
                            </div>

                            <div>
                                <span>Phương thức thanh toán</span>
                                <strong>
                                    {paymentMethodLabels[
                                        selectedOrder.payment_method
                                    ] || selectedOrder.payment_method}
                                </strong>
                            </div>

                            <div>
                                <span>Trạng thái thanh toán</span>
                                <strong>
                                    {paymentStatusLabels[
                                        selectedOrder.payment_status
                                    ] || selectedOrder.payment_status}
                                </strong>
                            </div>

                            <div className="full-width">
                                <span>Ghi chú</span>
                                <strong>
                                    {selectedOrder.note || "Không có"}
                                </strong>
                            </div>
                        </div>

                        <h3>Sản phẩm</h3>

                        <div className="order-items">
                            {selectedOrder.items?.map(
                                (item, index) => (
                                    <div
                                        className="order-item"
                                        key={`${item.product_id}-${index}`}
                                    >
                                        {item.product_image ? (
                                            <img
                                                src={item.product_image}
                                                alt={item.product_name}
                                            />
                                        ) : (
                                            <div className="order-item-image">
                                                Không ảnh
                                            </div>
                                        )}

                                        <div className="order-item-info">
                                            <strong>
                                                {item.product_name}
                                            </strong>

                                            <span>
                                                {item.quantity} ×{" "}
                                                {formatPrice(item.unit_price)}
                                            </span>
                                        </div>

                                        <strong>
                                            {formatPrice(item.subtotal)}
                                        </strong>
                                    </div>
                                ),
                            )}
                        </div>

                        <div className="order-summary">
                            <div>
                                <span>Tạm tính</span>
                                <strong>
                                    {formatPrice(selectedOrder.subtotal)}
                                </strong>
                            </div>

                            <div>
                                <span>Phí vận chuyển</span>
                                <strong>
                                    {formatPrice(
                                        selectedOrder.shipping_fee,
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span>Voucher</span>
                                <strong>
                                    {selectedOrder.voucher_code || "Không có"}
                                </strong>
                            </div>

                            <div>
                                <span>Giảm giá</span>
                                <strong>
                                    -{" "}
                                    {formatPrice(
                                        selectedOrder.discount_amount,
                                    )}
                                </strong>
                            </div>

                            <div className="order-total">
                                <span>Tổng cộng</span>
                                <strong>
                                    {formatPrice(
                                        selectedOrder.total_amount,
                                    )}
                                </strong>
                            </div>
                        </div>

                        <div className="modal-actions">
                            {getNextStatus(
                                selectedOrder.status,
                            ) && (
                                    <button
                                        type="button"
                                        className="primary-button"
                                        onClick={() =>
                                            handleUpdateStatus(selectedOrder)
                                        }
                                    >
                                        {getNextStatusLabel(
                                            selectedOrder.status,
                                        )}
                                    </button>
                                )}

                            {["pending", "confirmed"].includes(
                                selectedOrder.status,
                            ) && (
                                    <button
                                        type="button"
                                        className="delete-button"
                                        onClick={() =>
                                            handleCancel(selectedOrder)
                                        }
                                    >
                                        Hủy đơn
                                    </button>
                                )}
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

export default OrdersPage;
