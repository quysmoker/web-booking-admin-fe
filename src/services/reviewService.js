import axiosClient from "../api/axiosClient";


const reviewService = {
    getAll: async (params = {}) => {
        const response = await axiosClient.get(
            "/reviews/admin/all/",
            { params },
        );

        return response.data;
    },

    updateStatus: async (reviewId, isActive) => {
        const response = await axiosClient.patch(
            `/reviews/${reviewId}/status/`,
            { is_active: isActive },
        );

        return response.data;
    },
};

export default reviewService;
