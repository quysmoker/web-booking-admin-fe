import axiosClient from "../api/axiosClient";

const dashboardService = {
    getOverview: async () => {
        const response = await axiosClient.get(
            "/dashboard/",
        );

        return response.data;
    },

    getReport: async (params = {}) => {
        const response = await axiosClient.get(
            "/dashboard/reports/",
            { params },
        );

        return response.data;
    },
};

export default dashboardService;
