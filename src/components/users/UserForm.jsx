function UserForm({
    formData,
    editingId,
    submitting,
    onChange,
    onSubmit,
    onCancel,
}) {
    return (
        <div className="user-form-card">
            <div className="form-card-header">
                <h2>
                    {editingId
                        ? "Cập nhật người dùng"
                        : "Thêm người dùng"}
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
                className="user-form"
                onSubmit={onSubmit}
            >
                <div className="form-group">
                    <label htmlFor="full_name">
                        Họ và tên
                    </label>

                    <input
                        id="full_name"
                        name="full_name"
                        type="text"
                        value={formData.full_name}
                        onChange={onChange}
                        placeholder="Nguyễn Văn A"
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="email">
                        Email
                    </label>

                    <input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={onChange}
                        placeholder="user@example.com"
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="phone">
                        Số điện thoại
                    </label>

                    <input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={onChange}
                        placeholder="0900000000"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="role">
                        Vai trò
                    </label>

                    <select
                        id="role"
                        name="role"
                        value={formData.role}
                        onChange={onChange}
                        required
                    >
                        <option value="user">
                            Khách hàng
                        </option>

                        <option value="staff">
                            Nhân viên
                        </option>

                        <option value="admin">
                            Quản trị viên
                        </option>
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="password">
                        {editingId
                            ? "Mật khẩu mới"
                            : "Mật khẩu"}
                    </label>

                    <input
                        id="password"
                        name="password"
                        type="password"
                        value={formData.password}
                        onChange={onChange}
                        minLength="8"
                        placeholder={
                            editingId
                                ? "Để trống nếu không đổi"
                                : "Tối thiểu 8 ký tự"
                        }
                        required={!editingId}
                        autoComplete="new-password"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="avatar">
                        URL ảnh đại diện
                    </label>

                    <input
                        id="avatar"
                        name="avatar"
                        type="url"
                        value={formData.avatar}
                        onChange={onChange}
                        placeholder="https://..."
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
                                : "Thêm người dùng"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default UserForm;
