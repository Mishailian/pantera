import { baseApi } from "@/shared/api/baseApi";
import type { UserDTO } from "../model/user.dto";

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCurrentUser: builder.query<UserDTO, void>({
      query: () => "users/me",
      providesTags: ["Auth", "User"],
    }),
  }),

  overrideExisting: false,
});

export const { useGetCurrentUserQuery } = usersApi;
