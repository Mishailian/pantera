import { baseApi } from "@/shared/api/baseApi";

export interface LoginRequest {
  number: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: unknown;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (body) => ({
        url: "auth/login",
        method: "POST",
        body,
      }),

      invalidatesTags: ["Auth", "User"],
    }),
  }),
});

export const { useLoginMutation } = authApi;
