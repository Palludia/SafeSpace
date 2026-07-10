import { createSupabaseServerClient } from '$lib/supabase/server';
import type { Handle } from '@sveltejs/kit';
import { redirect } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.supabase = createSupabaseServerClient(event.cookies);

	// HELPER FUNCTION TO GET SESSION AND USER SAFELY
	event.locals.safeGetSession = async () => {
		const {
			data: { user },
			error: userError
		} = await event.locals.supabase.auth.getUser();
		if (userError || !user) {
			return { session: null, user: null };
		}
		const {
			data: { session }
		} = await event.locals.supabase.auth.getSession();
		return { session, user };
	};

	const { session, user } = await event.locals.safeGetSession();
	event.locals.session = session;
	event.locals.user = user;

	if (!session && event.url.pathname.match(/^\/(dashboard|profile)/)) {
		throw redirect(303, '/login?returnUrl=' + encodeURIComponent(event.url.pathname));
	}

	return resolve(event, {
		filterSerializedResponseHeaders(name) {
			return name === 'content-range' || name === 'x-supabase-api-version';
		}
	});
};
