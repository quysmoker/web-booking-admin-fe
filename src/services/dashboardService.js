import axiosClient from "../api/axiosClient";

const dashboardService = {
    getOverview: async () => {
        const response = await axiosClient.get(
            "/dashboard/",
        );

        return response.data;
    },
};

export default dashboardService;
