import { fetchPublicSite, handleRequest } from "./app.mjs";

export default { fetch: (request, env) => handleRequest(request, env, fetch, fetchPublicSite) };
