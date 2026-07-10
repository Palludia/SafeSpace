import { error, redirect } from '@sveltejs/kit';
import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';
import type { PageServerLoad } from './$types';
import { createServerClient } from '@supabase/ssr';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY } from '$env/static/public';

export const load: PageServerLoad = async ({ params, cookies }) => {
	const supabase = createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
		cookies: {
			getAll: () => cookies.getAll(),
			setAll: () => {}
		}
	});

	const {
		data: { user },
		error: authError
	} = await supabase.auth.getUser();
	if (authError || !user) throw redirect(303, '/login');

	const { room_id } = params;

	// These two don't depend on each other, so run them concurrently
	const [{ data: isMember, error: memberError }, { data: roomDetails }] = await Promise.all([
		supabase
			.from('room_members')
			.select('role')
			.eq('room_id', room_id)
			.eq('user_id', user.id)
			.maybeSingle(),
		supabase.from('rooms').select('room_id, room_name, room_code').eq('room_id', room_id).single()
	]);

	if (memberError || !isMember) {
		throw error(403, 'You do not have permission to access this room.');
	}

	// Messages depend on the membership check passing, so this stays after
	const { data: rawMessages, error: messagesError } = await supabase
		.from('messages')
		.select(
			`
			message_id,
			room_id,
			sender_id,
			content,
			created_at,
			users!messages_sender_id_fkey(
				username,
				display_name,
				effective_display_name,
				avatar_url
			)
			`
		)
		.eq('room_id', room_id)
		.order('created_at', { ascending: false })
		.limit(50);

	if (messagesError) {
		console.error('Loader Messages Error:', messagesError.message);
		return { room: roomDetails, messages: [], user };
	}

	const messages =
		rawMessages
			?.map((msg) => ({
				...msg,
				user_profile: Array.isArray(msg.users) ? msg.users[0] : msg.users
			}))
			.reverse() || [];

	return {
		room: roomDetails,
		messages,
		user
	};
};

export const actions: Actions = {
	sendMessage: async ({ request, params, cookies }) => {
		const supabase = createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
			cookies: {
				getAll: () => cookies.getAll(),
				setAll: (cookieList) => {
					cookieList.forEach(({ name, value, options }) => {
						cookies.set(name, value, { ...options, path: '/' });
					});
				}
			}
		});

		const {
			data: { user }
		} = await supabase.auth.getUser();

		if (!user) return fail(401, { message: 'Unauthorized' });

		const formData = await request.formData();
		const content = formData.get('content')?.toString().trim();
		const { room_id } = params;

		if (!content) return fail(400, { message: 'Message content cannot be empty' });

		const { error: sendError } = await supabase.from('messages').insert({
			room_id,
			sender_id: user.id,
			content
		});

		if (sendError) {
			console.error('Error: ', sendError);
			return fail(500, { message: 'Failed to send message' });
		}

		return { success: true };
	}
};
