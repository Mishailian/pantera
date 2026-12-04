import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { baseApi } from "@/shared/api/baseApi";
import type { UserMinDTO } from "@/features/users/model/user.dto";

export interface RoleRequestDTO {
  id: number;
  user_id: number;
  user: UserMinDTO | null;
  requested_role: string;
  status: "pending" | "approved" | "rejected";
  request_type: "registration" | "role_change" | string;
  created_at: string | null;
  created_at_formatted: string | null;
  reviewed_by_id: number | null;
  reviewed_at: string | null;
  reviewed_at_formatted: string | null;
}

export type ReviewAction = "approve" | "reject";

const bffQuery = fetchBaseQuery({
  baseUrl: "/",
  credentials: "same-origin",
});

export const roleRequestsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPendingRoleRequests: builder.query<RoleRequestDTO[], void>({
      async queryFn(_arg, api, extraOptions) {
        const response = await bffQuery(
          {
            url: "api/role-requests",
            method: "GET",
          },
          api,
          extraOptions,
        );

        if (response.error) {
          return { error: response.error };
        }

        return {
          data: response.data as RoleRequestDTO[],
        };
      },
      providesTags: ["RoleRequests"],
    }),

    reviewRoleRequest: builder.mutation<
      RoleRequestDTO,
      { requestId: number; action: ReviewAction }
    >({
      async queryFn({ requestId, action }, api, extraOptions) {
        const response = await bffQuery(
          {
            url: `api/role-requests/${requestId}`,
            method: "PATCH",
            body: { action },
          },
          api,
          extraOptions,
        );

        if (response.error) {
          return { error: response.error };
        }

        return {
          data: response.data as RoleRequestDTO,
        };
      },

      invalidatesTags: (result, error) =>
        error ? [] : ["RoleRequests", "Users"],
    }),
  }),

  overrideExisting: false,
});

export const { useGetPendingRoleRequestsQuery, useReviewRoleRequestMutation } =
  roleRequestsApi;
