function VoucherForm({
    formData,
    editingId,
    submitting,
    onChange,
    onSubmit,
    onCancel,
}) {
    return (
        <div className="voucher-form-card">
            <div className="form-card-header">
                <h2>
                    {editingId
                        ? "Cập nhật voucher"
                        : "Thêm voucher"}
                </h2>

                <button
                    className="close-button"
                    type="button"
                    onClick={onCancel}
                    aria-label="Đóng biểu mẫu"
                >
                    ×
                </button>
            </div>

            <form
                className="voucher-form"
                onSubmit={onSubmit}
            >
                <div className="form-group">
                    <label htmlFor="code">
                        Mã voucher
                    </label>

                    <input
                        id="code"
                        name="code"
                        type="text"
                        value={formData.code}
                        onChange={onChange}
                        placeholder="SUMMER20"
                        disabled={Boolean(editingId)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="name">
                        Tên voucher
                    </label>

                    <input
                        id="name"
                        name="name"
                        type="text"
                        value={formData.name}
                        onChange={onChange}
                        placeholder="Ưu đãi mùa hè"
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="discount_type">
                        Loại giảm giá
                    </label>

                    <select
                        id="discount_type"
                        name="discount_type"
                        value={formData.discount_type}
                        onChange={onChange}
                        required
                    >
                        <option value="percentage">
                            Theo phần trăm
                        </option>

                        <option value="fixed">
                            Số tiền cố định
                        </option>
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="discount_value">
                        {formData.discount_type
                            === "percentage"
                            ? "Phần trăm giảm"
                            : "Số tiền giảm"}
                    </label>

                    <input
                        id="discount_value"
                        name="discount_value"
                        type="number"
                        min="0"
                        max={
                            formData.discount_type
                                === "percentage"
                                ? "100"
                                : undefined
                        }
                        step={
                            formData.discount_type
                                === "percentage"
                                ? "1"
                                : "1000"
                        }
                        value={
                            formData.discount_value
                        }
                        onChange={onChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="min_order_value">
                        Giá trị đơn tối thiểu
                    </label>

                    <input
                        id="min_order_value"
                        name="min_order_value"
                        type="number"
                        min="0"
                        step="1000"
                        value={
                            formData.min_order_value
                        }
                        onChange={onChange}
                        required
                    />
                </div>

                {formData.discount_type
                    === "percentage" && (
                        <div className="form-group">
                            <label htmlFor="max_discount">
                                Giảm tối đa
                            </label>

                            <input
                                id="max_discount"
                                name="max_discount"
                                type="number"
                                min="0"
                                step="1000"
                                value={
                                    formData.max_discount
                                }
                                onChange={onChange}
                                placeholder="Không giới hạn"
                            />
                        </div>
                    )}

                <div className="form-group">
                    <label htmlFor="usage_limit">
                        Giới hạn lượt dùng
                    </label>

                    <input
                        id="usage_limit"
                        name="usage_limit"
                        type="number"
                        min="1"
                        value={formData.usage_limit}
                        onChange={onChange}
                        placeholder="Không giới hạn"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="start_date">
                        Ngày bắt đầu
                    </label>

                    <input
                        id="start_date"
                        name="start_date"
                        type="datetime-local"
                        value={formData.start_date}
                        onChange={onChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="end_date">
                        Ngày kết thúc
                    </label>

                    <input
                        id="end_date"
                        name="end_date"
                        type="datetime-local"
                        value={formData.end_date}
                        onChange={onChange}
                        required
                    />
                </div>

                <div
                    className={
                        "form-group "
                        + "form-group-full"
                    }
                >
                    <label htmlFor="description">
                        Mô tả
                    </label>

                    <textarea
                        id="description"
                        name="description"
                        rows="3"
                        value={formData.description}
                        onChange={onChange}
                        placeholder={
                            "Mô tả chương trình "
                            + "khuyến mãi"
                        }
                    />
                </div>

                <div
                    className={
                        "form-actions "
                        + "form-group-full"
                    }
                >
                    <button
                        className="secondary-button"
                        type="button"
                        onClick={onCancel}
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
                                : "Thêm voucher"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default VoucherForm;
