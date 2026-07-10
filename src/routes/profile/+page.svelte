<script lang="ts">
	import type { PageProps } from './$types';
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { ArrowLeft, Heart, User, Palette, Lock, Camera, Check } from 'lucide-svelte';

	let { data, form }: PageProps = $props();

	const accentOptions = [
		{ id: 'terracotta', hex: '#E07856' },
		{ id: 'sage', hex: '#7FB069' },
		{ id: 'gold', hex: '#D4A537' },
		{ id: 'rose', hex: '#D9829C' },
		{ id: 'sky', hex: '#6699CC' }
	];

	function makeInitialState() {
		return {
			displayName: data.profile.display_name ?? '',
			accentColor: data.profile.accent_color ?? 'terracotta',
			gentleNotifications: data.profile.gentle_notifications ?? true,
			showOnline: data.profile.show_online ?? true,
			quietHours: data.profile.quiet_hours_enabled ?? false
		};
	}

	const initial = data.profile;

	let displayName = $state(initial.display_name ?? '');
	let accentColor = $state(initial.accent_color ?? 'terracotta');
	let gentleNotifications = $state(initial.gentle_notifications ?? true);
	let showOnline = $state(initial.show_online ?? true);
	let quietHours = $state(initial.quiet_hours_enabled ?? false);
	let currentPassword = $state('');
	let newPassword = $state('');
	let confirmPassword = $state('');

	let avatarUrl = $state(initial.avatar_url);
	let avatarInput: HTMLInputElement;
	let saving = $state(false);
	let uploading = $state(false);

	let initials = $derived((displayName || data.profile.username).slice(0, 2).toUpperCase());
	let currentAccentHex = $derived(
		accentOptions.find((a) => a.id === accentColor)?.hex ?? '#E07856'
	);

	function discardChanges() {
		const initial = makeInitialState();
		displayName = initial.displayName;
		accentColor = initial.accentColor;
		gentleNotifications = initial.gentleNotifications;
		showOnline = initial.showOnline;
		quietHours = initial.quietHours;
		currentPassword = '';
		newPassword = '';
		confirmPassword = '';
	}

	async function handleAvatarChange() {
		const file = avatarInput.files?.[0];
		if (!file) return;

		uploading = true;
		const fd = new FormData();
		fd.append('avatar', file);

		const res = await fetch('?/uploadAvatar', { method: 'POST', body: fd });
		const result = await res.json();

		if (result.type === 'success' && result.data) {
			const parsed = JSON.parse(result.data);
			// SvelteKit action responses come back double-encoded; unwrap avatarUrl
			const match = parsed?.[parsed[0]?.avatarUrl];
			avatarUrl = typeof match === 'string' ? match : avatarUrl;
		}
		uploading = false;
	}
</script>

