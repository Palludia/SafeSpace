// src/routes/register/+page.server.ts
import type { Actions } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { createServerClient } from '@supabase/ssr';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY } from '$env/static/public';

export const load = async ({ cookies }) => {
	const supabase = createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
		cookies: {
			getAll: () => cookies.getAll(),
			setAll: () => {}
		}
	});

	const {data: {user}} = await supabase.auth.getUser();

	if(user) {
		throw redirect(303, '/dashboard');
	}

	return {};
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const formData = await request.formData();
		const username = formData.get('username') as string;
		const displayName = (formData.get('displayName') as string) || username;
		const email = formData.get('email') as string;
		const password = formData.get('password') as string;
		const confirmPassword = formData.get('confirmPassword') as string;

		if (!username || username.length < 3) {
			return fail(400, {
				error: 'Username must be at least 3 characters long.',
				field: 'username'
			});
		}

		if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			return fail(400, {
				error: 'Please enter a valid email address.',
				field: 'email'
			});
		}

		if (!password || password.length < 6) {
			return fail(400, {
				error: 'Password must be at least 6 characters long',
				field: 'password'
			});
		}

		if (confirmPassword !== password) {
			return fail(400, {
				error: 'Passwords do not match',
				field: 'confirmPassword'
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

		// Create auth user
		const { error: authError } = await supabase.auth.signUp({
			email,
			password,
			options: {
				data: {
					username: username,
					display_name: displayName || username
				}
			}
		});
		if (authError) {
			const msg = authError.message.toLowerCase();
			console.error('Auth signup error:', authError.message);

			// Check for email existence caught by Supabase Auth itself
			if (msg.includes('already registered') || msg.includes('email_exists')) {
				return fail(400, {
					error: 'This email is already registered. Please login instead.',
					field: 'email'
				});
			}

			// THE CATCH: If the database trigger rejects the username,
			// Supabase returns an empty stringified object '{}' or a database error string.
			if (
				msg === '{}' ||
				msg.includes('database error') ||
				msg.includes('saving new user') ||
				msg.includes('username')
			) {
				return fail(400, {
					error: 'Username is already taken. Please choose another one.',
					field: 'username'
				});
			}

			// Rate limits
			if (msg.includes('rate limit')) {
				return fail(400, {
					error: 'Too many registration attempts. Please wait a few minutes and try again.',
					field: 'general'
				});
			}

			// Invalid email formats
			if (msg.includes('invalid')) {
				return fail(400, {
					error: 'Your email address appears to be invalid. Please check and try again.',
					field: 'email'
				});
			}

			// Clean Fallback: Never pass raw backend noise or "{}" to the user template
			return fail(400, {
				error: 'Registration failed. Please check your details and try again.',
				field: 'general'
			});
		}
		// Success!
		return { success: true };
	}
};
