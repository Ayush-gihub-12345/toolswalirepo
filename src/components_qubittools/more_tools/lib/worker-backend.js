import { serverCall } from "./server-call";

/** One YouTube lookup, made by our server so the API key stays there. Returns { ok, status, data }. */
export const callWorkerBackend = (tool, endpoint = "default", params = {}) => serverCall("/api/qubit/youtube", { tool, endpoint, params });
