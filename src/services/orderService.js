import axiosClient from "../api/axiosClient";

const orderService = {
    getAll: async (params = {}) => {
        const response = await axiosClient.get("/orders/", {
            params,
        });

        return response.data;
    },

    getById: async (orderId) => {
        const response = await axiosClient.get(
            `/orders/${orderId}/`,
        );

        return response.data;
    },

    updateStatus: async (orderId, status) => {
        const response = await axiosClient.put(
            `/orders/${orderId}/status/`,
            { status },
        );

        return response.data;
    },

    cancel: async (orderId) => {
        const response = await axiosClient.delete(
            `/orders/${orderId}/cancel/`,
        );

        return response.data;
    },
};

export default orderService;
