import { baseApi } from "@/shared/api/baseApi";

export interface StatusMeta {
  label: string;
  tone: string;
}

export interface RequestCatalogDTO {
  request_statuses: Record<string, StatusMeta>;
  item_statuses: Record<string, StatusMeta>;
  departments: Record<string, { label: string }>;
}

export const requestCatalogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getRequestCatalog: builder.query<RequestCatalogDTO, void>({
      query: () => "requests/catalog",
      keepUnusedDataFor: 3600,
    }),
  }),
  overrideExisting: false,
});

export const { useGetRequestCatalogQuery } = requestCatalogApi;
