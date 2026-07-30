import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import productService from "../services/productService";

const initialForm = {
    name: "",
    description: "",
    category: "racket",
    brand: "",
    price: "",
    stock: "",
    image: "",
    images: "",
    is_active: true,
};

const categoryLabels = {
    racket: "Vợt",
    ball: "Bóng",
    shoes: "Giày",
    clothes: "Quần áo",
    accessory: "Phụ kiện",
    other: "Khác",
};

function ProductsPage() {
    const [products, setProducts] = useState([]);
    const [formData, setFormData] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);

    const [searchText, setSearchText] = useState("");
    const [categoryFilter, setCategoryFilter] =
        useState("all");

    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadProducts = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await productService.getAll();

            const productList =
                data.results ||
                data.products ||
                data.data ||
                (Array.isArray(data) ? data : []);

            setProducts(productList);
        } catch (err) {
            console.error("Lỗi tải sản phẩm:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                err.response?.data?.error ||
                "Không thể tải danh sách sản phẩm",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timeoutId = window.setTimeout(
            loadProducts,
            0,
        );

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [loadProducts]);

    const filteredProducts = useMemo(() => {
        const keyword = searchText.trim().toLowerCase();

        return products.filter((product) => {
            const matchesCategory =
                categoryFilter === "all" ||
                product.category === categoryFilter;

            const searchableText = [
                product.name,
                product.brand,
                product.category,
                product.description,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                !keyword || searchableText.includes(keyword);

            return matchesCategory && matchesSearch;
        });
    }, [products, searchText, categoryFilter]);

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: type === "checkbox" ? checked : value,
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

    const handleEdit = (product) => {
        setEditingId(product.id);

        setFormData({
            name: product.name || "",
            description: product.description || "",
            category: product.category || "racket",
            brand: product.brand || "",
            price: product.price ?? "",
            stock: product.stock ?? "",
            image: product.image || "",
            images: Array.isArray(product.images)
                ? product.images.join("\n")
                : "",
            is_active:
                typeof product.is_active === "boolean"
                    ? product.is_active
                    : true,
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

        const imageList = formData.images
            .split("\n")
            .map((item) => item.trim())
            .filter(Boolean);

        const payload = {
            name: formData.name.trim(),
            description: formData.description.trim(),
            category: formData.category,
            brand: formData.brand.trim(),
            price: Number(formData.price),
            stock: Number(formData.stock),
            image: formData.image.trim(),
            images: imageList,
            is_active: formData.is_active,
        };

        try {
            if (editingId) {
                await productService.update(editingId, payload);
                setSuccess("Cập nhật sản phẩm thành công");
            } else {
                await productService.create(payload);
                setSuccess("Thêm sản phẩm thành công");
            }

            resetForm();
            await loadProducts();
        } catch (err) {
            console.error("Lỗi lưu sản phẩm:", err);

            const responseData = err.response?.data;

            setError(
                responseData?.message ||
                responseData?.detail ||
                responseData?.error ||
                JSON.stringify(responseData) ||
                "Không thể lưu sản phẩm",
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (product) => {
        const confirmed = window.confirm(
            `Bạn có chắc muốn xóa sản phẩm "${product.name}" không?`,
        );

        if (!confirmed) {
            return;
        }

        setError("");
        setSuccess("");

        try {
            await productService.remove(product.id);
            setSuccess("Xóa sản phẩm thành công");
            await loadProducts();
        } catch (err) {
            console.error("Lỗi xóa sản phẩm:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                err.response?.data?.error ||
                "Không thể xóa sản phẩm",
            );
        }
    };

    const formatPrice = (value) => {
        return new Intl.NumberFormat("vi-VN", {
            style: "currency",
            currency: "VND",
        }).format(Number(value || 0));
    };

    return (
        <section className="product-page">
            <div className="page-header">
                <div>
                    <h1>Quản lý sản phẩm</h1>
                    <p>Quản lý sản phẩm, tồn kho và trạng thái bán.</p>
                </div>

                <button
                    className="primary-button"
                    type="button"
                    onClick={openCreateForm}
                >
                    + Thêm sản phẩm
                </button>
            </div>

            {error && (
                <div className="alert alert-error">{error}</div>
            )}

            {success && (
                <div className="alert alert-success">{success}</div>
            )}

            {showForm && (
                <div className="product-form-card">
                    <div className="form-card-header">
                        <h2>
                            {editingId
                                ? "Cập nhật sản phẩm"
                                : "Thêm sản phẩm mới"}
                        </h2>

                        <button
                            className="close-button"
                            type="button"
                            onClick={resetForm}
                        >
                            ×
                        </button>
                    </div>

                    <form
                        className="product-form"
                        onSubmit={handleSubmit}
                    >
                        <div className="form-group">
                            <label htmlFor="name">Tên sản phẩm</label>

                            <input
                                id="name"
                                name="name"
                                type="text"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Ví dụ: Vợt Pickleball Joola"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="category">Danh mục</label>

                            <select
                                id="category"
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                required
                            >
                                <option value="racket">Vợt</option>
                                <option value="ball">Bóng</option>
                                <option value="shoes">Giày</option>
                                <option value="clothes">Quần áo</option>
                                <option value="accessory">
                                    Phụ kiện
                                </option>
                                <option value="other">Khác</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="brand">Thương hiệu</label>

                            <input
                                id="brand"
                                name="brand"
                                type="text"
                                value={formData.brand}
                                onChange={handleChange}
                                placeholder="Ví dụ: Joola"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="price">Giá bán</label>

                            <input
                                id="price"
                                name="price"
                                type="number"
                                min="0"
                                step="1000"
                                value={formData.price}
                                onChange={handleChange}
                                placeholder="1200000"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="stock">Tồn kho</label>

                            <input
                                id="stock"
                                name="stock"
                                type="number"
                                min="0"
                                step="1"
                                value={formData.stock}
                                onChange={handleChange}
                                placeholder="10"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="image">Ảnh đại diện</label>

                            <input
                                id="image"
                                name="image"
                                type="url"
                                value={formData.image}
                                onChange={handleChange}
                                placeholder="https://..."
                            />
                        </div>

                        <div className="form-group form-group-full">
                            <label htmlFor="images">
                                Danh sách ảnh
                            </label>

                            <textarea
                                id="images"
                                name="images"
                                rows="4"
                                value={formData.images}
                                onChange={handleChange}
                                placeholder={
                                    "Mỗi URL ảnh nhập trên một dòng"
                                }
                            />
                        </div>

                        <div className="form-group form-group-full">
                            <label htmlFor="description">Mô tả</label>

                            <textarea
                                id="description"
                                name="description"
                                rows="4"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Nhập mô tả sản phẩm"
                            />
                        </div>

                        <div className="form-group form-group-full">
                            <label className="checkbox-label">
                                <input
                                    name="is_active"
                                    type="checkbox"
                                    checked={formData.is_active}
                                    onChange={handleChange}
                                />

                                <span>Đang kinh doanh</span>
                            </label>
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
                                        : "Thêm sản phẩm"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="product-statistics">
                <article>
                    <span>Tổng sản phẩm</span>
                    <strong>{products.length}</strong>
                </article>

                <article>
                    <span>Đang kinh doanh</span>
                    <strong>
                        {
                            products.filter(
                                (product) => product.is_active,
                            ).length
                        }
                    </strong>
                </article>

                <article>
                    <span>Sắp hết hàng</span>
                    <strong>
                        {
                            products.filter(
                                (product) =>
                                    Number(product.stock) > 0 &&
                                    Number(product.stock) <= 5,
                            ).length
                        }
                    </strong>
                </article>

                <article>
                    <span>Hết hàng</span>
                    <strong>
                        {
                            products.filter(
                                (product) => Number(product.stock) === 0,
                            ).length
                        }
                    </strong>
                </article>
            </div>

            <div className="product-table-card">
                <div className="product-toolbar">
                    <input
                        type="search"
                        placeholder="Tìm tên hoặc thương hiệu..."
                        value={searchText}
                        onChange={(event) =>
                            setSearchText(event.target.value)
                        }
                    />

                    <select
                        value={categoryFilter}
                        onChange={(event) =>
                            setCategoryFilter(event.target.value)
                        }
                    >
                        <option value="all">
                            Tất cả danh mục
                        </option>
                        <option value="racket">Vợt</option>
                        <option value="ball">Bóng</option>
                        <option value="shoes">Giày</option>
                        <option value="clothes">Quần áo</option>
                        <option value="accessory">Phụ kiện</option>
                        <option value="other">Khác</option>
                    </select>

                    <button
                        className="secondary-button"
                        type="button"
                        onClick={loadProducts}
                        disabled={loading}
                    >
                        Làm mới
                    </button>
                </div>

                {loading ? (
                    <div className="table-message">
                        Đang tải danh sách sản phẩm...
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="table-message">
                        Không có sản phẩm phù hợp.
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table className="product-table">
                            <thead>
                                <tr>
                                    <th>Ảnh</th>
                                    <th>Tên sản phẩm</th>
                                    <th>Danh mục</th>
                                    <th>Thương hiệu</th>
                                    <th>Giá</th>
                                    <th>Tồn kho</th>
                                    <th>Trạng thái</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProducts.map((product) => (
                                    <tr key={product.id}>
                                        <td>
                                            {product.image ? (
                                                <img
                                                    className="product-thumbnail"
                                                    src={product.image}
                                                    alt={product.name}
                                                    onError={(event) => {
                                                        event.currentTarget.style.display =
                                                            "none";
                                                    }}
                                                />
                                            ) : (
                                                <div className="product-image-empty">
                                                    Không ảnh
                                                </div>
                                            )}
                                        </td>

                                        <td>
                                            <strong>{product.name}</strong>
                                            <small>
                                                {product.description || "Không mô tả"}
                                            </small>
                                        </td>

                                        <td>
                                            {categoryLabels[product.category] ||
                                                product.category}
                                        </td>

                                        <td>{product.brand || "—"}</td>

                                        <td>{formatPrice(product.price)}</td>

                                        <td>
                                            <span
                                                className={
                                                    Number(product.stock) === 0
                                                        ? "stock stock-empty"
                                                        : Number(product.stock) <= 5
                                                            ? "stock stock-low"
                                                            : "stock stock-normal"
                                                }
                                            >
                                                {product.stock}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={
                                                    product.is_active
                                                        ? "product-status product-active"
                                                        : "product-status product-inactive"
                                                }
                                            >
                                                {product.is_active
                                                    ? "Đang bán"
                                                    : "Tạm ẩn"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    className="edit-button"
                                                    type="button"
                                                    onClick={() =>
                                                        handleEdit(product)
                                                    }
                                                >
                                                    Sửa
                                                </button>

                                                <button
                                                    className="delete-button"
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(product)
                                                    }
                                                >
                                                    Xóa
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}

export default ProductsPage;
