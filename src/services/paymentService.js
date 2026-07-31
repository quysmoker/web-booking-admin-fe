import axiosClient from "../api/axiosClient";


const paymentService = {
    getAll: async (params = {}) => {
        const response = await axiosClient.get(
            "/payments/",
            { params },
        );

        return response.data;
    },

    confirm: async (paymentId, transactionCode = "") => {
        const payload = transactionCode
            ? { transaction_code: transactionCode }
            : {};

        const response = await axiosClient.put(
            `/payments/${paymentId}/confirm/`,
            payload,
        );

        return response.data;
    },

    fail: async (paymentId, failureReason) => {
        const response = await axiosClient.put(
            `/payments/${paymentId}/fail/`,
            { failure_reason: failureReason },
        );

        return response.data;
    },

    refund: async (paymentId, refundReason) => {
        const response = await axiosClient.put(
            `/payments/${paymentId}/refund/`,
            { refund_reason: refundReason },
        );

        return response.data;
    },
};

export default paymentService;
