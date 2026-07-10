<script lang="ts">
	import { onMount, onDestroy, tick } from 'svelte';
	import type { PageProps } from './$types';
	import { Users, Send, Smile } from 'lucide-svelte';
	import { enhance } from '$app/forms';
	import { createBrowserClient } from '@supabase/ssr';
	import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY } from '$env/static/public';
	import { SvelteDate } from 'svelte/reactivity';

	type Message = {
		message_id: string;
		room_id: string;
		sender_id: string;
		content: string;
		created_at: string;
		user_profile: {
			username: string;
			display_name: string | null;
			effective_display_name: string;
			avatar_url: string | null;
		} | null;
	};

	let { data }: PageProps = $props();

	let room = $derived(data.room);
	let currentUserId = $derived(data.user?.id);

	let messages = $state<Message[]>(data.messages || []);
	let messageInput = $state('');

	// --- scroll management ---
	let scrollContainer: HTMLDivElement;
	let atBottom = $state(true);
	let isLoadingOlder = $state(false);
	let hasMoreOlder = $state(true);
	let forceScrollNext = $state(false);

	function scrollToBottom(smooth = true) {
		if (!scrollContainer) return;
		scrollContainer.scrollTo({
			top: scrollContainer.scrollHeight,
			behavior: smooth ? 'smooth' : 'auto'
		});
	}

	function handleScroll() {
		if (!scrollContainer) return;
		const distanceFromBottom =
			scrollContainer.scrollHeight - scrollContainer.scrollTop - scrollContainer.clientHeight;
		atBottom = distanceFromBottom < 100;

		// near the top? load older messages
		if (scrollContainer.scrollTop < 100 && !isLoadingOlder && hasMoreOlder) {
			loadOlderMessages();
		}
	}

	// --- timestamp formatting ---
	function formatMessageTime(dateString: string): string {
		const messageDate = new Date(dateString);
		const today = new Date();

		// Strip out hours/minutes to accurately compare calendar days
		const isToday = messageDate.toDateString() === today.toDateString();

		// Optional premium touch: check if it was sent yesterday
		const yesterday = new SvelteDate();
		yesterday.setDate(today.getDate() - 1);
		const isYesterday = messageDate.toDateString() === yesterday.toDateString();

		const timeString = messageDate.toLocaleTimeString([], {
			hour: '2-digit',
			minute: '2-digit'
		});

		if (isToday) {
			return timeString;
		} else if (isYesterday) {
			return `Yesterday, ${timeString}`;
		} else {
			const dateString = messageDate.toLocaleDateString([], {
				month: 'long',
				day: 'numeric'
			});
			return `${dateString}, ${timeString}`; // Outputs like: "July 9, 3:58 PM"
		}
	}

	async function loadOlderMessages() {
		if (messages.length === 0) return;
		isLoadingOlder = true;

		const oldest = messages[0];
		const prevScrollHeight = scrollContainer.scrollHeight;

		const { data: older, error } = await supabase
			.from('messages')
			.select(
				`
				message_id, room_id, sender_id, content, created_at,
				users!messages_sender_id_fkey(username, display_name, effective_display_name)
				`
			)
			.eq('room_id', room?.room_id)
			.lt('created_at', oldest.created_at)
			.order('created_at', { ascending: false })
			.limit(50);

		if (error) {
			console.error('Failed to load older messages:', error.message);
			isLoadingOlder = false;
			return;
		}

		if (!older || older.length === 0) {
			hasMoreOlder = false;
			isLoadingOlder = false;
			return;
		}

		const formatted: Message[] = older
			.map((msg: any) => ({
				...msg,
				user_profile: Array.isArray(msg.users) ? msg.users[0] : msg.users
			}))
			.reverse();

		messages = [...formatted, ...messages];

		// keep the user's viewport pinned to what they were looking at
		await tick();
		scrollContainer.scrollTop = scrollContainer.scrollHeight - prevScrollHeight;

		isLoadingOlder = false;
	}

	// --- realtime ---
	const supabase = createBrowserClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY);
	let channel: ReturnType<typeof supabase.channel>;

	onMount(async () => {
		// make sure the session is hydrated before subscribing, otherwise
		// RLS on the realtime socket can silently drop every event
		await supabase.auth.getSession();

		channel = supabase
			.channel(`room:${room?.room_id}`)
			.on(
				'postgres_changes',
				{
					event: 'INSERT',
					schema: 'public',
					table: 'messages',
					filter: `room_id=eq.${room?.room_id}`
				},
				async (payload) => {
					const newMsg = payload.new as {
						message_id: string;
						room_id: string;
						sender_id: string;
						content: string;
						created_at: string;
					};

					// avoid duplicates if this client already has it somehow
					if (messages.some((m) => m.message_id === newMsg.message_id)) return;

					const { data: profile } = await supabase
						.from('users')
						.select('username, display_name, effective_display_name, avatar_url')
						.eq('user_id', newMsg.sender_id)
						.single();

					const message: Message = { ...newMsg, user_profile: profile };
					messages = [...messages, message];

					await tick();
					if (atBottom || newMsg.sender_id === currentUserId) {
						scrollToBottom();
					}
				}
			)
			.subscribe();

		await tick();
		scrollToBottom(false);
	});

	onDestroy(() => {
		if (channel) supabase.removeChannel(channel);
	});
