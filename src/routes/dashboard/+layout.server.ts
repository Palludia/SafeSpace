import { redirect } from '@sveltejs/kit';
import { createServerClient } from '@supabase/ssr';
import type { LayoutServerLoad } from './$types';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY } from '$env/static/public';

export const load: LayoutServerLoad = async ({ cookies }) => {
	const supabase = createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
		cookies: {
			getAll: () => cookies.getAll(),
			setAll: () => {}
		}
	});

	const {
		data: { user },
		error
	} = await supabase.auth.getUser();

	if (error || !user) {
		throw redirect(303, '/login');
	}

	const { data: memberRooms, error: dbError } = await supabase
		.from('room_members')
		.select(
			`
		room_id,
		rooms(
			room_id,
			room_name,
			room_code)
		`
		)
		.eq('user_id', user.id);

	if (dbError) {
		console.error('Database fetching error:', dbError.message);
	}

	const { data: profile } = await supabase
		.from('users')
		.select('username, display_name, avatar_url, accent_color')
		.eq('user_id', user.id)
		.single();

	const rooms =
		memberRooms
			?.map((item) => (Array.isArray(item.rooms) ? item.rooms[0] : item.rooms))
			.filter(Boolean) || [];

	return {
		user,
		profile: profile ?? {
			username: user.user_metadata?.username ?? 'unknown',
			display_name: '',
			avatar_url: null,
			accent_color: 'terracotta'
		},
		rooms
	};
};
