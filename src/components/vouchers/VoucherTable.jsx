const typeLabels = {
    percentage: "Phần trăm",
    fixed: "Số tiền cố định",
};


const statusLabels = {
    available: "Đang áp dụng",
    upcoming: "Sắp diễn ra",
    expired: "Đã hết hạn",
    exhausted: "Hết lượt dùng",
    inactive: "Đã khóa",
};


const formatPrice = (value) => {
    return new Intl.NumberFormat(
        "vi-VN",
        {
            style: "currency",
            currency: "VND",
            maximumFractionDigits: 0,
        },
    ).format(
        Number(value || 0),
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

    return new Intl.DateTimeFormat(
        "vi-VN",
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        },
    ).format(date);
};


function VoucherTable({
    vouchers,
    loading,
    updatingId,
    getVoucherStatus,
    onEdit,
    onStatusChange,
}) {
    if (loading) {
        return (
            <div className="table-message">
                Đang tải danh sách voucher...
            </div>
        );
    }

    if (vouchers.length === 0) {
        return (
            <div className="table-message">
                Không có voucher phù hợp.
            </div>
        );
    }

    return (
        <div className="table-wrapper">
            <table className="voucher-table">
                <thead>
                    <tr>
                        <th>STT</th>
                        <th>Voucher</th>
                        <th>Loại giảm</th>
                        <th>Giá trị</th>
                        <th>Thời gian</th>
                        <th>Lượt dùng</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>

                <tbody>
                    {vouchers.map(
                        (voucher, index) => {
                            const voucherId = (
                                voucher.id
                                || voucher._id
                            );

                            const voucherStatus = (
                                getVoucherStatus(
                                    voucher,
                                )
                            );

                            return (
                                <tr key={voucherId}>
                                    <td>
                                        {index + 1}
                                    </td>

                                    <td>
                                        <div
                                            className={
                                                "voucher-identity"
                                            }
                                        >
                                            <strong>
                                                {voucher.code}
                                            </strong>

                                            <small>
                                                {voucher.name}
                                            </small>
                                        </div>
                                    </td>

                                    <td>
                                        {
                                            typeLabels[
                                            voucher
                                                .discount_type
                                            ]
                                            || voucher
                                                .discount_type
                                        }
                                    </td>

                                    <td>
                                        <strong>
                                            {voucher
                                                .discount_type
                                                === "percentage"
                                                ? `${voucher.discount_value}%`
                                                : formatPrice(
                                                    voucher
                                                        .discount_value,
                                                )}
                                        </strong>

                                        <small
                                            className={
                                                "voucher-minimum"
                                            }
                                        >
                                            Đơn tối thiểu:{" "}
                                            {formatPrice(
                                                voucher
                                                    .min_order_value,
                                            )}
                                        </small>
                                    </td>

                                    <td>
                                        <small
                                            className={
                                                "voucher-dates"
                                            }
                                        >
                                            {formatDate(
                                                voucher
                                                    .start_date,
                                            )}

                                            <span>đến</span>

                                            {formatDate(
                                                voucher
                                                    .end_date,
                                            )}
                                        </small>
                                    </td>

                                    <td>
                                        {
                                            voucher.used_count
                                            || 0
                                        }
                                        {" / "}
                                        {
                                            voucher
                                                .usage_limit
                                            ?? "∞"
                                        }
                                    </td>

                                    <td>
                                        <span
                                            className={
                                                `voucher-status `
                                                + `voucher-status-${voucherStatus}`
                                            }
                                        >
                                            {
                                                statusLabels[
                                                voucherStatus
                                                ]
                                            }
                                        </span>
                                    </td>

                                    <td>
                                        <div
                                            className={
                                                "voucher-actions"
                                            }
                                        >
                                            <button
                                                className={
                                                    "edit-button"
                                                }
                                                type="button"
                                                onClick={() => {
                                                    onEdit(
                                                        voucher,
                                                    );
                                                }}
                                            >
                                                Sửa
                                            </button>

                                            <button
                                                className={
                                                    voucher
                                                        .is_active
                                                        ? "lock-button"
                                                        : "unlock-button"
                                                }
                                                type="button"
                                                disabled={
                                                    updatingId
                                                    === voucherId
                                                }
                                                onClick={() => {
                                                    onStatusChange(
                                                        voucher,
                                                    );
                                                }}
                                            >
                                                {voucher
                                                    .is_active
                                                    ? "Khóa"
                                                    : "Mở khóa"}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        },
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default VoucherTable;
