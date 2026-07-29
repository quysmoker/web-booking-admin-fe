import axiosClient from "../api/axiosClient";

const authService = {
    login: async (email, password) => {
        const response = await axiosClient.post("/auth/login/", {
            email,
            password,
        });

        return response.data;
    },

    logout: () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
    },

    getToken: () => {
        return localStorage.getItem("access_token");
    },

    getCurrentUser: () => {
        const user = localStorage.getItem("user");

        if (!user) {
            return null;
        }

        try {
            return JSON.parse(user);
        } catch {
            localStorage.removeItem("user");
            return null;
        }
    },

    isAuthenticated: () => {
        return Boolean(localStorage.getItem("access_token"));
    },
};

export default authService;
