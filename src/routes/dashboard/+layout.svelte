<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { LayoutProps } from './$types';
	import { resolve } from '$app/paths';
	import { Heart, Sparkles, Key, MessageSquare, LogOut } from 'lucide-svelte';
	import { Button } from 'flowbite-svelte';
	import { joinRoomOpen } from '$lib/stores/ui';
	import JoinRoomModal from '$lib/components/JoinRoomModal.svelte';

	let { data, children }: LayoutProps & { children: Snippet } = $props();

	let profile = $derived(data.profile);
	let displayName = $derived(profile.display_name || profile.username || 'Guest');
	let username = $derived(profile.username || 'unknown');
	let initials = $derived(displayName.slice(0, 2).toUpperCase());
	let rooms = $derived(data.rooms || []);
</script>

<div class="flex flex-row min-h-screen w-full overflow-hidden bg-[#fffaf7]">
	<aside
		class="w-64 h-screen bg-[#ffede3] border-r border-[#ED8B6D]/20 flex flex-col justify-between p-4 shrink-0"
	>
		<div>
			<div class="flex items-center gap-2 px-2 py-4 text-[#3D3530] text-xl">
				<div class="flex items-center justify-center rounded-full w-8 h-8 bg-[#ED8B6D]">
					<Heart class="text-white" fill="white" size={16} />
				</div>
				<a href={resolve('/dashboard')}>
					<span class="font-dynapuff">ET-Space</span>
				</a>
			</div>

			<div class="flex flex-col gap-3 mt-4">
				<form action="/dashboard?/generateRoom" method="POST" class="w-full">
					<div class="relative">
						<Sparkles size={16} class="text-white absolute top-2.5 left-4 z-10" />
						<Button
							type="submit"
							class="bg-[#E07856] hover:bg-[#c96343] text-white text-sm pl-10 pr-4 py-2.5 w-full text-left font-medium cursor-pointer"
							pill>Generate room</Button
						>
					</div>
				</form>
				<div class="relative">
					<Key size={16} class="text-[#3D3530] absolute top-2.5 left-4 z-10" />
					<Button
						onclick={() => joinRoomOpen.set(true)}
						class="bg-[#ffe3df] hover:bg-[#ffd2cc] text-[#3D3530] text-sm pl-10 pr-4 py-2.5 w-full text-left font-medium cursor-pointer"
						pill>Join a room</Button
					>
				</div>
			</div>

			<div class="flex flex-col gap-1 mt-6">
				<p class="text-xs font-bold text-[#3D3530]/50 tracking-wider uppercase px-3 mb-2">
					Your Rooms
				</p>
				{#if rooms.length === 0}
					<p class="text-xs text-[#3D3530]/40 italic px-3 py-2">No rooms joined yet.</p>
				{:else}
					{#each rooms as room (room.room_id)}
						{#if room}
							<a
								href={resolve(`/dashboard/rooms/${room.room_id}`)}
								class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#3D3530] hover:bg-[#ED8B6D]/10 font-medium transition-colors group"
							>
								<div
									class="p-1.5 bg-[#ffede3] text-[#ED8B6D] rounded-lg group-hover:bg-white transition-colors"
								>
									<MessageSquare size={16} />
								</div>
								<span class="truncate text-sm">{room.room_name}</span>
							</a>
						{/if}
					{/each}
				{/if}
			</div>
		</div>

		<a
			href={resolve('/profile')}
			class="group border-t border-[#ED8B6D]/20 pt-4 px-3 w-full flex items-center justify-between mt-auto bg-[#ffede3] select-none cursor-pointer transition-colors hover:bg-[#ED8B6D]/10"
		>
			<div class="flex items-center gap-3 min-w-0 py-1">
				<div
					class="relative w-10 h-10 rounded-full overflow-hidden flex shrink-0 items-center justify-center transition-transform group-hover:scale-105"
				>
					{#if profile.avatar_url}
						<img src={profile.avatar_url} alt={displayName} class="w-full h-full object-cover" />
					{:else}
						<span
							class="flex items-center justify-center w-full h-full text-sm font-bold text-white shadow-inner font-dynapuff"
							style="background-color: oklch(0.74 0.13 35);"
						>
							{initials}
						</span>
					{/if}
					<div
						class="absolute inset-0 rounded-full border border-[#3D3530]/10 mix-blend-darken pointer-events-none"
					></div>
				</div>
				<div class="flex flex-col text-left min-w-0">
					<span class="text-sm text-[#3D3530] font-bold truncate">{displayName}</span>
					<span class="text-xs text-[#3D3530]/60 truncate">@{username}</span>
				</div>
			</div>
			<span
				class="p-2 text-[#3D3530]/60 group-hover:text-[#ED8B6D] transition-colors shrink-0 ml-1"
				aria-hidden="true"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="18"
					height="18"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="lucide lucide-settings"
					><path
						d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.1a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
					/><circle cx="12" cy="12" r="3" /></svg
				>
			</span>
		</a>
	</aside>

	<main class="flex-1 h-screen overflow-y-auto relative">
		<form action="/dashboard?/logout" method="POST" class="absolute top-4 right-6 z-10">
			<button
				type="submit"
				aria-label="Log out"
				class="flex items-center gap-1.5 text-xs font-medium text-[#3D3530]/40 hover:text-[#E07856] bg-white/70 backdrop-blur-sm border border-[#ED8B6D]/10 rounded-full px-3 py-1.5 transition-colors cursor-pointer"
			>
				<LogOut size={13} />
				Log out
			</button>
		</form>

		<JoinRoomModal />

		{@render children()}
	</main>
</div>