</script>

<div class="flex flex-col h-screen w-full bg-[#fffaf7]">
	<header
		class="h-20 border-b border-[#ED8B6D]/20 px-6 flex items-center justify-between bg-white/60 backdrop-blur-sm shrink-0"
	>
		<div class="flex flex-row items-center gap-4">
			<div
				class="rounded-2xl bg-[#FFEAE3] h-12 w-12 flex items-center justify-center text-xl shadow-inner"
			>
				🛋️
			</div>
			<div class="flex flex-col text-left">
				<h2 class="text-[#3D3530] font-bold text-base leading-tight">{room?.room_name}</h2>
				<div class="flex items-center gap-1.5 text-xs text-[#3D3530]/50 font-medium mt-0.5">
					<Users size={13} class="text-[#3D3530]/60" />
					<span
						>Invite Code: <span class="font-mono font-bold text-[#E07856] select-all"
							>{room?.room_code}</span
						></span
					>
				</div>
			</div>
		</div>
	</header>

	<div
		bind:this={scrollContainer}
		onscroll={handleScroll}
		class="flex-1 overflow-y-auto p-6 flex flex-col gap-6"
	>
		{#if isLoadingOlder}
			<div class="flex items-center justify-center py-2">
				<span class="text-[11px] text-[#3D3530]/40">Loading older messages...</span>
			</div>
		{/if}

		<div class="flex items-center justify-center my-2">
			<span
				class="text-[11px] font-medium text-[#3D3530]/40 bg-[#FFEAE3]/50 px-4 py-1.5 rounded-full border border-[#ED8B6D]/10"
			>
				This is the start of your time together. Be kind.
			</span>
		</div>

		{#if messages.length === 0}
			<div class="my-auto text-center">
				<p class="text-sm text-[#3D3530]/30 italic">
					This room is completely quiet... say hello! 👋
				</p>
			</div>
		{:else}
			{#each messages as msg (msg.message_id)}
				{@const isMe = msg.sender_id === currentUserId}
				{@const senderName = msg.user_profile?.display_name || msg.user_profile?.username || 'User'}
				{@const userInitials = senderName.slice(0, 2).toUpperCase()}

				<div
					class="flex items-end gap-3 max-w-[75%] {isMe
						? 'self-end flex-row-reverse'
						: 'self-start flex-row'}"
				>
					<div
						class="w-8 h-8 rounded-full flex shrink-0 items-center justify-center text-[11px] font-bold text-white shadow-sm font-dynapuff"
						style="background-color: {isMe ? 'oklch(0.68 0.16 32)' : 'oklch(0.62 0.12 150)'};"
					>
						{#if msg.user_profile?.avatar_url}
							<img
								src={msg.user_profile.avatar_url}
								alt={senderName}
								class="w-full h-full object-cover rounded-full"
							/>
						{:else}
							{userInitials}
						{/if}
					</div>

					<div class="flex flex-col gap-1 {isMe ? 'items-end' : 'items-start'}">
						{#if !isMe}
							<span class="text-xs font-bold text-[#3D3530]/70 ml-1">{senderName}</span>
						{/if}

						<div
							class="px-5 py-3.5 rounded-[22px] text-sm shadow-sm leading-relaxed border text-left
                            {isMe
								? 'bg-[#E07856] border-[#E07856] text-white rounded-br-sm'
								: 'bg-white border-[#ED8B6D]/10 text-[#3D3530] rounded-bl-sm'}"
						>
							{msg.content}
						</div>

						<span class="text-[10px] text-[#3D3530]/40 px-1 mt-0.5">
							{formatMessageTime(msg.created_at)}
						</span>
					</div>
				</div>
			{/each}
		{/if}
	</div>

	<footer class="p-4 bg-[#fffaf7] shrink-0 border-t border-[#ED8B6D]/10">
		<form
			action="?/sendMessage"
			method="POST"
			class="relative flex items-center max-w-5xl mx-auto w-full"
			use:enhance={() => {
				const sentContent = messageInput;
				messageInput = '';
				atBottom = true;
				return async ({ result }) => {
					if (result.type === 'failure') {
						messageInput = sentContent;
					}
					await tick();
					scrollToBottom();
				};
			}}
		>
			<button
				type="button"
				class="absolute left-4 p-1.5 text-[#3D3530]/40 hover:text-[#E07856] transition-colors cursor-pointer"
			>
				<Smile size={20} />
			</button>

			<input
				type="text"
				name="content"
				bind:value={messageInput}
				placeholder="Message #{room?.room_name || 'room'}"
				class="w-full bg-white border border-[#ED8B6D]/20 rounded-full pl-14 pr-14 py-3.5 text-sm text-[#3D3530] placeholder-[#3D3530]/40 focus:outline-none focus:border-[#E07856] focus:ring-1 focus:ring-[#E07856] transition-all shadow-inner"
				required
			/>

			<button
				type="submit"
				class="absolute right-2.5 p-2 bg-[#E07856] hover:bg-[#c96343] text-white rounded-full transition-colors cursor-pointer shadow-sm"
				aria-label="Send Message"
			>
				<Send size={16} fill="white" />
			</button>
		</form>
	</footer>
</div>
