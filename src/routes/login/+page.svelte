<script lang="ts">
	import type { PageProps } from './$types';
	import { Heart, Lock, Mail } from 'lucide-svelte';
	import { Input, Label, Button } from 'flowbite-svelte';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';

	// 🚀 1. Bind 'form' here so we can see server error states
	let { data, form }: PageProps & { form: any } = $props();

	let email = $state('');
	let password = $state('');
	let loading = $state(false);
</script>

<main>
	<div
		class="flex flex-col items-center w-screen justify-center min-h-screen gap-2 bg-[#F5D9D0]/30 py-8"
	>
		<div class="flex flex-col items-center gap-4 w-full max-w-lg">
			<div class="flex flex-row gap-4 items-center py-4 px-2">
				<div class="flex items-center justify-center rounded-full w-12 h-12 bg-[#ED8B6D]">
					<Heart class="text-white" fill="white" size={24} />
				</div>
				<a href={resolve('/')}>
					<h4 class="text-[1.5rem] font-dynapuff text-[#3D3530]">ET-Space</h4>
				</a>
			</div>

			<form
				method="POST"
				use:enhance={() => {
					loading = true;
					return async ({ update }) => {
						loading = false;
						await update();
					};
				}}
				class="bg-white border border-[#ED8B6D]/30 w-full rounded-[3rem] p-6 shadow-sm"
			>
				<div class="flex flex-col items-center justify-center gap-2 text-center pb-6">
					<h3 class="text-[#3D3530] text-2xl font-bold font-dynapuff">Welcome back</h3>
					<p class="text-[#3D3530]/70 text-sm">
						We saved your seat. Sign in to pick up right where you left off.
					</p>
				</div>

				{#if form?.error}
					<div
						class="mx-4 mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-200"
					>
						{form.error}
					</div>
				{/if}

				<div class="flex flex-col gap-2 py-2 px-4">
					<Label for="email" class="text-[#3D3530] px-4">Email</Label>
					<div class="relative w-full">
						<Mail class="absolute left-4 top-3 text-[#3D3530] z-1" size={18} />
						<Input
							id="email"
							name="email"
							type="email"
							bind:value={email}
							placeholder="you@example.com"
							required
							class="pl-12 rounded-[3rem] font-medium placeholder:text-black/50 border border-[#F5D9D0] focus:border-[#E07856]"
						/>
					</div>
				</div>

				<div class="flex flex-col gap-2 py-2 px-4">
					<Label for="password" class="text-[#3D3530] px-4">Password</Label>
					<div class="relative w-full">
						<Lock class="absolute left-4 top-3 text-[#3D3530] z-1" size={18} />
						<Input
							id="password"
							name="password"
							type="password"
							bind:value={password}
							placeholder="••••••••"
							required
							class="pl-12 rounded-[3rem] font-medium placeholder:text-black/50 border border-[#F5D9D0] focus:border-[#E07856]"
						/>
					</div>
				</div>

				<div class="flex items-center justify-center py-4">
					<Button
						type="submit"
						disabled={loading}
						class="bg-[#ED8B6D] hover:bg-[#E07856] text-white py-3 px-2 w-9/10 transition-colors cursor-pointer disabled:bg-neutral-300 disabled:cursor-not-allowed"
						pill
					>
						{loading ? 'Signing in...' : 'Come on in'}
					</Button>
				</div>
			</form>

			<p class="text-[#3D3530]/70 text-sm mt-2">
				New here?
				<a href={resolve('/register')}>
					<span
						class="text-[#ED8B6D] font-semibold cursor-pointer hover:text-[#E07856] transition-colors"
					>
						Create an account
					</span>
				</a>
			</p>
		</div>
	</div>
</main>
