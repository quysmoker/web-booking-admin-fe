const notificationTypeOptions = [
    ["system", "Hệ thống"],
    ["booking", "Đặt sân"],
    ["order", "Đơn hàng"],
    ["payment", "Thanh toán"],
    ["voucher", "Voucher"],
    ["review", "Đánh giá"],
];

function NotificationForm({
    formData,
    users,
    submitting,
    onChange,
    onSubmit,
    onCancel,
}) {
    return (
        <div className="notification-form-card">
            <div className="section-heading">
                <div>
                    <h2>Gửi thông báo</h2>
                    <p>
                        Gửi cho một người hoặc nhiều người theo vai trò.
                    </p>
                </div>
            </div>

            <form className="notification-form" onSubmit={onSubmit}>
                <div className="form-group">
                    <label htmlFor="send_mode">Hình thức gửi</label>
                    <select
                        id="send_mode"
                        name="send_mode"
                        value={formData.send_mode}
                        onChange={onChange}
                    >
                        <option value="single">Gửi cho một người</option>
                        <option value="broadcast">Gửi hàng loạt</option>
                    </select>
                </div>

                {formData.send_mode === "single" ? (
                    <div className="form-group">
                        <label htmlFor="recipient_id">Người nhận</label>
                        <select
                            id="recipient_id"
                            name="recipient_id"
                            value={formData.recipient_id}
                            onChange={onChange}
                            required
                        >
                            <option value="">Chọn người nhận</option>
                            {users.map((user) => (
                                <option
                                    key={user.id || user._id}
                                    value={user.id || user._id}
                                >
                                    {user.full_name} - {user.email}
                                </option>
                            ))}
                        </select>
                    </div>
                ) : (
                    <div className="form-group">
                        <label htmlFor="recipient_role">Nhóm người nhận</label>
                        <select
                            id="recipient_role"
                            name="recipient_role"
                            value={formData.recipient_role}
                            onChange={onChange}
                        >
                            <option value="all">Tất cả tài khoản</option>
                            <option value="user">Khách hàng</option>
                            <option value="staff">Nhân viên</option>
                            <option value="admin">Quản trị viên</option>
                        </select>
                    </div>
                )}

                <div className="form-group">
                    <label htmlFor="notification_type">Loại thông báo</label>
                    <select
                        id="notification_type"
                        name="notification_type"
                        value={formData.notification_type}
                        onChange={onChange}
                    >
                        {notificationTypeOptions.map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="title">Tiêu đề</label>
                    <input
                        id="title"
                        name="title"
                        type="text"
                        value={formData.title}
                        onChange={onChange}
                        maxLength={255}
                        placeholder="Nhập tiêu đề thông báo"
                        required
                    />
                </div>

                <div className="form-group form-group-full">
                    <label htmlFor="message">Nội dung</label>
                    <textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={onChange}
                        maxLength={2000}
                        rows={5}
                        placeholder="Nhập nội dung thông báo"
                        required
                    />
                    <small>{formData.message.length}/2000 ký tự</small>
                </div>

                <div className="form-group">
                    <label htmlFor="related_type">
                        Loại dữ liệu liên quan
                    </label>
                    <input
                        id="related_type"
                        name="related_type"
                        type="text"
                        value={formData.related_type}
                        onChange={onChange}
                        placeholder="Ví dụ: booking, order"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="related_id">ID dữ liệu liên quan</label>
                    <input
                        id="related_id"
                        name="related_id"
                        type="text"
                        value={formData.related_id}
                        onChange={onChange}
                        placeholder="Không bắt buộc"
                    />
                </div>

                <div className="form-actions form-group-full">
                    <button
                        className="secondary-button"
                        type="button"
                        disabled={submitting}
                        onClick={onCancel}
                    >
                        Hủy
                    </button>
                    <button
                        className="primary-button"
                        type="submit"
                        disabled={submitting}
                    >
                        {submitting ? "Đang gửi..." : "Gửi thông báo"}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default NotificationForm;
