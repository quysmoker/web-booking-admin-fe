import axiosClient from "../api/axiosClient";


const notificationService = {
    getAll: async (params = {}) => {
        const response = await axiosClient.get(
            "/notifications/admin/all/",
            { params },
        );

        return response.data;
    },

    create: async (notificationData) => {
        const response = await axiosClient.post(
            "/notifications/admin/create/",
            notificationData,
        );

        return response.data;
    },

    broadcast: async (notificationData) => {
        const response = await axiosClient.post(
            "/notifications/admin/broadcast/",
            notificationData,
        );

        return response.data;
    },

    updateStatus: async (notificationId, isActive) => {
        const response = await axiosClient.patch(
            `/notifications/${notificationId}/status/`,
            { is_active: isActive },
        );

        return response.data;
    },
};

export default notificationService;
