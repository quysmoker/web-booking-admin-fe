const methodLabels = {
    cod: "COD",
    bank_transfer: "Chuyển khoản",
    vnpay: "VNPay",
    momo: "MoMo",
};

const statusLabels = {
    pending: "Đang chờ",
    paid: "Đã thanh toán",
    failed: "Thất bại",
    refunded: "Đã hoàn tiền",
};

const formatPrice = (value) => {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 0,
    }).format(Number(value || 0));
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

function PaymentTable({
    payments,
    loading,
    processingId,
    onAction,
}) {
    if (loading) {
        return <div className="table-message">Đang tải giao dịch...</div>;
    }

    if (payments.length === 0) {
        return <div className="table-message">Không có giao dịch phù hợp.</div>;
    }

    return (
        <div className="table-wrapper">
            <table className="payment-table">
                <thead>
                    <tr>
                        <th>STT</th>
                        <th>Đơn hàng</th>
                        <th>Khách hàng</th>
                        <th>Số tiền</th>
                        <th>Phương thức</th>
                        <th>Mã giao dịch</th>
                        <th>Trạng thái</th>
                        <th>Thời gian</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>

                <tbody>
                    {payments.map((payment, index) => {
                        const paymentId = payment.id || payment._id;
                        const user = payment.user || {};
                        const isProcessing = processingId === paymentId;

                        return (
                            <tr key={paymentId}>
                                <td>{index + 1}</td>

                                <td>
                                    <strong className="payment-order-code">
                                        {payment.order_code || "—"}
                                    </strong>
                                </td>

                                <td>
                                    <div className="payment-user">
                                        <strong>{user.full_name || "Không xác định"}</strong>
                                        <small>{user.email || "—"}</small>
                                    </div>
                                </td>

                                <td>
                                    <strong>{formatPrice(payment.amount)}</strong>
                                </td>

                                <td>
                                    {methodLabels[payment.method] || payment.method}
                                </td>

                                <td>
                                    <span className="payment-transaction-code">
                                        {payment.transaction_code || "Chưa có"}
                                    </span>
                                </td>

                                <td>
                                    <span
                                        className={
                                            `payment-status `
                                            + `payment-status-${payment.status}`
                                        }
                                        title={
                                            payment.failure_reason
                                            || payment.refund_reason
                                            || ""
                                        }
                                    >
                                        {statusLabels[payment.status] || payment.status}
                                    </span>
                                </td>

                                <td>{formatDate(payment.created_at)}</td>

                                <td>
                                    <div className="payment-actions">
                                        {payment.status === "pending" && (
                                            <>
                                                <button
                                                    className="payment-confirm-button"
                                                    type="button"
                                                    disabled={isProcessing}
                                                    onClick={() => onAction("confirm", payment)}
                                                >
                                                    Xác nhận
                                                </button>
                                                <button
                                                    className="payment-fail-button"
                                                    type="button"
                                                    disabled={isProcessing}
                                                    onClick={() => onAction("fail", payment)}
                                                >
                                                    Thất bại
                                                </button>
                                            </>
                                        )}

                                        {payment.status === "paid" && (
                                            <button
                                                className="payment-refund-button"
                                                type="button"
                                                disabled={isProcessing}
                                                onClick={() => onAction("refund", payment)}
                                            >
                                                Hoàn tiền
                                            </button>
                                        )}

                                        {["failed", "refunded"].includes(
                                            payment.status,
                                        ) && <span className="payment-no-action">—</span>}
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

export default PaymentTable;
