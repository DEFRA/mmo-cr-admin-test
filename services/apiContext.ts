/**
 * Shared settings for API request contexts: the bearer token header and a context factory used by the
 * `api` project config and API service clients.
 *
 * @author Randhir Patel
 * @since 2026-12-15
 */
import { type APIRequest, type APIRequestContext } from '@playwright/test';

export const apiAuthHeaders = (): Record<string, string> => {
  const apiToken = process.env.ADMIN_API_TOKEN || process.env.API_TOKEN;
  return apiToken ? { Authorization: `Bearer ${apiToken}` } : {};
};

export const createApiContext = (requestFactory: APIRequest, baseURL: string): Promise<APIRequestContext> =>
  requestFactory.newContext({ baseURL, ignoreHTTPSErrors: true, extraHTTPHeaders: apiAuthHeaders() });
