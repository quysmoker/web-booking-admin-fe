const actionContent = {
    confirm: {
        title: "Xác nhận thanh toán",
        description: (
            "Nhập mã giao dịch nếu có. "
            + "Để trống, hệ thống sẽ tự tạo mã."
        ),
        label: "Mã giao dịch",
        placeholder: "Ví dụ: BANK-2026-001",
        buttonText: "Xác nhận đã thanh toán",
        required: false,
    },
    fail: {
        title: "Đánh dấu thanh toán thất bại",
        description: "Nhập lý do để người dùng biết giao dịch bị từ chối.",
        label: "Lý do thất bại",
        placeholder: "Ví dụ: Sai nội dung chuyển khoản",
        buttonText: "Xác nhận thất bại",
        required: true,
    },
    refund: {
        title: "Hoàn tiền giao dịch",
        description: "Thao tác sẽ chuyển giao dịch và đơn hàng sang đã hoàn tiền.",
        label: "Lý do hoàn tiền",
        placeholder: "Ví dụ: Khách hàng hủy đơn",
        buttonText: "Xác nhận hoàn tiền",
        required: true,
    },
};

function PaymentActionModal({
    action,
    payment,
    value,
    submitting,
    onChange,
    onSubmit,
    onClose,
}) {
    if (!action || !payment) return null;

    const content = actionContent[action];

    return (
        <div
            className="payment-modal-backdrop"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                className="payment-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="payment-modal-title"
            >
                <div className="payment-modal-header">
                    <div>
                        <h2 id="payment-modal-title">{content.title}</h2>
                        <p>{content.description}</p>
                    </div>

                    <button
                        className="payment-modal-close"
                        type="button"
                        aria-label="Đóng"
                        disabled={submitting}
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>

                <div className="payment-modal-summary">
                    <span>Đơn hàng</span>
                    <strong>{payment.order_code}</strong>
                </div>

                <form onSubmit={onSubmit}>
                    <div className="form-group">
                        <label htmlFor="payment-action-value">
                            {content.label}
                        </label>

                        {action === "confirm" ? (
                            <input
                                id="payment-action-value"
                                type="text"
                                value={value}
                                onChange={(event) => onChange(event.target.value)}
                                placeholder={content.placeholder}
                            />
                        ) : (
                            <textarea
                                id="payment-action-value"
                                value={value}
                                onChange={(event) => onChange(event.target.value)}
                                placeholder={content.placeholder}
                                maxLength={1000}
                                rows={4}
                                required={content.required}
                            />
                        )}
                    </div>

                    <div className="payment-modal-actions">
                        <button
                            className="secondary-button"
                            type="button"
                            disabled={submitting}
                            onClick={onClose}
                        >
                            Hủy
                        </button>

                        <button
                            className={
                                action === "confirm"
                                    ? "primary-button"
                                    : "payment-danger-button"
                            }
                            type="submit"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Đang xử lý..."
                                : content.buttonText}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default PaymentActionModal;
