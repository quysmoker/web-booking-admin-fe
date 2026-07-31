import axiosClient from "../api/axiosClient";


const voucherService = {
    getAll: async (params = {}) => {
        const response = await axiosClient.get(
            "/vouchers/",
            {
                params,
            },
        );

        return response.data;
    },

    getById: async (voucherId) => {
        const response = await axiosClient.get(
            `/vouchers/${voucherId}/`,
        );

        return response.data;
    },

    create: async (voucherData) => {
        const response = await axiosClient.post(
            "/vouchers/",
            voucherData,
        );

        return response.data;
    },

    update: async (
        voucherId,
        voucherData,
    ) => {
        const response = await axiosClient.put(
            `/vouchers/${voucherId}/`,
            voucherData,
        );

        return response.data;
    },

    updateStatus: async (
        voucherId,
        isActive,
    ) => {
        const response = await axiosClient.patch(
            `/vouchers/${voucherId}/status/`,
            {
                is_active: isActive,
            },
        );

        return response.data;
    },
};

export default voucherService;
