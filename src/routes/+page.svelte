<script lang="ts">
	import type { PageProps } from './$types';
	import { Button, Card } from 'flowbite-svelte';
	import { resolve } from '$app/paths';
	import { Heart, Lock, Users, Sparkles } from 'lucide-svelte';
	import anime from '$lib/assets/anime-img.jpg';

	let { data }: PageProps = $props();
</script>

<main class="w-screen min-h-screen flex justify-center bg-[#F5D9D0]/30">
	<!-- Header Section -->
	<div class="flex flex-col w-2/3 my-5">
		<header class="flex justify-between items-center w-full py-4 px-4">
			<div class="flex items-center gap-2">
				<div class="flex items-center justify-center rounded-full w-12 h-12 bg-[#ED8B6D]">
					<Heart class="text-white" fill="white" size={24} />
				</div>
				<h4 class="text-[1.5rem] font-dynapuff text-[#3D3530]">ET-Space</h4>
			</div>

			<nav class="flex gap-2">
				<Button
					href={resolve('/login')}
					class="text-[#3D3530] transition-colors text-sm hover:bg-[#575555]/10 px-2 py-2"
					pill>Log in</Button
				>
				<Button
					href={resolve('/register')}
					class="bg-[#E07856] text-white text-sm hover:bg-[#f15728] px-2 py-2 transition-colors"
					pill>Join us</Button
				>
			</nav>
		</header>

		<!-- Center Section -->
		<div class=" min-h-[65vh] flex flex-row justify-betweengap-4 py-4 px-4">
			<div class="flex flex-col gap-4 w-1/2 py-10">
				<div
					class="flex flex-row gap-4 items-center text-sm font-semibold text-[#3D3530] bg-[#C8E6D7] rounded-4xl px-4 py-2 w-60"
				>
					<Heart size={18} color="#2B5C4D" fill="#2B5C4D" />
					<p>Welcome to ET-Space!</p>
				</div>
				<h1 class="text-6xl font-bold text-[#3D3530] leading-tight font-pt-mono">
					A cozy little corner to talk with your loved ones.
				</h1>
				<p class="text-[#3D3530]/70 text-lg font-pt-mono font-medium">
					ET-Space is a private chat space for you and your friends. No strangers, no noise. Just a
					cozy little corner to talk with your loved ones.
				</p>
				<div class="flex flex-row items-center gap-4">
					<Button
						href={resolve('/register')}
						class="bg-[#ED8B6D] text-white py-2 px-5 transition-colors cursor-pointer"
						pill>Create your Space</Button
					>
					<Button
						href={resolve('/login')}
						class="bg-[#F5D9D0] text-[#3D3530] py-2 px-5 transition-colors cursor-pointer"
						pill>I already have one</Button
					>
				</div>
			</div>

			<div class="flex flex-col gap-4 w-1/2 py-6">
				<img src={anime} alt="anime background" class="w-full rounded-4xl h-[57vh]" />
			</div>
		</div>

		<!-- Card Section -->
		<div class="flex flex-row items-center justify-between w-full gap-4 py-6 px-6">
			<Card class="p-4 sm:p-6 md:p-8 rounded-4xl gap-3 border border-[#E8DDD0] ">
				<div class="flex items-center justify-center rounded-full w-12 h-12 bg-[#F5D9D0]">
					<Lock size={24} class="text-[#3D3530]" />
				</div>
				<h5 class="mb-2 text-[1.25rem] font-bold tracking-tight text-[#3D3530] dark:text-white">
					Private by default
				</h5>
				<p class="leading-tight font-normal text-[#3D3530] dark:text-gray-400">
					Your rooms are just for you and the people you invite. No strangers, no noise.
				</p>
			</Card>
			<Card class="p-4 sm:p-6 md:p-8 rounded-4xl gap-3 border border-[#E8DDD0]">
				<div class="flex items-center justify-center rounded-full w-12 h-12 bg-[#F5D9D0]">
					<Users size={24} class="text-[#3D3530]" />
				</div>
				<h5 class="mb-2 text-[1.25rem] font-bold tracking-tight text-[#3D3530] dark:text-white">
					Cozy little rooms
				</h5>
				<p class="leading-tight font-normal text-[#3D3530] dark:text-gray-400">
					Make a room for your group, share a code, and gather your favorite people.
				</p>
			</Card>
			<Card class="p-4 sm:p-6 md:p-8 rounded-4xl gap-3 border border-[#E8DDD0]">
				<div class="flex items-center justify-center rounded-full w-12 h-12 bg-[#F5D9D0]">
					<Sparkles size={24} class="text-[#3D3530]" />
				</div>
				<h5 class="mb-2 text-[1.25rem] font-bold tracking-tight text-[#3D3530] dark:text-white">
					Made to feel warm
				</h5>
				<p class="leading-tight font-normal text-[#3D3530] dark:text-gray-400">
					Soft colors, gentle bubbles, and a space that actually feels like home.
				</p>
			</Card>
		</div>

		<!-- Footer Section -->
		<div class="flex flex-col items-center justify-center w-full">
			<hr class="border-t border-[#F5D9D0]/70 my-6 w-full" />
			<footer class="flex flex-col items-center justify-center w-full text-center">
				<div class="flex items-center gap-2 py-4">
					<div class="flex items-center justify-center rounded-full w-12 h-12 bg-[#ED8B6D]">
						<Heart class="text-white" fill="white" size={24} />
					</div>
					<h4 class="text-[1.5rem] font-dynapuff text-[#3D3530]">ET-Space</h4>
				</div>
				<p class="text-black/30 text-justify">Made with care. For friends Of ET CLAN.</p>
			</footer>
		</div>
	</div>
</main>
