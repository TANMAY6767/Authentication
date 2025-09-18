import { apiClient } from "@/helper/commonHelper.js";
import { handleApiResponse } from "@/helper/zindex.js";



// ✅ Get current logged-in user (/users/me)
export const getCurrentUser = async (router) => {
  const response = await apiClient.get(`/users/me`);
  return handleApiResponse(response, router);
};

// ✅ Google login
export const googleLogin = async (payload, router) => {
  const response = await apiClient.post(`/users/google`, payload);
  return handleApiResponse(response, router);
};

// ✅ Logout
export const logoutUser = async (router) => {
  const response = await apiClient.post(`/users/logout`, {});
  return handleApiResponse(response, router);
};








// export const createOrUpdateUser = async (formData, router) => {
//   const response = await apiClient.post("/user_management/create", formData);
//   return handleApiResponse(response, router);
// };

// export const deleteUser = async (userId, router) => {
//   const response = await apiClient.delete(`/user_management/${userId}`);
//   return handleApiResponse(response, router);
// };


// export const getUser = async (id, router) => {
//   const response = await apiClient.get(`/user_management/${id}`);
//   return handleApiResponse(response, router);
// };

// export const loginUser = async (payload, router) => {
//   const response = await apiClient.post("/users/login", payload);
//   return handleApiResponse(response, router);
// };
