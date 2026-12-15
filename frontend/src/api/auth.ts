type LogoutHandler = ()=> void;


let onUnauthorized: LogoutHandler | null= null;
/**
 * registers dependency for apiFetch, passes state setter function to log user out
 * @param fn - pass in function ()=> setter to register functions
 */
export function registerOnUnauthorized (fn: LogoutHandler) {
    onUnauthorized = fn;
};

/**
 * Fetch wrapper for API calls. Logs user out on a 401
 * calls the registered onUnauthorized handler (logs user out), then returns the response
 * @param url API path
 * @param options - same options as fetch; omit for a GET
 */
export async function apiFetch (url: string, options?: RequestInit): Promise<Response> {
    const res = await fetch(url, options)
    if (res.status === 401) {
        onUnauthorized?.();
    }
    return res
};