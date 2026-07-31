import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import UserForm from "../components/users/UserForm";
import UserTable from "../components/users/UserTable";
import authService from "../services/authService";
import userService from "../services/userService";


const initialForm = {
    full_name: "",
    email: "",
    phone: "",
    password: "",
    role: "user",
    avatar: "",
};


const roleLabels = {
    admin: "Quản trị viên",
    staff: "Nhân viên",
    user: "Khách hàng",
};


const getUserId = (user) => {
    return user.id || user._id;
};


const getErrorMessage = (
    error,
    fallback,
) => {
    return (
        error.response?.data?.message
        || error.response?.data?.detail
        || error.response?.data?.error
        || fallback
    );
};


function UsersPage() {
    const currentUser = (
        authService.getCurrentUser()
    );

    const canManageUsers = (
        currentUser?.role === "admin"
    );

    const [users, setUsers] = useState([]);

    const [formData, setFormData] = useState(
        initialForm,
    );

    const [editingId, setEditingId] = useState(
        null,
    );

    const [searchText, setSearchText] = useState(
        "",
    );

    const [roleFilter, setRoleFilter] = useState(
        "all",
    );

    const [statusFilter, setStatusFilter] = useState(
        "all",
    );

    const [showForm, setShowForm] = useState(
        false,
    );

    const [loading, setLoading] = useState(
        true,
    );

    const [submitting, setSubmitting] = useState(
        false,
    );

    const [updatingId, setUpdatingId] = useState(
        null,
    );

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");


    const loadUsers = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await userService.getAll();

            const userList =
                data.results
                || data.users
                || data.data
                || (
                    Array.isArray(data)
                        ? data
                        : []
                );

            setUsers(userList);
        } catch (loadError) {
            setError(
                getErrorMessage(
                    loadError,
                    "Không thể tải danh sách người dùng",
                ),
            );
        } finally {
            setLoading(false);
        }
    }, []);


    useEffect(() => {
        const timeoutId = window.setTimeout(
            loadUsers,
            0,
        );

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [loadUsers]);


    const filteredUsers = useMemo(() => {
        const keyword = searchText
            .trim()
            .toLowerCase();

        return users.filter((user) => {
            const matchesRole = (
                roleFilter === "all"
                || user.role === roleFilter
            );

            const matchesStatus = (
                statusFilter === "all"
                || String(user.is_active)
                === statusFilter
            );

            const searchableText = [
                user.full_name,
                user.email,
                user.phone,
                roleLabels[user.role],
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch = (
                !keyword
                || searchableText.includes(keyword)
            );

            return (
                matchesRole
                && matchesStatus
                && matchesSearch
            );
        });
    }, [
        users,
        searchText,
        roleFilter,
        statusFilter,
    ]);


    const statistics = useMemo(
        () => ({
            total: users.length,

            active: users.filter(
                (user) => user.is_active,
            ).length,

            inactive: users.filter(
                (user) => !user.is_active,
            ).length,

            staff: users.filter(
                (user) => user.role === "staff",
            ).length,
        }),
        [users],
    );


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


    const openCreateForm = () => {
        setFormData(initialForm);
        setEditingId(null);
        setError("");
        setSuccess("");
        setShowForm(true);
    };


    const handleEdit = (user) => {
        setEditingId(
            getUserId(user),
        );

        setFormData({
            full_name: user.full_name || "",
            email: user.email || "",
            phone: user.phone || "",
            password: "",
            role: user.role || "user",
            avatar: user.avatar || "",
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
            full_name: (
                formData.full_name.trim()
            ),
            email: formData.email.trim(),
            phone: formData.phone.trim(),
            role: formData.role,
            avatar: formData.avatar.trim(),
        };

        if (formData.password) {
            payload.password = (
                formData.password
            );
        }

        try {
            if (editingId) {
                await userService.update(
                    editingId,
                    payload,
                );

                setSuccess(
                    "Cập nhật người dùng thành công",
                );
            } else {
                await userService.create({
                    ...payload,
                    password: formData.password,
                });

                setSuccess(
                    "Thêm người dùng thành công",
                );
            }

            resetForm();
            await loadUsers();
        } catch (submitError) {
            setError(
                getErrorMessage(
                    submitError,
                    "Không thể lưu người dùng",
                ),
            );
        } finally {
            setSubmitting(false);
        }
    };


    const handleStatusChange = async (
        user,
    ) => {
        const userId = getUserId(user);

        const newStatus = (
            !user.is_active
        );

        const actionText = (
            newStatus
                ? "mở khóa"
                : "khóa"
        );

        if (!userId) {
            setError(
                "Không tìm thấy ID người dùng",
            );

            return;
        }

        const confirmed = window.confirm(
            `Bạn có chắc muốn ${actionText} `
            + `tài khoản "${user.full_name}" không?`,
        );

        if (!confirmed) {
            return;
        }

        setUpdatingId(userId);
        setError("");
        setSuccess("");

        try {
            await userService.updateStatus(
                userId,
                newStatus,
            );

            setSuccess(
                `Đã ${actionText} tài khoản thành công`,
            );

            await loadUsers();
        } catch (statusError) {
            setError(
                getErrorMessage(
                    statusError,
                    "Không thể cập nhật trạng thái",
                ),
            );
        } finally {
            setUpdatingId(null);
        }
    };


    return (
        <section className="user-page">
            <div className="page-header">
                <div>
                    <h1>
                        Quản lý người dùng
                    </h1>

                    <p>
                        Quản lý tài khoản, vai trò
                        và trạng thái hoạt động.
                    </p>
                </div>

                {canManageUsers && (
                    <button
                        className="primary-button"
                        type="button"
                        onClick={openCreateForm}
                    >
                        + Thêm người dùng
                    </button>
                )}
            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="alert alert-success">
                    {success}
                </div>
            )}

            {!canManageUsers && (
                <div className="user-readonly-note">
                    Tài khoản staff chỉ có quyền xem
                    danh sách người dùng.
                </div>
            )}

            <div className="user-statistics">
                <article>
                    <span>
                        Tổng người dùng
                    </span>

                    <strong>
                        {statistics.total}
                    </strong>
                </article>

                <article>
                    <span>
                        Đang hoạt động
                    </span>

                    <strong>
                        {statistics.active}
                    </strong>
                </article>

                <article>
                    <span>
                        Đã khóa
                    </span>

                    <strong>
                        {statistics.inactive}
                    </strong>
                </article>

                <article>
                    <span>
                        Nhân viên
                    </span>

                    <strong>
                        {statistics.staff}
                    </strong>
                </article>
            </div>

            {showForm && canManageUsers && (
                <UserForm
                    formData={formData}
                    editingId={editingId}
                    submitting={submitting}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    onCancel={resetForm}
                />
            )}

            <div className="user-table-card">
                <div className="user-toolbar">
                    <input
                        type="search"
                        value={searchText}
                        onChange={(event) => {
                            setSearchText(
                                event.target.value,
                            );
                        }}
                        placeholder={
                            "Tìm tên, email "
                            + "hoặc số điện thoại..."
                        }
                    />

                    <select
                        value={roleFilter}
                        onChange={(event) => {
                            setRoleFilter(
                                event.target.value,
                            );
                        }}
                    >
                        <option value="all">
                            Tất cả vai trò
                        </option>

                        <option value="admin">
                            Quản trị viên
                        </option>

                        <option value="staff">
                            Nhân viên
                        </option>

                        <option value="user">
                            Khách hàng
                        </option>
                    </select>

                    <select
                        value={statusFilter}
                        onChange={(event) => {
                            setStatusFilter(
                                event.target.value,
                            );
                        }}
                    >
                        <option value="all">
                            Tất cả trạng thái
                        </option>

                        <option value="true">
                            Đang hoạt động
                        </option>

                        <option value="false">
                            Đã khóa
                        </option>
                    </select>

                    <button
                        className="secondary-button"
                        type="button"
                        onClick={loadUsers}
                        disabled={loading}
                    >
                        Làm mới
                    </button>
                </div>

                <UserTable
                    users={filteredUsers}
                    loading={loading}
                    canManageUsers={canManageUsers}
                    currentUserId={currentUser?.id}
                    updatingId={updatingId}
                    onEdit={handleEdit}
                    onStatusChange={
                        handleStatusChange
                    }
                />
            </div>
        </section>
    );
}

export default UsersPage;
