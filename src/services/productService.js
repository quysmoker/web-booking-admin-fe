import axiosClient from "../api/axiosClient";

const productService = {
    getAll: async (params = {}) => {
        const response = await axiosClient.get("/products/", {
            params,
        });

        return response.data;
    },

    getById: async (productId) => {
        const response = await axiosClient.get(
            `/products/${productId}/`,
        );

        return response.data;
    },

    create: async (productData) => {
        const response = await axiosClient.post(
            "/products/",
            productData,
        );

        return response.data;
    },

    update: async (productId, productData) => {
        const response = await axiosClient.put(
            `/products/${productId}/`,
            productData,
        );

        return response.data;
    },

    remove: async (productId) => {
        const response = await axiosClient.delete(
            `/products/${productId}/`,
        );

        return response.data;
    },
};

export default productService;
