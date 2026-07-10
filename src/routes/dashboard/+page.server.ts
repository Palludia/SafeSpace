import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import { createServerClient } from '@supabase/ssr';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY } from '$env/static/public';
import crypto from 'crypto';

export const actions: Actions = {
	generateRoom: async ({ cookies }) => {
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
		if (!user) throw redirect(303, '/login');

		const roomCode = crypto.randomBytes(3).toString('hex').toUpperCase();
		const username = user.user_metadata?.username || 'User';

		// 1. Create the room
		const { data: newRoom, error: roomError } = await supabase
			.from('rooms')
			.insert({ room_name: `${username}'s Space`, room_code: roomCode, host_id: user.id })
			.select()
			.single();

		// 🚀 Add a console log here temporarily just in case Postgres has an issue!
		if (roomError) {
			console.error('Supabase Rooms Error:', roomError.message);
			return fail(500, { message: 'Failed to create room' });
		}

		// 2. Add the member association record
		const { error: memberError } = await supabase.from('room_members').insert({
			room_id: newRoom.room_id,
			user_id: user.id,
			role: 'admin'
		});

		if (memberError) {
			console.error('Supabase Members Error:', memberError.message);
			// roll back the orphaned room so it doesn't linger unreachable
			await supabase.from('rooms').delete().eq('room_id', newRoom.room_id);
			return fail(500, { message: 'Failed to join generated room' });
		}

		throw redirect(303, `/dashboard/rooms/${newRoom.room_id}`);
	},

	joinRoom: async ({ request, cookies }) => {
		const supabase = createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
			cookies: {
				getAll: () => cookies.getAll(),
				setAll: (cookieList) =>
					cookieList.forEach(({ name, value, options }) =>
						cookies.set(name, value, { ...options, path: '/' })
					)
			}
		});

		const {
			data: { user }
		} = await supabase.auth.getUser();
		if (!user) return fail(401, { message: 'Unauthorized' });

		const formData = await request.formData();
		const roomCode = formData.get('room_code')?.toString().trim().toUpperCase();
		if (!roomCode) return fail(400, { message: 'Enter a room code' });

		type RoomLookup = { room_id: string; room_name: string };

		const { data: rows, error: lookupError } = await supabase.rpc('get_room_by_code', {
			code: roomCode
		});

		const room = (rows?.[0] ?? null) as RoomLookup | null;

		if (lookupError || !room) {
			console.error('Erorr: ', lookupError);
			return fail(404, { message: 'No room found with that code' });
		}

		const { data: existing } = await supabase
			.from('room_members')
			.select('room_id')
			.eq('room_id', room.room_id)
			.eq('user_id', user.id)
			.maybeSingle();

		if (existing) {
			throw redirect(303, `/dashboard/rooms/${room.room_id}`);
		}

		const { error: joinError } = await supabase.from('room_members').insert({
			room_id: room.room_id,
			user_id: user.id,
			role: 'member'
		});

		if (joinError) {
			console.error('Join room error:', joinError.message);
			return fail(500, { message: 'Failed to join room' });
		}

		throw redirect(303, `/dashboard/rooms/${room.room_id}`);
	},

	logout: async ({ cookies }) => {
		const supabase = createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
			cookies: {
				getAll: () => cookies.getAll(),
				setAll: (cookieList) =>
					cookieList.forEach(({ name, value, options }) =>
						cookies.set(name, value, { ...options, path: '/' })
					)
			}
		});

		await supabase.auth.signOut();
		throw redirect(303, '/login');
	}
};
