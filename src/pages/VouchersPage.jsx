import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import VoucherForm from "../components/vouchers/VoucherForm";
import VoucherTable from "../components/vouchers/VoucherTable";
import voucherService from "../services/voucherService";


const toDatetimeLocal = (value) => {
    if (!value) {
        return "";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    const offset = date.getTimezoneOffset();

    return new Date(
        date.getTime() - offset * 60000,
    )
        .toISOString()
        .slice(0, 16);
};


const createInitialForm = () => {
    const startDate = new Date();
    const endDate = new Date();

    endDate.setDate(
        endDate.getDate() + 7,
    );

    return {
        code: "",
        name: "",
        description: "",
        discount_type: "percentage",
        discount_value: "",
        min_order_value: "0",
        max_discount: "",
        start_date: toDatetimeLocal(
            startDate,
        ),
        end_date: toDatetimeLocal(
            endDate,
        ),
        usage_limit: "",
    };
};


const getVoucherId = (voucher) => {
    return voucher.id || voucher._id;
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


const getVoucherStatus = (voucher) => {
    if (!voucher.is_active) {
        return "inactive";
    }

    const now = new Date();

    const startDate = new Date(
        voucher.start_date,
    );

    const endDate = new Date(
        voucher.end_date,
    );

    if (startDate > now) {
        return "upcoming";
    }

    if (endDate < now) {
        return "expired";
    }

    if (
        voucher.usage_limit != null
        && voucher.used_count
        >= voucher.usage_limit
    ) {
        return "exhausted";
    }

    return "available";
};


function VouchersPage() {
    const [vouchers, setVouchers] = useState(
        [],
    );

    const [formData, setFormData] = useState(
        createInitialForm,
    );

    const [editingId, setEditingId] = useState(
        null,
    );

    const [searchText, setSearchText] = useState(
        "",
    );

    const [typeFilter, setTypeFilter] = useState(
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


    const loadVouchers = useCallback(
        async () => {
            setLoading(true);
            setError("");

            try {
                const data = (
                    await voucherService.getAll()
                );

                const voucherList =
                    data.results
                    || data.vouchers
                    || data.data
                    || (
                        Array.isArray(data)
                            ? data
                            : []
                    );

                setVouchers(voucherList);
            } catch (loadError) {
                setError(
                    getErrorMessage(
                        loadError,
                        (
                            "Không thể tải "
                            + "danh sách voucher"
                        ),
                    ),
                );
            } finally {
                setLoading(false);
            }
        },
        [],
    );


    useEffect(() => {
        const timeoutId = window.setTimeout(
            loadVouchers,
            0,
        );

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [loadVouchers]);


    const filteredVouchers = useMemo(() => {
        const keyword = searchText
            .trim()
            .toLowerCase();

        return vouchers.filter((voucher) => {
            const matchesType = (
                typeFilter === "all"
                || voucher.discount_type
                === typeFilter
            );

            const matchesStatus = (
                statusFilter === "all"
                || getVoucherStatus(voucher)
                === statusFilter
            );

            const searchableText = [
                voucher.code,
                voucher.name,
                voucher.description,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch = (
                !keyword
                || searchableText.includes(
                    keyword,
                )
            );

            return (
                matchesType
                && matchesStatus
                && matchesSearch
            );
        });
    }, [
        vouchers,
        searchText,
        typeFilter,
        statusFilter,
    ]);


    const statistics = useMemo(
        () => ({
            total: vouchers.length,

            available: vouchers.filter(
                (voucher) => (
                    getVoucherStatus(voucher)
                    === "available"
                ),
            ).length,

            upcoming: vouchers.filter(
                (voucher) => (
                    getVoucherStatus(voucher)
                    === "upcoming"
                ),
            ).length,

            inactive: vouchers.filter(
                (voucher) => (
                    getVoucherStatus(voucher)
                    === "inactive"
                ),
            ).length,
        }),
        [vouchers],
    );


    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: value,

            ...(
                name === "discount_type"
                    && value === "fixed"
                    ? {
                        max_discount: "",
                    }
                    : {}
            ),
        }));
    };


    const resetForm = () => {
        setFormData(
            createInitialForm(),
        );

        setEditingId(null);
        setShowForm(false);
    };


    const openCreateForm = () => {
        setFormData(
            createInitialForm(),
        );

        setEditingId(null);
        setError("");
        setSuccess("");
        setShowForm(true);
    };


    const handleEdit = (voucher) => {
        setEditingId(
            getVoucherId(voucher),
        );

        setFormData({
            code: voucher.code || "",
            name: voucher.name || "",
            description:
                voucher.description || "",
            discount_type:
                voucher.discount_type
                || "percentage",
            discount_value:
                voucher.discount_value ?? "",
            min_order_value:
                voucher.min_order_value ?? "0",
            max_discount:
                voucher.max_discount ?? "",
            start_date: toDatetimeLocal(
                voucher.start_date,
            ),
            end_date: toDatetimeLocal(
                voucher.end_date,
            ),
            usage_limit:
                voucher.usage_limit ?? "",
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
            code: formData.code
                .trim()
                .toUpperCase(),

            name: formData.name.trim(),

            description:
                formData.description.trim(),

            discount_type:
                formData.discount_type,

            discount_value: Number(
                formData.discount_value,
            ),

            min_order_value: Number(
                formData.min_order_value,
            ),

            max_discount:
                formData.max_discount === ""
                    ? null
                    : Number(
                        formData.max_discount,
                    ),

            start_date:
                formData.start_date,

            end_date:
                formData.end_date,

            usage_limit:
                formData.usage_limit === ""
                    ? null
                    : Number(
                        formData.usage_limit,
                    ),
        };

        try {
            if (editingId) {
                delete payload.code;

                await voucherService.update(
                    editingId,
                    payload,
                );

                setSuccess(
                    "Cập nhật voucher thành công",
                );
            } else {
                await voucherService.create(
                    payload,
                );

                setSuccess(
                    "Thêm voucher thành công",
                );
            }

            resetForm();
            await loadVouchers();
        } catch (submitError) {
            setError(
                getErrorMessage(
                    submitError,
                    "Không thể lưu voucher",
                ),
            );
        } finally {
            setSubmitting(false);
        }
    };


    const handleStatusChange = async (
        voucher,
    ) => {
        const voucherId = getVoucherId(
            voucher,
        );

        const newStatus = (
            !voucher.is_active
        );

        const actionText = (
            newStatus
                ? "mở khóa"
                : "khóa"
        );

        const confirmed = window.confirm(
            `Bạn có chắc muốn ${actionText} `
            + `voucher "${voucher.code}" không?`,
        );

        if (!confirmed) {
            return;
        }

        setUpdatingId(voucherId);
        setError("");
        setSuccess("");

        try {
            await voucherService.updateStatus(
                voucherId,
                newStatus,
            );

            setSuccess(
                `Đã ${actionText} voucher thành công`,
            );

            await loadVouchers();
        } catch (statusError) {
            setError(
                getErrorMessage(
                    statusError,
                    (
                        "Không thể cập nhật "
                        + "trạng thái voucher"
                    ),
                ),
            );
        } finally {
            setUpdatingId(null);
        }
    };


    return (
        <section className="voucher-page">
            <div className="page-header">
                <div>
                    <h1>
                        Quản lý voucher
                    </h1>

                    <p>
                        Quản lý mã giảm giá và
                        thời gian áp dụng.
                    </p>
                </div>

                <button
                    className="primary-button"
                    type="button"
                    onClick={openCreateForm}
                >
                    + Thêm voucher
                </button>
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

            <div className="voucher-statistics">
                <article>
                    <span>
                        Tổng voucher
                    </span>

                    <strong>
                        {statistics.total}
                    </strong>
                </article>

                <article>
                    <span>
                        Đang áp dụng
                    </span>

                    <strong>
                        {statistics.available}
                    </strong>
                </article>

                <article>
                    <span>
                        Sắp diễn ra
                    </span>

                    <strong>
                        {statistics.upcoming}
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
            </div>

            {showForm && (
                <VoucherForm
                    formData={formData}
                    editingId={editingId}
                    submitting={submitting}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    onCancel={resetForm}
                />
            )}

            <div className="voucher-table-card">
                <div className="voucher-toolbar">
                    <input
                        type="search"
                        value={searchText}
                        onChange={(event) => {
                            setSearchText(
                                event.target.value,
                            );
                        }}
                        placeholder={
                            "Tìm mã hoặc "
                            + "tên voucher..."
                        }
                    />

                    <select
                        value={typeFilter}
                        onChange={(event) => {
                            setTypeFilter(
                                event.target.value,
                            );
                        }}
                    >
                        <option value="all">
                            Tất cả loại giảm
                        </option>

                        <option value="percentage">
                            Theo phần trăm
                        </option>

                        <option value="fixed">
                            Số tiền cố định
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

                        <option value="available">
                            Đang áp dụng
                        </option>

                        <option value="upcoming">
                            Sắp diễn ra
                        </option>

                        <option value="expired">
                            Đã hết hạn
                        </option>

                        <option value="exhausted">
                            Hết lượt dùng
                        </option>

                        <option value="inactive">
                            Đã khóa
                        </option>
                    </select>

                    <button
                        className="secondary-button"
                        type="button"
                        onClick={loadVouchers}
                        disabled={loading}
                    >
                        Làm mới
                    </button>
                </div>

                <VoucherTable
                    vouchers={filteredVouchers}
                    loading={loading}
                    updatingId={updatingId}
                    getVoucherStatus={
                        getVoucherStatus
                    }
                    onEdit={handleEdit}
                    onStatusChange={
                        handleStatusChange
                    }
                />
            </div>
        </section>
    );
}

export default VouchersPage;
