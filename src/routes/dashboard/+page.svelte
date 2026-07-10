<script lang="ts">
	import type { PageProps } from './$types';
	import { Button } from 'flowbite-svelte';
	import { Sparkles, Key, MessageCircleHeart } from 'lucide-svelte';
	import { resolve } from '$app/paths';
	import { joinRoomOpen } from '$lib/stores/ui';

	let { data }: PageProps = $props();
	const displayName = $derived(data.user?.user_metadata?.display_name || 'Guest');
</script>

<main class="bg-[#fff9f1] flex flex-row">
	<div class="flex flex-col gap-6 w-full min-h-screen items-center justify-center p-6 bg-[#fffaf7]">
		<div class="w-20 h-20 rounded-full bg-[#FFEAE3] flex items-center justify-center mb-2">
			<MessageCircleHeart size={40} class="text-[#54473F]" />
		</div>

		<h1 class="font-dynapuff text-[#3D3530] text-4xl font-bold tracking-tight">
			Welcome home, {displayName}
		</h1>

		<p class="text-center text-[#3D3530]/70 max-w-[440px] text-base leading-relaxed">
			Pick a room from the sidebar to jump back into the conversation, or start somewhere new. Your
			people are waiting.
		</p>

		<div class="flex flex-row gap-4 mt-2">
			<form action="/dashboard?/generateRoom" method="POST">
				<div class="relative w-48">
					<Sparkles size={16} class="text-white absolute top-4 left-5 z-10 pointer-events-none" />
					<Button
						type="submit"
						class="bg-[#E07856] hover:bg-[#c96343] cursor-pointer text-white text-sm pl-11 pr-4 py-3.5 transition-colors w-full text-center font-medium shadow-sm"
						pill
					>
						Generate room
					</Button>
				</div>
			</form>
			<div class="relative w-48">
				<Key size={16} class="text-[#3D3530] absolute top-4 left-5 z-10 pointer-events-none" />
				<Button
					onclick={() => joinRoomOpen.set(true)}
					class="bg-[#ffe3df] hover:bg-[#ffd2cc] cursor-pointer text-[#3D3530] text-sm pl-11 pr-4 py-3.5 transition-colors w-full text-center font-medium shadow-sm"
					pill
				>
					Join with a code
				</Button>
			</div>
		</div>

		<p class="text-xs text-[#3D3530]/50 mt-4">
			Need to tidy up your profile?
			<a href={resolve('/profile')} class="text-[#E07856] hover:underline font-medium ml-1"
				>Visit your profile</a
			>
		</p>
	</div>
</main>
