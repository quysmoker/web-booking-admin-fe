import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import ReviewTable from "../components/reviews/ReviewTable";
import reviewService from "../services/reviewService";

const getReviewId = (review) => review.id || review._id;

const getErrorMessage = (error, fallback) => {
    return (
        error.response?.data?.message
        || error.response?.data?.detail
        || error.response?.data?.error
        || fallback
    );
};

function ReviewsPage() {
    const [reviews, setReviews] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [targetTypeFilter, setTargetTypeFilter] =
        useState("all");
    const [ratingFilter, setRatingFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadReviews = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await reviewService.getAll();

            const reviewList =
                data.results
                || data.reviews
                || data.data
                || (Array.isArray(data) ? data : []);

            setReviews(reviewList);
        } catch (loadError) {
            setError(
                getErrorMessage(
                    loadError,
                    "Không thể tải danh sách đánh giá",
                ),
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timeoutId = window.setTimeout(
            loadReviews,
            0,
        );

        return () => window.clearTimeout(timeoutId);
    }, [loadReviews]);

    const filteredReviews = useMemo(() => {
        const keyword = searchText
            .trim()
            .toLowerCase();

        return reviews.filter((review) => {
            const matchesTargetType =
                targetTypeFilter === "all"
                || review.target_type === targetTypeFilter;

            const matchesRating =
                ratingFilter === "all"
                || String(review.rating) === ratingFilter;

            const matchesStatus =
                statusFilter === "all"
                || String(review.is_active) === statusFilter;

            const searchableText = [
                review.user?.full_name,
                review.user?.email,
                review.comment,
                review.target_id,
                review.target_type,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                !keyword
                || searchableText.includes(keyword);

            return (
                matchesTargetType
                && matchesRating
                && matchesStatus
                && matchesSearch
            );
        });
    }, [
        reviews,
        searchText,
        targetTypeFilter,
        ratingFilter,
        statusFilter,
    ]);

    const statistics = useMemo(() => {
        const totalRating = reviews.reduce(
            (sum, review) => {
                return sum + Number(review.rating || 0);
            },
            0,
        );

        return {
            total: reviews.length,
            active: reviews.filter(
                (review) => review.is_active,
            ).length,
            inactive: reviews.filter(
                (review) => !review.is_active,
            ).length,
            average: reviews.length
                ? (totalRating / reviews.length).toFixed(1)
                : "0.0",
        };
    }, [reviews]);

    const handleStatusChange = async (review) => {
        const reviewId = getReviewId(review);
        const newStatus = !review.is_active;
        const actionText = newStatus
            ? "khôi phục"
            : "ẩn";

        if (!reviewId) {
            setError("Không tìm thấy ID đánh giá");
            return;
        }

        const confirmed = window.confirm(
            `Bạn có chắc muốn ${actionText} `
            + "đánh giá này không?",
        );

        if (!confirmed) return;

        setUpdatingId(reviewId);
        setError("");
        setSuccess("");

        try {
            await reviewService.updateStatus(
                reviewId,
                newStatus,
            );

            setSuccess(
                `Đã ${actionText} đánh giá thành công`,
            );

            await loadReviews();
        } catch (statusError) {
            setError(
                getErrorMessage(
                    statusError,
                    "Không thể cập nhật trạng thái đánh giá",
                ),
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const clearFilters = () => {
        setSearchText("");
        setTargetTypeFilter("all");
        setRatingFilter("all");
        setStatusFilter("all");
    };

    return (
        <section className="review-page">
            <div className="page-header">
                <div>
                    <h1>Quản lý đánh giá</h1>
                    <p>
                        Kiểm duyệt đánh giá sản phẩm
                        và sân thể thao.
                    </p>
                </div>

                <button
                    className="secondary-button"
                    type="button"
                    disabled={loading}
                    onClick={loadReviews}
                >
                    Làm mới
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

            <div className="review-statistics">
                <article>
                    <span>Tổng đánh giá</span>
                    <strong>{statistics.total}</strong>
                </article>

                <article>
                    <span>Đang hiển thị</span>
                    <strong>{statistics.active}</strong>
                </article>

                <article>
                    <span>Đã ẩn</span>
                    <strong>{statistics.inactive}</strong>
                </article>

                <article>
                    <span>Điểm trung bình</span>
                    <strong>{statistics.average}/5</strong>
                </article>
            </div>

            <div className="review-table-card">
                <div className="review-toolbar">
                    <input
                        type="search"
                        value={searchText}
                        onChange={(event) => {
                            setSearchText(event.target.value);
                        }}
                        placeholder={
                            "Tìm người dùng, nội dung hoặc ID..."
                        }
                    />

                    <select
                        value={targetTypeFilter}
                        onChange={(event) => {
                            setTargetTypeFilter(
                                event.target.value,
                            );
                        }}
                    >
                        <option value="all">
                            Tất cả đối tượng
                        </option>
                        <option value="product">
                            Sản phẩm
                        </option>
                        <option value="court">
                            Sân thể thao
                        </option>
                    </select>

                    <select
                        value={ratingFilter}
                        onChange={(event) => {
                            setRatingFilter(
                                event.target.value,
                            );
                        }}
                    >
                        <option value="all">
                            Tất cả số điểm
                        </option>
                        <option value="5">5 sao</option>
                        <option value="4">4 sao</option>
                        <option value="3">3 sao</option>
                        <option value="2">2 sao</option>
                        <option value="1">1 sao</option>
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
                            Đang hiển thị
                        </option>
                        <option value="false">
                            Đã ẩn
                        </option>
                    </select>

                    <button
                        className="secondary-button"
                        type="button"
                        onClick={clearFilters}
                    >
                        Xóa lọc
                    </button>
                </div>

                <ReviewTable
                    reviews={filteredReviews}
                    loading={loading}
                    updatingId={updatingId}
                    onStatusChange={handleStatusChange}
                />
            </div>
        </section>
    );
}

export default ReviewsPage;
