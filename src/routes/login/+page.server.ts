import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { createServerClient } from '@supabase/ssr';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY } from '$env/static/public';

export const load: PageServerLoad = async ({ cookies }) => {
	const supabase = createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
		cookies: {
			getAll: () => cookies.getAll(),
			setAll: () => {}
		}
	});

	const {
		data: { user }
	} = await supabase.auth.getUser();

	if (user) {
		throw redirect(303, '/dashboard');
	}

	return {};
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const formData = await request.formData();
		const email = formData.get('email') as string;
		const password = formData.get('password') as string;

		if (!email || !password) {
			return fail(400, {
				error: 'Please provide both email and password.',
				field: 'general'
			});
		}

		const supabase = createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
			cookies: {
				getAll: () => cookies.getAll(),
				setAll: (cookiesToSet) => {
					cookiesToSet.forEach(({ name, value, options }) => {
						cookies.set(name, value, { ...options, path: '/' });
					});
				}
			}
		});
		const { error: authError } = await supabase.auth.signInWithPassword({
			email,
			password
		});

		if (authError) {
			const msg = authError.message.toLowerCase();
			if (msg.includes('invalid login credentials')) {
				return fail(400, {
					error: 'Invalid email or password.',
					field: 'general'
				});
			}

			if (msg.includes('email not confirmed')) {
				return fail(400, {
					error: 'Please verify your email before logging in.',
					field: 'general'
				});
			}

			return fail(400, {
				error: 'An error occurred while trying to log in. Please try again later.',
				field: 'general'
			});
		}
		throw redirect(303, '/dashboard');
	}
};
