const targetTypeLabels = {
    product: "Sản phẩm",
    court: "Sân thể thao",
};

const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(date);
};

const shortenId = (value) => {
    if (!value) return "—";
    if (value.length <= 12) return value;

    return `${value.slice(0, 8)}...${value.slice(-4)}`;
};

function ReviewTable({
    reviews,
    loading,
    updatingId,
    onStatusChange,
}) {
    if (loading) {
        return (
            <div className="table-message">
                Đang tải danh sách đánh giá...
            </div>
        );
    }

    if (reviews.length === 0) {
        return (
            <div className="table-message">
                Không có đánh giá phù hợp.
            </div>
        );
    }

    return (
        <div className="table-wrapper">
            <table className="review-table">
                <thead>
                    <tr>
                        <th>STT</th>
                        <th>Người đánh giá</th>
                        <th>Đối tượng</th>
                        <th>Điểm</th>
                        <th>Nội dung</th>
                        <th>Ngày tạo</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>

                <tbody>
                    {reviews.map((review, index) => {
                        const reviewId = review.id || review._id;
                        const user = review.user || {};

                        return (
                            <tr key={reviewId}>
                                <td>{index + 1}</td>

                                <td>
                                    <div className="review-user">
                                        <strong>
                                            {user.full_name || "Không xác định"}
                                        </strong>
                                        <small>{user.email || "—"}</small>
                                    </div>
                                </td>

                                <td>
                                    <div className="review-target">
                                        <span>
                                            {targetTypeLabels[
                                                review.target_type
                                            ] || review.target_type}
                                        </span>

                                        <small title={review.target_id}>
                                            ID: {shortenId(review.target_id)}
                                        </small>
                                    </div>
                                </td>

                                <td>
                                    <div
                                        className="review-rating"
                                        aria-label={
                                            `${review.rating} trên 5 sao`
                                        }
                                    >
                                        <span>
                                            {"★".repeat(review.rating)}
                                        </span>
                                        <small>{review.rating}/5</small>
                                    </div>
                                </td>

                                <td>
                                    <p
                                        className="review-comment"
                                        title={review.comment || ""}
                                    >
                                        {review.comment
                                            || "Không có nhận xét"}
                                    </p>
                                </td>

                                <td>
                                    {formatDate(review.created_at)}
                                </td>

                                <td>
                                    <span
                                        className={
                                            review.is_active
                                                ? "review-status review-status-active"
                                                : "review-status review-status-inactive"
                                        }
                                    >
                                        {review.is_active
                                            ? "Đang hiển thị"
                                            : "Đã ẩn"}
                                    </span>
                                </td>

                                <td>
                                    <button
                                        className={
                                            review.is_active
                                                ? "lock-button"
                                                : "unlock-button"
                                        }
                                        type="button"
                                        disabled={
                                            updatingId === reviewId
                                        }
                                        onClick={() => {
                                            onStatusChange(review);
                                        }}
                                    >
                                        {updatingId === reviewId
                                            ? "Đang lưu..."
                                            : review.is_active
                                                ? "Ẩn"
                                                : "Khôi phục"}
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

export default ReviewTable;
