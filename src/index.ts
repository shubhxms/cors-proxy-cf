import { env } from 'process';

const ALLOWED_ORIGINS = (env.ALLOWED_ORIGINS ?? '').split(',');
const HOP_BY_HOP = ['connection', 'keep-alive', 'transfer-encoding', 'te', 'trailer', 'upgrade', 'host'];
const STRIP_RESPONSE = ['server', 'x-powered-by', 'via'];

export default {
	async fetch(request, env, ctx): Promise<Response> {
		// OPTIONS
		if (request.method === 'OPTIONS') {
			return new Response(null, {
				headers: {
					'Access-Control-Allow-Origin': '*',
					'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
					'Access-Control-Allow-Headers': '*',
					'Access-Control-Max-Age': '86400',
				},
			});
		}

		// basic allow-list filtering
		const origin = request.headers.get('Origin');
		if (!origin) {
			return new Response('Origin header not set!', { status: 400 });
		}
		if (!ALLOWED_ORIGINS.includes(origin)) {
			return new Response('Origin is not in the allow-list. This incident will be reported', { status: 403 });
		}

		// extract url
		const url = new URL(request.url);
		const target_raw = url.searchParams.get('url');
		if (!target_raw) {
			return new Response('No URL sent!', { status: 400 });
		}

		let target: URL;
		try {
			target = new URL(target_raw);
		} catch {
			return new Response('The URL appears to be malformed.', { status: 400 });
		}

		// cache check (GET only)
		const cache = caches.default;
		if (request.method === 'GET') {
			const cacheKey = new Request(target.toString(), { method: 'GET' });
			const cached = await cache.match(cacheKey);
			if (cached) return cached;
		}

		// clean headers & fetch data
		const outgoing = new Headers(request.headers);
		for (const h of HOP_BY_HOP) outgoing.delete(h);

		let data_raw;
		try {
			data_raw = await fetch(target, {
				method: request.method,
				headers: outgoing,
				body: request.method !== 'GET' ? request.body : undefined,
			});
		} catch {
			return new Response('The URL could not be fetched.', { status: 500 });
		}

		// build response with cleaned headers
		const new_headers = new Headers(data_raw.headers);
		new_headers.set('Access-Control-Allow-Origin', '*');
		for (const h of STRIP_RESPONSE) new_headers.delete(h);

		const response = new Response(data_raw.body, {
			status: data_raw.status,
			headers: new_headers,
		});

		// cache successful GET responses for 5 minutes
		if (request.method === 'GET' && data_raw.ok) {
			new_headers.set('Cache-Control', 's-maxage=300');
			const cacheKey = new Request(target.toString(), { method: 'GET' });
			ctx.waitUntil(cache.put(cacheKey, response.clone()));
		}

		return response;
	},
} satisfies ExportedHandler<Env>;
