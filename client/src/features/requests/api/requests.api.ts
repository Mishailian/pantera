import { baseApi } from "@/shared/api/baseApi";

import type {
  RequestDTO,
  RequestStatus,
  RequestDepartment,
  RequestsPageDTO,
} from "../model/request.dto";

export interface GetRequestsParams {
  page: number;
  status: RequestStatus;

  per_page?: number;
  sort?: "asc" | "desc";

  department?: RequestDepartment;
  assigned_to_id?: number;

  search?: string;
  search_field?: "created_by" | "assigned_to" | "request_id";
}

export const requestsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getRequests: builder.query<RequestsPageDTO, GetRequestsParams>({
      query: (params) => ({
        url: "requests/",
        params: {
          page: params.page,
          per_page: params.per_page ?? 15,
          status: params.status,
          sort: params.sort ?? "desc",
          department: params.department ?? "supply",

          ...(params.assigned_to_id !== undefined
            ? {
                assigned_to_id: params.assigned_to_id,
              }
            : {}),

          ...(params.search
            ? {
                search: params.search,
                search_field: params.search_field ?? "created_by",
              }
            : {}),
        },
      }),

      providesTags: ["Requests"],
    }),

    getRequest: builder.query<RequestDTO, number>({
      query: (id) => `requests/${id}`,

      providesTags: (_result, _error, id) => [{ type: "Request", id }],
    }),
  }),

  overrideExisting: false,
});

export const { useGetRequestsQuery, useGetRequestQuery } = requestsApi;
