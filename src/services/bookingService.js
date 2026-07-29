import axiosClient from "../api/axiosClient";

const bookingService = {
    getAll: async (params = {}) => {
        const response = await axiosClient.get("/bookings/", {
            params,
        });

        return response.data;
    },

    getById: async (bookingId) => {
        const response = await axiosClient.get(
            `/bookings/${bookingId}/`,
        );

        return response.data;
    },

    updateStatus: async (bookingId, status) => {
        const response = await axiosClient.patch(
            `/bookings/${bookingId}/status/`,
            { status },
        );

        return response.data;
    },

    update: async (bookingId, bookingData) => {
        const response = await axiosClient.put(
            `/bookings/${bookingId}/`,
            bookingData,
        );

        return response.data;
    },

    remove: async (bookingId) => {
        const response = await axiosClient.delete(
            `/bookings/${bookingId}/`,
        );

        return response.data;
    },
};

export default bookingService;
