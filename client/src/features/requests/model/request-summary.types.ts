import type { RequestDTO, RequestStatus as Status } from "./request.dto";

import type { UserMinDTO } from "@/features/users/model/user.dto";

export type RequestStatus = Status;

export type RequestUserSummary = UserMinDTO;

export type RequestItemSummary = RequestDTO["items"][number];

export type RequestSummary = RequestDTO;
