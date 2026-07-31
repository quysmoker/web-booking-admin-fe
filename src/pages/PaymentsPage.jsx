import { useCallback, useEffect, useMemo, useState } from "react";

import PaymentActionModal from "../components/payments/PaymentActionModal";
import PaymentTable from "../components/payments/PaymentTable";
import paymentService from "../services/paymentService";

const getPaymentId = (payment) => payment.id || payment._id;

const getErrorMessage = (error, fallback) => {
    return (
        error.response?.data?.message
        || error.response?.data?.detail
        || error.response?.data?.error
        || fallback
    );
};

const formatPrice = (value) => {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 0,
    }).format(Number(value || 0));
};

function PaymentsPage() {
    const [payments, setPayments] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [methodFilter, setMethodFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [selectedAction, setSelectedAction] = useState(null);
    const [actionValue, setActionValue] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadPayments = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await paymentService.getAll();
            const paymentList =
                data.results
                || data.payments
                || data.data
                || (Array.isArray(data) ? data : []);

            setPayments(paymentList);
        } catch (loadError) {
            setError(
                getErrorMessage(
                    loadError,
                    "Không thể tải danh sách giao dịch",
                ),
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timeoutId = window.setTimeout(loadPayments, 0);
        return () => window.clearTimeout(timeoutId);
    }, [loadPayments]);

    const filteredPayments = useMemo(() => {
        const keyword = searchText.trim().toLowerCase();

        return payments.filter((payment) => {
            const matchesStatus =
                statusFilter === "all"
                || payment.status === statusFilter;

            const matchesMethod =
                methodFilter === "all"
                || payment.method === methodFilter;

            const searchableText = [
                payment.order_code,
                payment.transaction_code,
                payment.user?.full_name,
                payment.user?.email,
                payment.failure_reason,
                payment.refund_reason,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                !keyword || searchableText.includes(keyword);

            return matchesStatus && matchesMethod && matchesSearch;
        });
    }, [payments, searchText, statusFilter, methodFilter]);

    const statistics = useMemo(
        () => ({
            total: payments.length,
            pending: payments.filter(
                (payment) => payment.status === "pending",
            ).length,
            revenue: payments
                .filter((payment) => payment.status === "paid")
                .reduce(
                    (sum, payment) => sum + Number(payment.amount || 0),
                    0,
                ),
            refunded: payments
                .filter((payment) => payment.status === "refunded")
                .reduce(
                    (sum, payment) => sum + Number(payment.amount || 0),
                    0,
                ),
        }),
        [payments],
    );

    const openAction = (action, payment) => {
        setSelectedAction(action);
        setSelectedPayment(payment);
        setActionValue("");
        setError("");
        setSuccess("");
    };

    const closeAction = () => {
        if (processingId) return;
        setSelectedAction(null);
        setSelectedPayment(null);
        setActionValue("");
    };

    const handleActionSubmit = async (event) => {
        event.preventDefault();

        if (!selectedPayment || !selectedAction) return;

        const paymentId = getPaymentId(selectedPayment);
        const trimmedValue = actionValue.trim();

        if (
            ["fail", "refund"].includes(selectedAction)
            && !trimmedValue
        ) {
            setError("Vui lòng nhập lý do xử lý");
            return;
        }

        setProcessingId(paymentId);
        setError("");
        setSuccess("");

        try {
            if (selectedAction === "confirm") {
                await paymentService.confirm(paymentId, trimmedValue);
                setSuccess("Xác nhận thanh toán thành công");
            } else if (selectedAction === "fail") {
                await paymentService.fail(paymentId, trimmedValue);
                setSuccess("Đã đánh dấu giao dịch thất bại");
            } else {
                await paymentService.refund(paymentId, trimmedValue);
                setSuccess("Hoàn tiền giao dịch thành công");
            }

            setSelectedAction(null);
            setSelectedPayment(null);
            setActionValue("");
            await loadPayments();
        } catch (actionError) {
            setError(
                getErrorMessage(
                    actionError,
                    "Không thể xử lý giao dịch",
                ),
            );
        } finally {
            setProcessingId(null);
        }
    };

    const clearFilters = () => {
        setSearchText("");
        setStatusFilter("all");
        setMethodFilter("all");
    };

    return (
        <section className="payment-page">
            <div className="page-header">
                <div>
                    <h1>Quản lý thanh toán</h1>
                    <p>Theo dõi và xử lý các giao dịch của đơn hàng.</p>
                </div>

                <button
                    className="secondary-button"
                    type="button"
                    disabled={loading}
                    onClick={loadPayments}
                >
                    Làm mới
                </button>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <div className="payment-statistics">
                <article><span>Tổng giao dịch</span><strong>{statistics.total}</strong></article>
                <article><span>Đang chờ</span><strong>{statistics.pending}</strong></article>
                <article><span>Đã thanh toán</span><strong>{formatPrice(statistics.revenue)}</strong></article>
                <article><span>Đã hoàn tiền</span><strong>{formatPrice(statistics.refunded)}</strong></article>
            </div>

            <div className="payment-table-card">
                <div className="payment-toolbar">
                    <input
                        type="search"
                        value={searchText}
                        onChange={(event) => setSearchText(event.target.value)}
                        placeholder="Tìm mã đơn, giao dịch hoặc khách hàng..."
                    />

                    <select
                        value={statusFilter}
                        onChange={(event) => setStatusFilter(event.target.value)}
                    >
                        <option value="all">Tất cả trạng thái</option>
                        <option value="pending">Đang chờ</option>
                        <option value="paid">Đã thanh toán</option>
                        <option value="failed">Thất bại</option>
                        <option value="refunded">Đã hoàn tiền</option>
                    </select>

                    <select
                        value={methodFilter}
                        onChange={(event) => setMethodFilter(event.target.value)}
                    >
                        <option value="all">Tất cả phương thức</option>
                        <option value="cod">COD</option>
                        <option value="bank_transfer">Chuyển khoản</option>
                        <option value="vnpay">VNPay</option>
                        <option value="momo">MoMo</option>
                    </select>

                    <button
                        className="secondary-button"
                        type="button"
                        onClick={clearFilters}
                    >
                        Xóa lọc
                    </button>
                </div>

                <PaymentTable
                    payments={filteredPayments}
                    loading={loading}
                    processingId={processingId}
                    onAction={openAction}
                />
            </div>

            <PaymentActionModal
                action={selectedAction}
                payment={selectedPayment}
                value={actionValue}
                submitting={Boolean(processingId)}
                onChange={setActionValue}
                onSubmit={handleActionSubmit}
                onClose={closeAction}
            />
        </section>
    );
}

export default PaymentsPage;
