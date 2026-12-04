import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: fetchBaseQuery({
    baseUrl: "/api/backend/v1/",
    credentials: "same-origin",
  }),

  tagTypes: [
    "Auth",
    "Users",
    "User",
    "Roles",
    "RoleRequests",
    "Requests",
    "Request",
    "ProfileHistory",
    "Templates",
  ],

  refetchOnFocus: true,
  refetchOnReconnect: true,

  endpoints: () => ({}),
});
