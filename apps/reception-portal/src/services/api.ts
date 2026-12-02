import { ApiClient } from "@medi-care/api-client";
import { getToken } from "@medi-care/auth";

export const api = new ApiClient(getToken);

export const API_BASE = "/api";
