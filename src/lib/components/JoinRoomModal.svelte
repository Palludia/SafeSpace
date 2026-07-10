<script lang="ts">
	import { enhance, applyAction } from '$app/forms';
	import { X, Key } from 'lucide-svelte';
	import { joinRoomOpen } from '$lib/stores/ui';

	let roomCode = $state('');
	let joining = $state(false);
	let errorMessage = $state('');

	function close() {
		joinRoomOpen.set(false);
		roomCode = '';
		errorMessage = '';
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') close();
	}
</script>

<svelte:window onkeydown={$joinRoomOpen ? handleKeydown : undefined} />

{#if $joinRoomOpen}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4"
	>
		<button
			type="button"
			class="absolute inset-0 w-full h-full cursor-default"
			aria-label="Close join room dialog"
			onclick={close}
		></button>

		<div
			role="dialog"
			aria-modal="true"
			aria-labelledby="join-room-title"
			class="relative bg-[#fffaf7] rounded-3xl border border-[#ED8B6D]/20 shadow-xl w-full max-w-sm p-6"
		>
			<div class="flex items-center justify-between mb-1">
				<div class="flex items-center gap-2">
					<div class="p-1.5 bg-[#FFEAE3] text-[#ED8B6D] rounded-lg">
						<Key size={14} />
					</div>
					<h2 id="join-room-title" class="font-dynapuff font-bold text-[#3D3530] text-base">
						Join a room
					</h2>
				</div>
				<button
					onclick={close}
					class="text-[#3D3530]/40 hover:text-[#3D3530] cursor-pointer"
					aria-label="Close"
				>
					<X size={18} />
				</button>
			</div>
			<p class="text-xs text-[#3D3530]/50 mb-4">
				Got an invite code? Pop it in below to join the space.
			</p>

			<form
				method="POST"
				action="/dashboard?/joinRoom"
				use:enhance={() => {
					joining = true;
					errorMessage = '';
					return async ({ result }) => {
						joining = false;

						if (result.type === 'failure') {
							errorMessage =
								(result.data as { message?: string })?.message ?? 'Something went wrong';
							return;
						}

						// this is what actually performs the redirect/navigation
						await applyAction(result);
					};
				}}
			>
				<input
					name="room_code"
					bind:value={roomCode}
					type="text"
					placeholder="e.g. 81F095"
					required
					maxlength="8"
					class="w-full bg-white border border-[#ED8B6D]/20 rounded-full px-4 py-2.5 text-sm text-[#3D3530] placeholder-[#3D3530]/30 uppercase tracking-wider text-center font-mono focus:outline-none focus:border-[#E07856] focus:ring-1 focus:ring-[#E07856] transition-all"
				/>

				{#if errorMessage}
					<p class="text-xs text-red-500 text-center mt-2">{errorMessage}</p>
				{/if}

				<button
					type="submit"
					disabled={joining || roomCode.length === 0}
					class="w-full mt-4 bg-[#E07856] hover:bg-[#c96343] disabled:opacity-60 text-white text-sm font-medium py-2.5 rounded-full transition-colors cursor-pointer"
				>
					{joining ? 'Joining...' : 'Join room'}
				</button>
			</form>
		</div>
	</div>
{/if}
