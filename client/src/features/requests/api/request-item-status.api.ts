import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";

import { baseApi } from "@/shared/api/baseApi";
import type { RequestItemDTO } from "../model/request.dto";

interface ChangeItemStatusInput {
  itemId: number;
  requestId: number;
  workStatus: string;
}

const writeQuery = fetchBaseQuery({
  baseUrl: "/",
  credentials: "same-origin",
});

export const requestItemStatusApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    changeRequestItemStatus: builder.mutation<
      RequestItemDTO,
      ChangeItemStatusInput
    >({
      async queryFn({ itemId, workStatus }, api, extraOptions) {
        const response = await writeQuery(
          {
            url: `api/requests/items/${itemId}/status`,
            method: "PATCH",
            body: {
              work_status: workStatus,
            },
          },
          api,
          extraOptions,
        );

        if (response.error) {
          return {
            error: response.error,
          };
        }

        return {
          data: response.data as RequestItemDTO,
        };
      },

      invalidatesTags: (_result, error) =>
        error ? [] : ["Request", "Requests"],
    }),
  }),

  overrideExisting: false,
});

export const { useChangeRequestItemStatusMutation } = requestItemStatusApi;
