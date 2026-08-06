/**
 * Thin fetch wrapper for the JSON API.
 *
 * - Always sends/receives JSON.
 * - Surfaces a parsed body plus `ok`/`status` so callers don't repeat
 *   `res.json().catch(...)` everywhere.
 * - Broadcasts an `unauthorized` event on 401 so the auth layer can log the
 *   user out when their session has expired.
 */

export type ApiResponse<T = any> = {
	ok: boolean
	status: number
	data: T
}

export async function api<T = any>(
	path: string,
	init: RequestInit = {}
): Promise<ApiResponse<T>> {
	let res: Response
	try {
		res = await fetch(path, {
			credentials: 'include',
			headers:
				init.body != null
					? {
							'Content-Type': 'application/json; charset=utf-8',
							...(init.headers ?? {})
						}
					: init.headers,
			...init
		})
	} catch {
		// Network failure — normalise into a fake 0-status response.
		return { ok: false, status: 0, data: {} as T }
	}

	const data = (await res.json().catch(() => ({}))) as T

	if (res.status === 401) {
		window.dispatchEvent(new CustomEvent('app:unauthorized'))
	}

	return { ok: res.ok, status: res.status, data }
}
