<script lang="ts">
	import '../app.css';
	import Icon from '$lib/components/Icon.svelte';
	
	let { children } = $props();

	interface NavItem {
		icon: string;
		label: string;
		href: string;
		active?: boolean;
	}

	const navItems: NavItem[] = [
		{ icon: 'browse', label: 'Browse', href: '/', active: false },
		{ icon: 'auth', label: 'Authentication', href: '/auth', active: true },
		{ icon: 'install', label: 'Installation', href: '/install', active: false },
		{ icon: 'storage', label: 'Storage & Caching', href: '/storage', active: false },
		{ icon: 'admin', label: 'Administration', href: '/admin', active: false },
		{ icon: 'groups', label: 'Groups', href: '/groups', active: false },
		{ icon: 'users', label: 'Users', href: '/users', active: false },
		{ icon: 'utilities', label: 'Utilities', href: '/utilities', active: false },
		{ icon: 'analytics', label: 'Analytics', href: '/analytics', active: false },
		{ icon: 'logging', label: 'Logging', href: '/logging', active: false },
		{ icon: 'theming', label: 'Theming', href: '/theming', active: false },
		{ icon: 'localization', label: 'Localization', href: '/localization', active: false },
		{ icon: 'rendering', label: 'Rendering Pipeline', href: '/rendering', active: false },
		{ icon: 'search', label: 'Search Engine', href: '/search', active: false },
		{ icon: 'sync', label: 'Sync', href: '/sync', active: false },
		{ icon: 'api', label: 'API Docs', href: '/api', active: false },
		{ icon: 'assets', label: 'Assets', href: '/assets', active: false },
		{ icon: 'graphql', label: 'GraphQL Reference', href: '/graphql', active: false },
		{ icon: 'modules', label: 'Modules', href: '/modules', active: false }
	];

	let sidebarOpen = $state(false);
	const sidebarClasses = () =>
		`fixed inset-y-0 left-0 z-50 w-64 bg-wiki-sidebar transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`;
</script>

<div class="min-h-screen bg-wiki-content flex">
	<!-- Sidebar -->
	<div class={sidebarClasses()}>
		<div class="flex flex-col h-full">
			<!-- Header -->
			<div class="flex items-center justify-between p-4 border-b border-wiki-sidebar-dark">
				<div class="flex items-center">
					<div class="w-16 h-16 rounded-md flex items-center justify-center mr-3">
						<img src="/white_crab.png" alt="DocFlow Logo" class="w-16 h-16" />
					</div>
					<span class="text-white font-semibold text-lg">DocFlow</span>
				</div>
				<button 
					onclick={() => (sidebarOpen = false)}
					class="lg:hidden text-white hover:text-white/80"
					aria-label="Close sidebar"
					type="button"
				>
					<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
					</svg>
				</button>
			</div>

			<!-- Search -->
			<div class="p-4">
				<div class="relative">
					<input 
						type="text" 
						placeholder="Search..." 
						class="w-full bg-wiki-sidebar-dark text-white placeholder-white/60 px-3 py-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-wiki-sidebar-light"
					/>
					<svg class="absolute right-3 top-2.5 w-4 h-4 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
					</svg>
				</div>
			</div>

			<!-- Navigation -->
			<nav class="flex-1 overflow-y-auto pb-4">
				{#each navItems as item}
					<a 
						href={item.href} 
						class="sidebar-nav-item {item.active ? 'active' : ''}"
					>
						<Icon name={item.icon} class="sidebar-nav-icon" />
						{item.label}
					</a>
				{/each}
			</nav>

			<!-- Footer -->
			<div class="p-4 border-t border-wiki-sidebar-dark">
				<div class="text-xs text-white/60">
					© 2025 DocFlow
				</div>
			</div>
		</div>
	</div>

	<!-- Mobile overlay -->
	{#if sidebarOpen}
		<div 
			class="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
			onclick={() => (sidebarOpen = false)}
			role="button" tabindex="0"
			onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (sidebarOpen = false)}
		></div>
	{/if}

	<!-- Main content -->
	<div class="flex-1 lg:ml-0">
		<!-- Mobile header -->
		<div class="lg:hidden bg-white border-b border-wiki-border p-4 flex items-center justify-between">
			<div class="flex items-center gap-2">
				<div class="w-7 h-7 bg-wiki-sidebar rounded-md flex items-center justify-center text-white font-semibold">D</div>
				<div class="font-medium text-wiki-text">DocFlow</div>
			</div>
			<button 
				onclick={() => (sidebarOpen = true)}
				class="text-wiki-text hover:text-wiki-sidebar"
				aria-label="Open sidebar"
				type="button"
			>
				<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
				</svg>
			</button>
		</div>

		<!-- Page content -->
		<main class="min-h-full">
			{@render children()}
		</main>
	</div>
</div>
