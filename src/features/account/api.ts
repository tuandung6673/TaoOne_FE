import axiosInstance from "../../core/http/api.interceptor";
import { Login, Register, ChangePasswordForm, Address } from "./types";

export const accountApi = {
    postLogin: async (data: Login) => {
        try {
            const response = await axiosInstance.post(
                `${process.env.REACT_APP_BASE_URL}/Login/PostLogin`,
                data
            );
            return response.data;
        } catch (error) {
            console.error("Error logging in:", error);
            throw error;
        }
    },

    postRegister: async (data: Register) => {
        try {
            const response = await axiosInstance.post(
                `${process.env.REACT_APP_BASE_URL}/Login/PostRegister`,
                data
            );
            return response.data;
        } catch (error) {
            console.error("Error registering:", error);
            throw error;
        }
    },

    getAddressList: async () => {
        try {
            const response = await axiosInstance.get(
                `${process.env.REACT_APP_BASE_URL}/Account/GetAddressList`
            );
            return response.data;
        } catch (error) {
            console.error("Error fetching address list:", error);
            throw error;
        }
    },

    postAddress: async (data: Address) => {
        try {
            const response = await axiosInstance.post(
                `${process.env.REACT_APP_BASE_URL}/Account/PostAddress`,
                data
            );
            return response.data;
        } catch (error) {
            console.error("Error saving address:", error);
            throw error;
        }
    },

    deleteAddress: async (id: string) => {
        try {
            const response = await axiosInstance.delete(
                `${process.env.REACT_APP_BASE_URL}/Account/DeleteAddress?id=` + id
            );
            return response.data;
        } catch (error) {
            console.error("Error deleting address:", error);
            throw error;
        }
    },

    setDefaultAddress: async (id: string) => {
        try {
            const response = await axiosInstance.post(
                `${process.env.REACT_APP_BASE_URL}/Account/SetDefaultAddress?id=` + id
            );
            return response.data;
        } catch (error) {
            console.error("Error setting default address:", error);
            throw error;
        }
    },

    postChangePassword: async (data: ChangePasswordForm) => {
        try {
            const response = await axiosInstance.post(
                `${process.env.REACT_APP_BASE_URL}/Account/PostChangePassword`,
                data
            );
            return response.data;
        } catch (error) {
            console.error("Error changing password:", error);
            throw error;
        }
    },
};
