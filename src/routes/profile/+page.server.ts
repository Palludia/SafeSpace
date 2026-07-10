import { fail, redirect } from '@sveltejs/kit';
import { createServerClient } from '@supabase/ssr';
import type { PageServerLoad, Actions } from './$types';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY } from '$env/static/public';

export const load: PageServerLoad = async ({ cookies }) => {
	const supabase = createServerClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
		cookies: { getAll: () => cookies.getAll(), setAll: () => {} }
	});

	const {
		data: { user },
		error: authError
	} = await supabase.auth.getUser();
	if (authError || !user) throw redirect(303, '/login');

	const { data: profile, error: profileError } = await supabase
		.from('users')
		.select(
			'username, display_name, avatar_url, accent_color, gentle_notifications, show_online, quiet_hours_enabled'
		)
		.eq('user_id', user.id)
		.single();

	if (profileError) {
		console.error('Profile load error:', profileError.message);
	}

	return {
		profile: profile ?? {
			username: user.user_metadata?.username ?? 'unknown',
			display_name: user.user_metadata?.display_name ?? '',
			avatar_url: null,
			accent_color: 'terracotta',
			gentle_notifications: true,
			show_online: true,
			quiet_hours_enabled: false
		}
	};
};

export const actions: Actions = {
	updateProfile: async ({ request, cookies }) => {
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
		const displayName = formData.get('display_name')?.toString().trim();
		const accentColor = formData.get('accent_color')?.toString();
		const gentleNotifications = formData.get('gentle_notifications') === 'on';
		const showOnline = formData.get('show_online') === 'on';
		const quietHours = formData.get('quiet_hours_enabled') === 'on';
		const currentPassword = formData.get('current_password')?.toString();
		const newPassword = formData.get('new_password')?.toString();
		const confirmPassword = formData.get('confirm_password')?.toString();

		if (!displayName) return fail(400, { message: 'Display name cannot be empty' });

		// only touch password if any of the three fields were filled in
		if (currentPassword || newPassword || confirmPassword) {
			if (!currentPassword || !newPassword || !confirmPassword) {
				return fail(400, { message: 'Fill in all three password fields to change your password' });
			}
			if (newPassword !== confirmPassword) {
				return fail(400, { message: 'New passwords do not match' });
			}
			if (newPassword.length < 8) {
				return fail(400, { message: 'New password must be at least 8 characters' });
			}

			// re-authenticate to confirm they know the current password
			const { error: verifyError } = await supabase.auth.signInWithPassword({
				email: user.email!,
				password: currentPassword
			});
			if (verifyError) {
				return fail(400, { message: 'Current password is incorrect' });
			}

			const { error: passwordError } = await supabase.auth.updateUser({ password: newPassword });
			if (passwordError) {
				console.error('Password update error:', passwordError.message);
				return fail(500, { message: 'Failed to update password' });
			}
		}

		const { error: updateError } = await supabase
			.from('users')
			.update({
				display_name: displayName,
				accent_color: accentColor,
				gentle_notifications: gentleNotifications,
				show_online: showOnline,
				quiet_hours_enabled: quietHours
			})
			.eq('user_id', user.id);

		if (updateError) {
			console.error('Profile update error:', updateError.message);
			return fail(500, { message: 'Failed to save changes' });
		}

		return { success: true };
	},

	uploadAvatar: async ({ request, cookies }) => {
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
		const file = formData.get('avatar') as File;
		if (!file || file.size === 0) return fail(400, { message: 'No photo selected' });

		const ext = file.name.split('.').pop();
		const path = `${user.id}/avatar.${ext}`;

		const { error: uploadError } = await supabase.storage
			.from('avatars')
			.upload(path, file, { upsert: true });

		if (uploadError) {
			console.error('Avatar upload error:', uploadError.message);
			return fail(500, { message: 'Failed to upload photo' });
		}

		const { data: publicUrlData } = supabase.storage.from('avatars').getPublicUrl(path);
		// cache-bust so the new photo shows immediately
		const avatarUrl = `${publicUrlData.publicUrl}?t=${Date.now()}`;

		const { error: updateError } = await supabase
			.from('users')
			.update({ avatar_url: avatarUrl })
			.eq('user_id', user.id);

		if (updateError) {
			console.error('Avatar url update error:', updateError.message);
			return fail(500, { message: 'Failed to save photo' });
		}

		return { success: true, avatarUrl };
	}
};
