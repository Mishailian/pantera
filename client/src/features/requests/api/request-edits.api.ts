import { baseApi } from "@/shared/api/baseApi";

export interface UpdateRequestCommentInput {
  requestId: number;
  comment: string;
}

export interface UpdateRequestCommentResult {
  success: boolean;
}

export const requestEditsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    updateRequestComment: builder.mutation<
      UpdateRequestCommentResult,
      UpdateRequestCommentInput
    >({
      query: ({ requestId, comment }) => ({
        url: `/api/requests/${requestId}/comment`,
        method: "PATCH",
        body: { comment },
      }),

      invalidatesTags: (_result, error, { requestId }) =>
        error ? [] : [{ type: "Request", id: requestId }, "Requests"],
    }),
  }),

  overrideExisting: false,
});

export const { useUpdateRequestCommentMutation } = requestEditsApi;
