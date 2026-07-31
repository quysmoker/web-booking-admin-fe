const formatCompactPrice = (value) => {
    return new Intl.NumberFormat("vi-VN", {
        notation: "compact",
        maximumFractionDigits: 1,
    }).format(Number(value || 0));
};

const formatPrice = (value) => {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 0,
    }).format(Number(value || 0));
};

function ReportRevenueChart({ data }) {
    if (!data.length) {
        return (
            <div className="report-empty">
                Chưa có doanh thu trong khoảng thời gian này.
            </div>
        );
    }

    const maxRevenue = Math.max(
        ...data.map((item) => Number(item.total_revenue || 0)),
        1,
    );

    return (
        <div className="report-revenue-chart">
            {data.map((item) => {
                const totalRevenue = Number(item.total_revenue || 0);
                const height = (totalRevenue / maxRevenue) * 100;

                return (
                    <div className="report-chart-column" key={item.date}>
                        <span
                            className="report-chart-value"
                            title={formatPrice(totalRevenue)}
                        >
                            {formatCompactPrice(totalRevenue)}
                        </span>

                        <div className="report-chart-bar-area">
                            <div
                                className="report-chart-bar"
                                style={{
                                    height: `${Math.max(height, 7)}%`,
                                }}
                                title={
                                    `Đặt sân: ${formatPrice(
                                        item.booking_revenue,
                                    )}\nĐơn hàng: ${formatPrice(
                                        item.order_revenue,
                                    )}`
                                }
                            />
                        </div>

                        <small>{item.date.slice(5)}</small>
                    </div>
                );
            })}
        </div>
    );
}

export default ReportRevenueChart;
