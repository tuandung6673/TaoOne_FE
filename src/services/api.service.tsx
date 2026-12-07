/* eslint-disable @typescript-eslint/no-unused-vars */
import { CheckApplyVoucherRequest, PaymentForm } from "../constants/interface";
import axiosInstance from "../core/http/api.interceptor";

const ApiService = {
    // Payment
    getPaymentList: async (queryParams: string) => {
        try {
            const response = await axiosInstance.get(
                `${process.env.REACT_APP_BASE_URL}/Payment/GetPaymentList?` + queryParams
            );
            return response.data;
        } catch (error) {
            console.log(error);
        }
    },

    postPayment: async (data: PaymentForm) => {
        try {
            const response = await axiosInstance.post(
                `${process.env.REACT_APP_BASE_URL}/Payment/PostPayment`,
                data
            );
            return response.data;
        } catch (error) {
            console.log(error);
        }
    },

    updatePaymentStatus: async (data: any) => {
        try {
            const response = await axiosInstance.post(
                `${process.env.REACT_APP_BASE_URL}/Payment/UpdatePaymentStatus`,
                data
            );
            return response.data;
        } catch (error) {
            console.log(error);
        }
    },

    deletePayment: async (id: string) => {
        try {
            const response = await axiosInstance.delete(
                `${process.env.REACT_APP_BASE_URL}/Payment/DeletePayment?id=` + id
            );
            return response.data;
        } catch (error) {
            console.error("Error fetching slide list:", error);
            throw error; // Ném lỗi ra để xử lý sau
        }
    },

    // Account
    getOrderHistory: async (queryParams: string = "") => {
        try {
            const url = queryParams
                ? `${process.env.REACT_APP_BASE_URL}/Account/GetOrderHistory?${queryParams}`
                : `${process.env.REACT_APP_BASE_URL}/Account/GetOrderHistory`;
            const response = await axiosInstance.get(url);
            return response.data;
        } catch (error) {
            console.error("Error fetching order history:", error);
            throw error;
        }
    },

    // Voucher
    getVoucherList: async (queryParams: string = "") => {
        try {
            const url = queryParams
                ? `${process.env.REACT_APP_BASE_URL}/Voucher/GetVoucherList?${queryParams}`
                : `${process.env.REACT_APP_BASE_URL}/Voucher/GetVoucherList`;
            const response = await axiosInstance.get(url);
            return response.data;
        } catch (error) {
            console.error("Error fetching voucher list:", error);
            throw error;
        }
    },

    getVoucherDetail: async (id: string) => {
        try {
            const response = await axiosInstance.get(
                `${process.env.REACT_APP_BASE_URL}/Voucher/GetVoucherById?id=` + id
            );
            return response.data;
        } catch (error) {
            console.error("Error fetching voucher detail:", error);
            throw error;
        }
    },

    postVoucher: async (data: any) => {
        try {
            const response = await axiosInstance.post(
                `${process.env.REACT_APP_BASE_URL}/Voucher/PostVoucher`,
                data
            );
            return response.data;
        } catch (error) {
            console.error("Error saving voucher:", error);
            throw error;
        }
    },

    deleteVoucher: async (id: string) => {
        try {
            const response = await axiosInstance.delete(
                `${process.env.REACT_APP_BASE_URL}/Voucher/DeleteVoucher?id=` + id
            );
            return response.data;
        } catch (error) {
            console.error("Error deleting voucher:", error);
            throw error;
        }
    },

    checkApplyVoucher: async (data: CheckApplyVoucherRequest) => {
        try {
            const response = await axiosInstance.post(
                `${process.env.REACT_APP_BASE_URL}/Voucher/CheckApplyVoucher`,
                data
            );
            return response.data;
        } catch (error) {
            console.error("Error checking voucher:", error);
            throw error;
        }
    },

    // Product Comment
};

export default ApiService;
