import { useCallback, useEffect, useMemo, useState } from "react";

import ReportRevenueChart from "../components/reports/ReportRevenueChart";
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

const formatDateInput = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const createInitialPeriod = () => {
    const today = new Date();
    const firstDay = new Date(
        today.getFullYear(),
        today.getMonth(),
        1,
    );

    return {
        startDate: formatDateInput(firstDay),
        endDate: formatDateInput(today),
    };
};

const formatPrice = (value) => {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 0,
    }).format(Number(value || 0));
};

const getErrorMessage = (error, fallback) => {
    return (
        error.response?.data?.message
        || error.response?.data?.detail
        || error.response?.data?.error
        || fallback
    );
};

const escapeCsvCell = (value) => {
    const text = String(value ?? "");
    return `"${text.replaceAll('"', '""')}"`;
};

function ReportsPage() {
    const initialPeriod = useMemo(
        () => createInitialPeriod(),
        [],
    );
    const [startDate, setStartDate] = useState(initialPeriod.startDate);
    const [endDate, setEndDate] = useState(initialPeriod.endDate);
    const [appliedPeriod, setAppliedPeriod] = useState(initialPeriod);
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadReport = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await dashboardService.getReport({
                start_date: appliedPeriod.startDate,
                end_date: appliedPeriod.endDate,
            });

            setReport(response.data);
        } catch (loadError) {
            setError(
                getErrorMessage(
                    loadError,
                    "Không thể tải báo cáo",
                ),
            );
        } finally {
            setLoading(false);
        }
    }, [appliedPeriod]);

    useEffect(() => {
        const timeoutId = window.setTimeout(loadReport, 0);
        return () => window.clearTimeout(timeoutId);
    }, [loadReport]);

    const handleFilterSubmit = (event) => {
        event.preventDefault();

        if (!startDate || !endDate) {
            setError("Vui lòng chọn đầy đủ ngày bắt đầu và ngày kết thúc");
            return;
        }

        if (startDate > endDate) {
            setError("Ngày bắt đầu không được lớn hơn ngày kết thúc");
            return;
        }

        setError("");
        setAppliedPeriod({ startDate, endDate });
    };

    const exportCsv = () => {
        if (!report) return;

        const summary = report.summary || {};
        const rows = [
            ["BÁO CÁO HOẠT ĐỘNG HỆ THỐNG"],
            ["Từ ngày", appliedPeriod.startDate],
            ["Đến ngày", appliedPeriod.endDate],
            [],
            ["TỔNG QUAN"],
            ["Chỉ số", "Giá trị"],
            ["Tổng doanh thu", summary.total_revenue || 0],
            ["Doanh thu đặt sân", summary.booking_revenue || 0],
            ["Doanh thu đơn hàng", summary.order_revenue || 0],
            ["Tổng booking", summary.total_bookings || 0],
            ["Booking hoàn thành", summary.completed_bookings || 0],
            ["Tổng đơn hàng", summary.total_orders || 0],
            ["Đơn hàng hoàn thành", summary.completed_orders || 0],
            [],
            ["DOANH THU THEO NGÀY"],
            ["Ngày", "Đặt sân", "Đơn hàng", "Tổng"],
            ...(report.daily_revenue || []).map((item) => [
                item.date,
                item.booking_revenue,
                item.order_revenue,
                item.total_revenue,
            ]),
            [],
            ["TOP SÂN"],
            ["Tên sân", "Môn thể thao", "Lượt đặt", "Doanh thu"],
            ...(report.top_courts || []).map((item) => [
                item.court_name,
                item.sport_type,
                item.booking_count,
                item.revenue,
            ]),
            [],
            ["TOP SẢN PHẨM"],
            ["Sản phẩm", "Số lượng", "Doanh thu"],
            ...(report.top_products || []).map((item) => [
                item.product_name,
                item.quantity,
                item.revenue,
            ]),
        ];

        const csvContent = rows
            .map((row) => row.map(escapeCsvCell).join(","))
            .join("\r\n");

        const blob = new Blob(
            [`\uFEFF${csvContent}`],
            { type: "text/csv;charset=utf-8" },
        );
        const downloadUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = downloadUrl;
        link.download = (
            `bao-cao-${appliedPeriod.startDate}`
            + `-${appliedPeriod.endDate}.csv`
        );
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(downloadUrl);
    };

    const summary = report?.summary || {};

    return (
        <section className="report-page">
            <div className="page-header">
                <div>
                    <h1>Báo cáo và phân tích</h1>
                    <p>Theo dõi doanh thu và hiệu quả hoạt động theo thời gian.</p>
                </div>

                <button
                    className="primary-button"
                    type="button"
                    disabled={!report || loading}
                    onClick={exportCsv}
                >
                    Xuất CSV
                </button>
            </div>

            <form className="report-filter" onSubmit={handleFilterSubmit}>
                <div className="form-group">
                    <label htmlFor="report-start-date">Từ ngày</label>
                    <input
                        id="report-start-date"
                        type="date"
                        value={startDate}
                        max={endDate}
                        onChange={(event) => setStartDate(event.target.value)}
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="report-end-date">Đến ngày</label>
                    <input
                        id="report-end-date"
                        type="date"
                        value={endDate}
                        min={startDate}
                        onChange={(event) => setEndDate(event.target.value)}
                    />
                </div>

                <button
                    className="primary-button"
                    type="submit"
                    disabled={loading}
                >
                    {loading ? "Đang tải..." : "Xem báo cáo"}
                </button>
            </form>

            {error && <div className="alert alert-error">{error}</div>}

            <div className="report-summary-grid">
                <article><span>Tổng doanh thu</span><strong>{formatPrice(summary.total_revenue)}</strong></article>
                <article><span>Doanh thu đặt sân</span><strong>{formatPrice(summary.booking_revenue)}</strong></article>
                <article><span>Doanh thu đơn hàng</span><strong>{formatPrice(summary.order_revenue)}</strong></article>
                <article><span>Hoạt động hoàn thành</span><strong>{(summary.completed_bookings || 0) + (summary.completed_orders || 0)}</strong></article>
            </div>

            <article className="report-panel">
                <div className="report-panel-header">
                    <div>
                        <h2>Doanh thu theo ngày</h2>
                        <p>
                            {appliedPeriod.startDate}
                            {" đến "}
                            {appliedPeriod.endDate}
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div className="report-empty">Đang tải báo cáo...</div>
                ) : (
                    <ReportRevenueChart data={report?.daily_revenue || []} />
                )}
            </article>

            <div className="report-status-grid">
                <article className="report-panel">
                    <div className="report-panel-header">
                        <h2>Trạng thái booking</h2>
                    </div>
                    <div className="report-status-list">
                        {Object.entries(report?.booking_statuses || {}).map(
                            ([status, count]) => (
                                <div key={status}>
                                    <span>{bookingStatusLabels[status] || status}</span>
                                    <strong>{count}</strong>
                                </div>
                            ),
                        )}
                    </div>
                </article>

                <article className="report-panel">
                    <div className="report-panel-header">
                        <h2>Trạng thái đơn hàng</h2>
                    </div>
                    <div className="report-status-list">
                        {Object.entries(report?.order_statuses || {}).map(
                            ([status, count]) => (
                                <div key={status}>
                                    <span>{orderStatusLabels[status] || status}</span>
                                    <strong>{count}</strong>
                                </div>
                            ),
                        )}
                    </div>
                </article>
            </div>

            <div className="report-ranking-grid">
                <article className="report-panel">
                    <div className="report-panel-header">
                        <h2>Top sân theo doanh thu</h2>
                    </div>
                    <div className="table-wrapper">
                        <table className="report-table">
                            <thead><tr><th>Sân</th><th>Lượt đặt</th><th>Doanh thu</th></tr></thead>
                            <tbody>
                                {(report?.top_courts || []).map((item) => (
                                    <tr key={item.court_id}>
                                        <td><strong>{item.court_name}</strong><small>{item.sport_type}</small></td>
                                        <td>{item.booking_count}</td>
                                        <td>{formatPrice(item.revenue)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {!report?.top_courts?.length && (
                            <div className="report-empty">Chưa có dữ liệu sân.</div>
                        )}
                    </div>
                </article>

                <article className="report-panel">
                    <div className="report-panel-header">
                        <h2>Top sản phẩm bán chạy</h2>
                    </div>
                    <div className="table-wrapper">
                        <table className="report-table">
                            <thead><tr><th>Sản phẩm</th><th>Số lượng</th><th>Doanh thu</th></tr></thead>
                            <tbody>
                                {(report?.top_products || []).map((item) => (
                                    <tr key={item.product_id}>
                                        <td><strong>{item.product_name}</strong></td>
                                        <td>{item.quantity}</td>
                                        <td>{formatPrice(item.revenue)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {!report?.top_products?.length && (
                            <div className="report-empty">Chưa có dữ liệu sản phẩm.</div>
                        )}
                    </div>
                </article>
            </div>
        </section>
    );
}

export default ReportsPage;