<div class="min-h-screen w-full bg-[#fffaf7] pb-24">
	<div class="max-w-2xl mx-auto px-6 pt-8">
		<div class="flex items-center justify-between mb-6">
			<a
				href={resolve('/dashboard')}
				class="flex items-center gap-1.5 text-sm text-[#3D3530]/50 hover:text-[#E07856] transition-colors font-medium"
			>
				<ArrowLeft size={15} />
				Back to rooms
			</a>
			<div class="flex items-center justify-center rounded-full w-8 h-8 bg-[#ED8B6D]">
				<Heart class="text-white" fill="white" size={16} />
			</div>
		</div>

		<h1 class="text-[#3D3530] font-dynapuff text-2xl font-bold mb-1">Your little profile</h1>
		<p class="text-sm text-[#3D3530]/50 mb-8">
			Make this corner feel like you. Update your name, photo, and how ET-Space treats you.
		</p>

		<form
			method="POST"
			action="?/updateProfile"
			use:enhance={() => {
				saving = true;
				return async ({ update }) => {
					await update();
					saving = false;
					if (form?.success) {
						currentPassword = '';
						newPassword = '';
						confirmPassword = '';
					}
				};
			}}
			class="flex flex-col gap-4"
		>
			<!-- Avatar + display name -->
			<div
				class="bg-white rounded-3xl border border-[#ED8B6D]/10 shadow-sm p-5 flex items-center gap-4"
			>
				<button
					type="button"
					onclick={() => avatarInput.click()}
					class="relative w-16 h-16 shrink-0 cursor-pointer group"
					aria-label="Change profile photo"
				>
					<div class="w-16 h-16 rounded-full overflow-hidden">
						{#if avatarUrl}
							<img src={avatarUrl} alt="Your avatar" class="w-full h-full object-cover" />
						{:else}
							<div
								class="w-full h-full flex items-center justify-center text-lg font-bold text-white font-dynapuff"
								style="background-color: {currentAccentHex};"
							>
								{initials}
							</div>
						{/if}
					</div>

					<div
						class="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#3D3530] flex items-center justify-center border-2 border-white z-10"
					>
						<Camera size={10} class="text-white" />
					</div>

					{#if uploading}
						<div class="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center">
							<div
								class="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"
							></div>
						</div>
					{/if}
				</button>
				<input
					bind:this={avatarInput}
					onchange={handleAvatarChange}
					type="file"
					accept="image/*"
					class="hidden"
				/>

				<div class="min-w-0">
					<p class="font-dynapuff font-bold text-[#3D3530] text-base truncate">
						{displayName || data.profile.username}
					</p>
					<p class="text-xs text-[#3D3530]/50 truncate">@{data.profile.username}</p>
					<p class="text-[11px] text-[#3D3530]/40 mt-0.5">
						Tap the camera to upload a cozy new photo.
					</p>
				</div>
			</div>

			<!-- Display name -->
			<div class="bg-white rounded-3xl border border-[#ED8B6D]/10 shadow-sm p-5">
				<div class="flex items-center gap-2 mb-3">
					<div class="p-1.5 bg-[#FFEAE3] text-[#ED8B6D] rounded-lg">
						<User size={14} />
					</div>
					<span class="font-bold text-sm text-[#3D3530]">Display name</span>
				</div>
				<p class="text-xs text-[#3D3530]/40 mb-2">How should we call you?</p>
				<input
					name="display_name"
					bind:value={displayName}
					type="text"
					required
					class="w-full bg-[#fffaf7] border border-[#ED8B6D]/20 rounded-full px-4 py-2.5 text-sm text-[#3D3530] focus:outline-none focus:border-[#E07856] focus:ring-1 focus:ring-[#E07856] transition-all"
				/>
			</div>

			<!-- Accent color -->
			<div class="bg-white rounded-3xl border border-[#ED8B6D]/10 shadow-sm p-5">
				<div class="flex items-center gap-2 mb-3">
					<div class="p-1.5 bg-[#FFEAE3] text-[#ED8B6D] rounded-lg">
						<Palette size={14} />
					</div>
					<span class="font-bold text-sm text-[#3D3530]">Your accent color</span>
				</div>
				<p class="text-xs text-[#3D3530]/40 mb-3">Pick the color that feels most like you.</p>
				<input type="hidden" name="accent_color" value={accentColor} />
				<div class="flex items-center gap-3">
					{#each accentOptions as option (option.id)}
						<button
							type="button"
							onclick={() => (accentColor = option.id)}
							aria-label={option.id}
							class="w-9 h-9 rounded-full flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
							style="background-color: {option.hex};"
						>
							{#if accentColor === option.id}
								<Check size={16} class="text-white" />
							{/if}
						</button>
					{/each}
				</div>
			</div>

			<!-- Change password -->
			<div class="bg-white rounded-3xl border border-[#ED8B6D]/10 shadow-sm p-5">
				<div class="flex items-center gap-2 mb-3">
					<div class="p-1.5 bg-[#FFEAE3] text-[#ED8B6D] rounded-lg">
						<Lock size={14} />
					</div>
					<span class="font-bold text-sm text-[#3D3530]">Change password</span>
				</div>
				<div class="flex flex-col gap-3">
					<div>
						<p class="text-xs text-[#3D3530]/40 mb-1.5">Current password</p>
						<input
							name="current_password"
							bind:value={currentPassword}
							type="password"
							autocomplete="current-password"
							class="w-full bg-[#fffaf7] border border-[#ED8B6D]/20 rounded-full px-4 py-2.5 text-sm text-[#3D3530] focus:outline-none focus:border-[#E07856] focus:ring-1 focus:ring-[#E07856] transition-all"
						/>
					</div>
					<div class="grid grid-cols-2 gap-3">
						<div>
							<p class="text-xs text-[#3D3530]/40 mb-1.5">New password</p>
							<input
								name="new_password"
								bind:value={newPassword}
								type="password"
								autocomplete="new-password"
								placeholder="A fresh one"
								class="w-full bg-[#fffaf7] border border-[#ED8B6D]/20 rounded-full px-4 py-2.5 text-sm text-[#3D3530] placeholder-[#3D3530]/30 focus:outline-none focus:border-[#E07856] focus:ring-1 focus:ring-[#E07856] transition-all"
							/>
						</div>
						<div>
							<p class="text-xs text-[#3D3530]/40 mb-1.5">Confirm new</p>
							<input
								name="confirm_password"
								bind:value={confirmPassword}
								type="password"
								autocomplete="new-password"
								placeholder="One more time"
								class="w-full bg-[#fffaf7] border border-[#ED8B6D]/20 rounded-full px-4 py-2.5 text-sm text-[#3D3530] placeholder-[#3D3530]/30 focus:outline-none focus:border-[#E07856] focus:ring-1 focus:ring-[#E07856] transition-all"
							/>
						</div>
					</div>
				</div>
			</div>

			<!-- Comfort settings -->
			<div class="bg-white rounded-3xl border border-[#ED8B6D]/10 shadow-sm p-5">
				<span class="font-bold text-sm text-[#3D3530] block mb-3">Comfort settings</span>

				<div class="flex items-center justify-between py-3 border-b border-[#ED8B6D]/10">
					<div>
						<p class="text-sm font-medium text-[#3D3530]">Gentle notifications</p>
						<p class="text-xs text-[#3D3530]/40">
							Soft nudges instead of loud pings when friends message you.
						</p>
					</div>
					<label class="relative inline-flex items-center cursor-pointer shrink-0 ml-4">
						<input
							type="checkbox"
							name="gentle_notifications"
							bind:checked={gentleNotifications}
							class="sr-only peer"
						/>
						<div
							class="w-10 h-6 bg-[#3D3530]/15 rounded-full peer peer-checked:bg-[#E07856] transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-4"
						></div>
					</label>
				</div>

				<div class="flex items-center justify-between py-3 border-b border-[#ED8B6D]/10">
					<div>
						<p class="text-sm font-medium text-[#3D3530]">Show me as online</p>
						<p class="text-xs text-[#3D3530]/40">
							Let your rooms see the little glow when you're around.
						</p>
					</div>
					<label class="relative inline-flex items-center cursor-pointer shrink-0 ml-4">
						<input
							type="checkbox"
							name="show_online"
							bind:checked={showOnline}
							class="sr-only peer"
						/>
						<div
							class="w-10 h-6 bg-[#3D3530]/15 rounded-full peer peer-checked:bg-[#E07856] transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-4"
						></div>
					</label>
				</div>

				<div class="flex items-center justify-between py-3">
					<div>
						<p class="text-sm font-medium text-[#3D3530]">Cozy quiet hours</p>
						<p class="text-xs text-[#3D3530]/40">
							Pause notifications from 10pm to 8am so you can rest.
						</p>
					</div>
					<label class="relative inline-flex items-center cursor-pointer shrink-0 ml-4">
						<input
							type="checkbox"
							name="quiet_hours_enabled"
							bind:checked={quietHours}
							class="sr-only peer"
						/>
						<div
							class="w-10 h-6 bg-[#3D3530]/15 rounded-full peer peer-checked:bg-[#E07856] transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-4"
						></div>
					</label>
				</div>
			</div>

			{#if form?.message}
				<p class="text-sm text-center {form.success ? 'text-[#7FB069]' : 'text-red-500'}">
					{form.message}
				</p>
			{/if}

			<!-- Sticky action bar -->
			<div
				class="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm border-t border-[#ED8B6D]/10 z-20"
			>
				<div class="max-w-2xl mx-auto px-6 py-4 flex items-center justify-end gap-3">
					<button
						type="button"
						onclick={discardChanges}
						class="text-sm font-medium text-[#3D3530]/50 hover:text-[#3D3530] transition-colors px-4 py-2 cursor-pointer"
					>
						Discard changes
					</button>
					<button
						type="submit"
						disabled={saving}
						class="flex items-center gap-1.5 bg-[#E07856] hover:bg-[#c96343] disabled:opacity-60 text-white text-sm font-medium px-5 py-2.5 rounded-full transition-colors cursor-pointer"
					>
						<Check size={14} />
						{saving ? 'Saving...' : 'Save my changes'}
					</button>
				</div>
			</div>
		</form>
	</div>
</div>
