import axiosClient from "../api/axiosClient";


const userService = {
    getAll: async (params = {}) => {
        const response = await axiosClient.get(
            "/users/",
            {
                params,
            },
        );

        return response.data;
    },

    getById: async (userId) => {
        const response = await axiosClient.get(
            `/users/${userId}/`,
        );

        return response.data;
    },

    create: async (userData) => {
        const response = await axiosClient.post(
            "/users/",
            userData,
        );

        return response.data;
    },

    update: async (
        userId,
        userData,
    ) => {
        const response = await axiosClient.put(
            `/users/${userId}/`,
            userData,
        );

        return response.data;
    },

    updateStatus: async (
        userId,
        isActive,
    ) => {
        const response = await axiosClient.patch(
            `/users/${userId}/status/`,
            {
                is_active: isActive,
            },
        );

        return response.data;
    },
};

export default userService;
