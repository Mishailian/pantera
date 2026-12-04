import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";

import { baseApi } from "@/shared/api/baseApi";

export interface RoleRequestsCountDTO {
  count: number;
}

const bffQuery = fetchBaseQuery({
  baseUrl: "/",
  credentials: "same-origin",
});

export const roleRequestsCountApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPendingRoleRequestsCount: builder.query<RoleRequestsCountDTO, void>({
      async queryFn(_arg, api, extraOptions) {
        const response = await bffQuery(
          {
            url: "api/role-requests/count",
            method: "GET",
          },
          api,
          extraOptions,
        );

        if (response.error) {
          return { error: response.error };
        }

        return {
          data: response.data as RoleRequestsCountDTO,
        };
      },

      providesTags: ["RoleRequests"],

      // Обновление каждые 30 секунд.
      // Это polling, не перезагрузка страницы.
      keepUnusedDataFor: 60,
    }),
  }),

  overrideExisting: false,
});

export const { useGetPendingRoleRequestsCountQuery } = roleRequestsCountApi;
