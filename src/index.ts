const allow_list = ['https://shubhxms.github.io', 'http://localhost:8787'];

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
			return new Response('Origin header not set!');
		}
		if (!allow_list.includes(origin)) {
			return new Response('Origin is not in the allow-list. This incident will be reported');
		}

		// extract url
		const url = new URL(request.url);
		const target_raw = url.searchParams.get('url');
		if (!target_raw) {
			return new Response('No URL sent!');
		}
		const target = new URL(target_raw);

		// fetch data
		const data_raw = await fetch(target);
		const new_headers = new Headers(data_raw.headers);
		new_headers.set('Access-Control-Allow-Origin', '*');

		return new Response(data_raw.body, {
			status: data_raw.status,
			headers: new_headers,
		});
	},
} satisfies ExportedHandler<Env>;
