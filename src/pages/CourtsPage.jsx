import { useCallback, useEffect, useState } from "react";

import courtService from "../services/courtService";

const initialForm = {
    name: "",
    location: "",
    sport_type: "pickleball",
    price_per_hour: "",
    status: "available",
    description: "",
};

function CourtsPage() {
    const [courts, setCourts] = useState([]);
    const [formData, setFormData] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [showForm, setShowForm] = useState(false);

    const loadCourts = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await courtService.getAll();

            const courtList =
                data.results ||
                data.courts ||
                data.data ||
                (Array.isArray(data) ? data : []);

            setCourts(courtList);
        } catch (err) {
            console.error("Lỗi lấy danh sách sân:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                err.response?.data?.error ||
                "Không thể tải danh sách sân",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timeoutId = window.setTimeout(
            loadCourts,
            0,
        );

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [loadCourts]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const resetForm = () => {
        setFormData(initialForm);
        setEditingId(null);
        setShowForm(false);
    };

    const handleOpenCreateForm = () => {
        setError("");
        setSuccess("");
        setEditingId(null);
        setFormData(initialForm);
        setShowForm(true);
    };

    const handleEdit = (court) => {
        const courtId = court.id || court._id;

        setEditingId(courtId);

        setFormData({
            name: court.name || "",
            location:
                court.location ||
                court.address ||
                "",
            sport_type:
                court.sport_type ||
                "pickleball",
            price_per_hour:
                court.price_per_hour ??
                court.hourly_price ??
                "",
            status: court.status || "available",
            description: court.description || "",
        });

        setError("");
        setSuccess("");
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setSubmitting(true);
        setError("");
        setSuccess("");

        const payload = {
            ...formData,
            price_per_hour: Number(formData.price_per_hour),
        };

        try {
            if (editingId) {
                await courtService.update(editingId, payload);
                setSuccess("Cập nhật sân thành công");
            } else {
                await courtService.create(payload);
                setSuccess("Thêm sân thành công");
            }

            resetForm();
            await loadCourts();
        } catch (err) {
            console.error("Lỗi lưu sân:", err);

            const responseData = err.response?.data;

            setError(
                responseData?.message ||
                responseData?.detail ||
                responseData?.error ||
                JSON.stringify(responseData) ||
                "Không thể lưu thông tin sân",
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (court) => {
        const courtId = court.id || court._id;

        if (!courtId) {
            setError("Không tìm thấy ID của sân");
            return;
        }

        const confirmed = window.confirm(
            `Bạn có chắc muốn xóa sân "${court.name}" không?`,
        );

        if (!confirmed) {
            return;
        }

        setError("");
        setSuccess("");

        try {
            await courtService.remove(courtId);
            setSuccess("Xóa sân thành công");
            await loadCourts();
        } catch (err) {
            console.error("Lỗi xóa sân:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                err.response?.data?.error ||
                "Không thể xóa sân",
            );
        }
    };

    const formatPrice = (price) => {
        const numericPrice = Number(price || 0);

        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
        }).format(numericPrice);
    };

    const getStatusText = (status) => {
        const labels = {
            available: "Đang hoạt động",
            unavailable: "Tạm ngưng",
            maintenance: "Bảo trì",
            active: "Đang hoạt động",
            inactive: "Tạm ngưng",
        };

        return labels[status] || status || "Chưa xác định";
    };

    return (
        <section className="court-page">
            <div className="page-header">
                <div>
                    <h1>Quản lý sân</h1>
                    <p>Thêm, sửa, xóa và theo dõi sân thể thao.</p>
                </div>

                <button
                    className="primary-button"
                    type="button"
                    onClick={handleOpenCreateForm}
                >
                    + Thêm sân
                </button>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            {success && (
                <div className="alert alert-success">{success}</div>
            )}

            {showForm && (
                <div className="court-form-card">
                    <div className="form-card-header">
                        <h2>
                            {editingId ? "Cập nhật sân" : "Thêm sân mới"}
                        </h2>

                        <button
                            className="close-button"
                            type="button"
                            onClick={resetForm}
                        >
                            ×
                        </button>
                    </div>

                    <form className="court-form" onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="name">Tên sân</label>

                            <input
                                id="name"
                                name="name"
                                type="text"
                                placeholder="Ví dụ: Sân Pickleball 01"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="sport_type">Loại thể thao</label>

                            <select
                                id="sport_type"
                                name="sport_type"
                                value={formData.sport_type}
                                onChange={handleChange}
                                required
                            >
                                <option value="pickleball">Pickleball</option>
                                <option value="badminton">Cầu lông</option>
                                <option value="tennis">Tennis</option>
                                <option value="football">Bóng đá</option>
                            </select>
                        </div>

                        <div className="form-group form-group-full">
                            <label htmlFor="location">
                                Địa chỉ
                            </label>

                            <input
                                id="location"
                                name="location"
                                type="text"
                                placeholder="Nhập địa chỉ sân"
                                value={formData.location}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="price_per_hour">
                                Giá mỗi giờ
                            </label>

                            <input
                                id="price_per_hour"
                                name="price_per_hour"
                                type="number"
                                min="0"
                                step="1000"
                                placeholder="100000"
                                value={formData.price_per_hour}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="status">Trạng thái</label>

                            <select
                                id="status"
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                required
                            >
                                <option value="available">
                                    Đang hoạt động
                                </option>

                                <option value="maintenance">
                                    Đang bảo trì
                                </option>

                                <option value="unavailable">
                                    Tạm ngưng
                                </option>
                            </select>
                        </div>

                        <div className="form-group form-group-full">
                            <label htmlFor="description">Mô tả</label>

                            <textarea
                                id="description"
                                name="description"
                                rows="4"
                                placeholder="Nhập mô tả sân"
                                value={formData.description}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-actions form-group-full">
                            <button
                                className="secondary-button"
                                type="button"
                                onClick={resetForm}
                            >
                                Hủy
                            </button>

                            <button
                                className="primary-button"
                                type="submit"
                                disabled={submitting}
                            >
                                {submitting
                                    ? "Đang lưu..."
                                    : editingId
                                        ? "Lưu thay đổi"
                                        : "Thêm sân"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="court-table-card">
                <div className="table-header">
                    <div>
                        <h2>Danh sách sân</h2>
                        <p>Tổng cộng: {courts.length} sân</p>
                    </div>

                    <button
                        className="secondary-button"
                        type="button"
                        onClick={loadCourts}
                        disabled={loading}
                    >
                        Làm mới
                    </button>
                </div>

                {loading ? (
                    <div className="table-message">
                        Đang tải danh sách sân...
                    </div>
                ) : courts.length === 0 ? (
                    <div className="table-message">
                        Chưa có sân nào trong hệ thống.
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table className="court-table">
                            <thead>
                                <tr>
                                    <th>STT</th>
                                    <th>Tên sân</th>
                                    <th>Loại sân</th>
                                    <th>Địa chỉ</th>
                                    <th>Giá/giờ</th>
                                    <th>Trạng thái</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>
                                {courts.map((court, index) => {
                                    const courtId =
                                        court.id || court._id || index;

                                    return (
                                        <tr key={courtId}>
                                            <td>{index + 1}</td>

                                            <td>
                                                <strong>{court.name}</strong>
                                            </td>

                                            <td>
                                                {court.sport_type ||
                                                    court.type ||
                                                    "—"}
                                            </td>

                                            <td>
                                                {court.location ||
                                                    court.address ||
                                                    "—"}
                                            </td>

                                            <td>
                                                {formatPrice(
                                                    court.price_per_hour ??
                                                    court.hourly_price,
                                                )}
                                            </td>

                                            <td>
                                                <span
                                                    className={`court-status court-status-${court.status}`}
                                                >
                                                    {getStatusText(court.status)}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="table-actions">
                                                    <button
                                                        className="edit-button"
                                                        type="button"
                                                        onClick={() => handleEdit(court)}
                                                    >
                                                        Sửa
                                                    </button>

                                                    <button
                                                        className="delete-button"
                                                        type="button"
                                                        onClick={() => handleDelete(court)}
                                                    >
                                                        Xóa
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}

export default CourtsPage;
