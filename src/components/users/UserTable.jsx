const roleLabels = {
    admin: "Quản trị viên",
    staff: "Nhân viên",
    user: "Khách hàng",
};


const getUserId = (user) => {
    return user.id || user._id;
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
        },
    ).format(date);
};


function UserTable({
    users,
    loading,
    canManageUsers,
    currentUserId,
    updatingId,
    onEdit,
    onStatusChange,
}) {
    if (loading) {
        return (
            <div className="table-message">
                Đang tải danh sách người dùng...
            </div>
        );
    }

    if (users.length === 0) {
        return (
            <div className="table-message">
                Không có người dùng phù hợp.
            </div>
        );
    }

    return (
        <div className="table-wrapper">
            <table className="user-table">
                <thead>
                    <tr>
                        <th>STT</th>
                        <th>Người dùng</th>
                        <th>Số điện thoại</th>
                        <th>Vai trò</th>
                        <th>Ngày tạo</th>
                        <th>Trạng thái</th>

                        {canManageUsers && (
                            <th>Thao tác</th>
                        )}
                    </tr>
                </thead>

                <tbody>
                    {users.map((user, index) => {
                        const userId = getUserId(user);

                        const isCurrentUser = (
                            userId === currentUserId
                        );

                        return (
                            <tr key={userId}>
                                <td>{index + 1}</td>

                                <td>
                                    <div className="user-identity">
                                        <strong>
                                            {user.full_name}
                                        </strong>

                                        <small>
                                            {user.email}
                                        </small>
                                    </div>
                                </td>

                                <td>
                                    {user.phone || "—"}
                                </td>

                                <td>
                                    <span
                                        className={
                                            `user-role `
                                            + `user-role-${user.role}`
                                        }
                                    >
                                        {
                                            roleLabels[user.role]
                                            || user.role
                                        }
                                    </span>
                                </td>

                                <td>
                                    {formatDate(
                                        user.created_at,
                                    )}
                                </td>

                                <td>
                                    <span
                                        className={
                                            user.is_active
                                                ? "user-status user-status-active"
                                                : "user-status user-status-inactive"
                                        }
                                    >
                                        {user.is_active
                                            ? "Đang hoạt động"
                                            : "Đã khóa"}
                                    </span>
                                </td>

                                {canManageUsers && (
                                    <td>
                                        <div className="user-actions">
                                            <button
                                                className="edit-button"
                                                type="button"
                                                onClick={() => {
                                                    onEdit(user);
                                                }}
                                            >
                                                Sửa
                                            </button>

                                            <button
                                                className={
                                                    user.is_active
                                                        ? "lock-button"
                                                        : "unlock-button"
                                                }
                                                type="button"
                                                disabled={
                                                    updatingId
                                                    === userId
                                                    || isCurrentUser
                                                }
                                                title={
                                                    isCurrentUser
                                                        ? "Không thể tự khóa tài khoản"
                                                        : ""
                                                }
                                                onClick={() => {
                                                    onStatusChange(
                                                        user,
                                                    );
                                                }}
                                            >
                                                {user.is_active
                                                    ? "Khóa"
                                                    : "Mở khóa"}
                                            </button>
                                        </div>
                                    </td>
                                )}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

export default UserTable;
