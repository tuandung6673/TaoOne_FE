import axiosInstance from "../../core/http/api.interceptor";
import { AdviseForm } from "./types";

export const marketingApi = {
    getAdviseList: async (queryParams: string = "") => {
        try {
            const url = queryParams
                ? `${process.env.REACT_APP_BASE_URL}/Advise/GetAdviseList?${queryParams}`
                : `${process.env.REACT_APP_BASE_URL}/Advise/GetAdviseList`;
            const response = await axiosInstance.get(url);
            return response.data;
        } catch (error) {
            console.error("Error fetching advise list:", error);
            throw error;
        }
    },

    postAdvise: async (data: AdviseForm) => {
        try {
            const response = await axiosInstance.post(
                `${process.env.REACT_APP_BASE_URL}/Advise/PostAdvise`,
                data
            );
            return response.data;
        } catch (error) {
            console.error("Error posting advise:", error);
            throw error;
        }
    },
};
