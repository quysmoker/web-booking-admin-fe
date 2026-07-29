import axiosClient from "../api/axiosClient";

const courtService = {
    getAll: async () => {
        const response = await axiosClient.get("/courts/");
        return response.data;
    },

    getById: async (courtId) => {
        const response = await axiosClient.get(`/courts/${courtId}/`);
        return response.data;
    },

    create: async (courtData) => {
        const response = await axiosClient.post("/courts/", courtData);
        return response.data;
    },

    update: async (courtId, courtData) => {
        const response = await axiosClient.put(
            `/courts/${courtId}/`,
            courtData,
        );

        return response.data;
    },

    remove: async (courtId) => {
        const response = await axiosClient.delete(
            `/courts/${courtId}/`,
        );

        return response.data;
    },
};

export default courtService;
