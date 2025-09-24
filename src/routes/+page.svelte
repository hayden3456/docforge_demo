<script lang="ts">
	const originalSnippet = `// auth0-config.js 

module.exports = {
  domain: "your-domain.auth0.com",
  clientId: "YOUR_CLIENT_ID",
  clientSecret: "YOUR_CLIENT_SECRET",
  enableSelfRegistration: true,
  defaultUserGroup: "Editors"
};`;

const proposedSnippet = `// auth0-config.js

module.exports = {
  domain: "your-domain.auth0.com",
  clientId: "YOUR_CLIENT_ID",
  clientSecret: "YOUR_CLIENT_SECRET",
  enableSelfRegistration: false,
  defaultUserGroup: "Contributors",
  tokenExpiration: 3600 // new config value for token expiration in seconds
};`;
// Diff viewer logic (hardcoded)
type DiffLine = {
	type: 'equal' | 'insert' | 'delete';
	content: string;
	oldLineNumber?: number;
	newLineNumber?: number;
};

type DiffHunk = {
	id: number;
	oldStart: number;
	oldCount: number;
	newStart: number;
	newCount: number;
	lines: DiffLine[];
	accepted: boolean | null;
};

function createDiff(original: string, proposed: string): DiffHunk[] {
	const originalLines = original.split(/\r?\n/);
	const proposedLines = proposed.split(/\r?\n/);
	
	// Simple diff algorithm - find longest common subsequence
	const matrix = Array(originalLines.length + 1).fill(null).map(() => 
		Array(proposedLines.length + 1).fill(0)
	);
	
	// Build LCS matrix
	for (let i = 1; i <= originalLines.length; i++) {
		for (let j = 1; j <= proposedLines.length; j++) {
			if (originalLines[i - 1] === proposedLines[j - 1]) {
				matrix[i][j] = matrix[i - 1][j - 1] + 1;
			} else {
				matrix[i][j] = Math.max(matrix[i - 1][j], matrix[i][j - 1]);
			}
		}
	}
	
	// Backtrack to find differences
	const hunks: DiffHunk[] = [];
	let i = originalLines.length;
	let j = proposedLines.length;
	let currentHunk: DiffLine[] = [];
	let oldStart = 0;
	let newStart = 0;
	let oldCount = 0;
	let newCount = 0;
	let hunkId = 0;
	
	while (i > 0 || j > 0) {
		if (i > 0 && j > 0 && originalLines[i - 1] === proposedLines[j - 1]) {
			// Equal line
			if (currentHunk.length > 0) {
				// Save current hunk
				hunks.unshift({
					id: hunkId++,
					oldStart: oldStart - oldCount + 1,
					oldCount,
					newStart: newStart - newCount + 1,
					newCount,
					lines: [...currentHunk].reverse(),
					accepted: null
				});
				currentHunk = [];
				oldCount = 0;
				newCount = 0;
			}
			i--;
			j--;
			oldStart = i;
			newStart = j;
		} else if (j > 0 && (i === 0 || matrix[i][j - 1] >= matrix[i - 1][j])) {
			// Insert
			currentHunk.push({
				type: 'insert',
				content: proposedLines[j - 1],
				newLineNumber: j
			});
			newCount++;
			j--;
		} else if (i > 0) {
			// Delete
			currentHunk.push({
				type: 'delete',
				content: originalLines[i - 1],
				oldLineNumber: i
			});
			oldCount++;
			i--;
		}
	}
	
	// Add final hunk if exists
	if (currentHunk.length > 0) {
		hunks.unshift({
			id: hunkId++,
			oldStart: oldStart - oldCount + 1,
			oldCount,
			newStart: newStart - newCount + 1,
			newCount,
			lines: [...currentHunk].reverse(),
			accepted: null
		});
	}
	
	return hunks;
}

let hunks = $state<DiffHunk[]>([]);

function recompute() {
	hunks = createDiff(originalSnippet, proposedSnippet);
}

recompute();
$effect(() => {
	recompute();
});

function acceptHunk(id: number) {
	hunks = hunks.map((h) => (h.id === id ? { ...h, accepted: true } : h));
}

function rejectHunk(id: number) {
	hunks = hunks.map((h) => (h.id === id ? { ...h, accepted: false } : h));
}

function acceptAll() {
	hunks = hunks.map((h) => ({ ...h, accepted: true }));
}

function rejectAll() {
	hunks = hunks.map((h) => ({ ...h, accepted: false }));
}

function getLineClass(line: DiffLine): string {
	switch (line.type) {
		case 'insert':
			return 'bg-green-50 border-l-4 border-green-400 text-green-900';
		case 'delete':
			return 'bg-red-50 border-l-4 border-red-400 text-red-900';
		default:
			return 'bg-white text-gray-900';
	}
}
</script>

<div class="bg-wiki-content min-h-screen">
	<!-- Top navigation breadcrumb -->
	<div class="bg-white border-b border-wiki-border px-6 py-3">
		<div class="flex items-center text-sm text-wiki-text-light">
			<a href="/" class="hover:text-wiki-sidebar">docflow</a>
			<span class="mx-2">></span>
			<a href="/auth" class="hover:text-wiki-sidebar">auth0</a>
		</div>
	</div>

	<!-- Main content -->
	<div class="max-w-4xl mx-auto p-6">
		<!-- Page header -->
		<div class="mb-8">
			<div class="flex items-center justify-between mb-4">
				<h1 class="text-3xl font-semibold text-wiki-text flex items-center">
					<div class="w-10 h-10 bg-gradient-to-br from-gray-500 to-gray-300 rounded-lg flex items-center justify-center mr-4">
						<img src="/auth0.svg" alt="Auth0 Logo" class="w-7 h-7" />
					</div>
					Auth0
				</h1>
				<div class="flex items-center space-x-2 text-sm">
					<span class="px-2 py-1 bg-green-100 text-green-700 rounded-md">DOCS / REFERENCE</span>
				</div>
			</div>
			<p class="text-wiki-text leading-relaxed">
				Supercharge DocFlow with secure, zero-friction sign‑in powered by Auth0. Drop-in SSO, granular control, and one config file to get from dev to prod fast.
				<a href="https://auth0.com" class="text-wiki-sidebar hover:underline" rel="noopener" target="_blank">Learn more ↗</a>
			</p>
		</div>

		<!-- Proposed Changes section -->
		<div class="content-section">
			<div class="flex items-center justify-between mb-6">
				<div>
					<h2 id="proposed" class="text-2xl font-semibold text-wiki-text mb-2">Proposed Changes</h2>
					<p class="text-sm text-wiki-text-light">DocFlow auto‑detected edits to your configuration based on code changes. Review and decide what to merge.</p>
				</div>
				<div class="flex items-center space-x-2">
					<div class="flex items-center space-x-1 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
						<svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
							<path fill-rule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clip-rule="evenodd"></path>
						</svg>
						<span>AUTO-DETECTED</span>
					</div>
				</div>
			</div>
			<div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
				<div class="space-y-6">
					<!-- Header -->
					<div class="flex items-center justify-between p-4 border-b border-gray-200">
						<div class="flex items-center space-x-3">
							<div class="flex items-center space-x-2">
								<svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
								</svg>
								<h3 class="text-lg font-semibold text-gray-900">Proposed Changes</h3>
							</div>
							<div class="flex items-center space-x-2 text-sm text-gray-500">
								<span class="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">AUTO-DETECTED</span>
							</div>
						</div>
						<div class="flex gap-2">
							<button 
								class="px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors duration-200 flex items-center space-x-2"
								onclick={acceptAll}
							>
								<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
								</svg>
								<span>Accept All</span>
							</button>
							<button 
								class="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors duration-200 flex items-center space-x-2"
								onclick={rejectAll}
							>
								<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
								</svg>
								<span>Reject All</span>
							</button>
						</div>
					</div>

					<!-- File info -->
					<div class="bg-gray-50 border border-gray-200 mx-4 rounded-lg p-4">
						<div class="flex items-center space-x-2 text-sm text-gray-600">
							<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
							</svg>
							<span class="font-mono text-gray-800">auth0-config.js</span>
							<span class="text-gray-400">•</span>
							<span>DocFlow detected {hunks.length} change{hunks.length !== 1 ? 's' : ''}</span>
						</div>
					</div>

					{#if hunks.length === 0}
						<div class="text-center py-12">
							<svg class="w-12 h-12 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
							</svg>
							<p class="text-gray-500 text-lg">No changes detected</p>
							<p class="text-gray-400 text-sm">The files are identical</p>
						</div>
					{:else}
						{#each hunks as hunk}
							<div class="border border-gray-200 mx-4 rounded-lg overflow-hidden bg-white shadow-sm">
								<!-- Hunk header -->
								<div class="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200">
									<div class="flex items-center space-x-3">
										<div class="flex items-center space-x-2">
											<span class="text-sm font-mono text-gray-600">
												@@ -{hunk.oldStart},{hunk.oldCount} +{hunk.newStart},{hunk.newCount} @@
											</span>
										</div>
										{#if hunk.accepted === true}
											<span class="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full flex items-center space-x-1">
												<svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
													<path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
												</svg>
												<span>Accepted</span>
											</span>
										{:else if hunk.accepted === false}
											<span class="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full flex items-center space-x-1">
												<svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
													<path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
												</svg>
												<span>Rejected</span>
											</span>
										{:else}
											<span class="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full flex items-center space-x-1">
												<svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
													<path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
												</svg>
												<span>Pending</span>
											</span>
										{/if}
									</div>
									<div class="flex items-center space-x-2">
										<button 
											class="px-3 py-1.5 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-md transition-colors duration-200 flex items-center space-x-1"
											onclick={() => acceptHunk(hunk.id)}
										>
											<svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
												<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
											</svg>
											<span>Accept</span>
										</button>
										<button 
											class="px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-md transition-colors duration-200 flex items-center space-x-1"
											onclick={() => rejectHunk(hunk.id)}
										>
											<svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
												<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
											</svg>
											<span>Reject</span>
										</button>
									</div>
								</div>

								<!-- Diff content -->
								<div class="overflow-x-auto">
									<table class="w-full font-mono text-sm">
										<tbody>
											{#each hunk.lines as line, index}
												<tr class="group hover:bg-gray-50">
													<!-- Line numbers (old) -->
													<td class="w-16 px-3 py-1 text-right text-gray-400 select-none border-r border-gray-100 bg-gray-50">
														{#if line.type === 'delete' || line.type === 'equal'}
															{line.oldLineNumber || ''}
														{/if}
													</td>
													<!-- Line numbers (new) -->
													<td class="w-16 px-3 py-1 text-right text-gray-400 select-none border-r border-gray-100 bg-gray-50">
														{#if line.type === 'insert' || line.type === 'equal'}
															{line.newLineNumber || ''}
														{/if}
													</td>
													<!-- Diff symbol -->
													<td class="w-8 px-2 py-1 text-center select-none">
														{#if line.type === 'insert'}
															<span class="text-green-600 font-bold">+</span>
														{:else if line.type === 'delete'}
															<span class="text-red-600 font-bold">-</span>
														{:else}
															<span class="text-gray-400">&nbsp;</span>
														{/if}
													</td>
													<!-- Line content -->
													<td class="px-3 py-1 {getLineClass(line)}">
														<span class="whitespace-pre">{line.content}</span>
													</td>
												</tr>
											{/each}
										</tbody>
									</table>
								</div>
							</div>
						{/each}
					{/if}
				</div>
			</div>
		</div>

		<!-- Configuration section -->
		<div class="content-section">
			<h2 id="configuration" class="text-2xl font-semibold text-wiki-text mb-6">Configuration</h2>

			<div class="grid gap-6 md:grid-cols-2">
				<div class="bg-white rounded-lg border border-wiki-border p-6">
					<div class="flex items-center justify-between mb-3">
						<h3 class="text-lg font-semibold">auth0-config.js</h3>
						<div class="flex items-center space-x-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
							<svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
								<path fill-rule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clip-rule="evenodd"></path>
							</svg>
							<span>CHANGES</span>
						</div>
					</div>
					<div class="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
						{#if hunks.length === 0}
							<div class="text-center py-8">
								<p class="text-gray-500">No changes detected</p>
							</div>
						{:else}
							{#each hunks as hunk}
								<div class="border-b border-gray-200 last:border-b-0">
									<!-- Hunk header -->
									<div class="flex items-center justify-between px-4 py-2 bg-gray-100 border-b border-gray-200">
										<div class="flex items-center space-x-2">
											<span class="text-xs font-mono text-gray-600">
												@@ -{hunk.oldStart},{hunk.oldCount} +{hunk.newStart},{hunk.newCount} @@
											</span>
										</div>
									</div>

									<!-- Diff content -->
									<div class="overflow-x-auto">
										<table class="w-full font-mono text-xs">
											<tbody>
												{#each hunk.lines as line, index}
													<tr class="group hover:bg-gray-50">
														<!-- Line numbers (old) -->
														<td class="w-12 px-2 py-1 text-right text-gray-400 select-none border-r border-gray-100 bg-gray-50">
															{#if line.type === 'delete' || line.type === 'equal'}
																{line.oldLineNumber || ''}
															{/if}
														</td>
														<!-- Line numbers (new) -->
														<td class="w-12 px-2 py-1 text-right text-gray-400 select-none border-r border-gray-100 bg-gray-50">
															{#if line.type === 'insert' || line.type === 'equal'}
																{line.newLineNumber || ''}
															{/if}
														</td>
														<!-- Diff symbol -->
														<td class="w-6 px-1 py-1 text-center select-none">
															{#if line.type === 'insert'}
																<span class="text-green-600 font-bold">+</span>
															{:else if line.type === 'delete'}
																<span class="text-red-600 font-bold">-</span>
															{:else}
																<span class="text-gray-400">&nbsp;</span>
															{/if}
														</td>
														<!-- Line content -->
														<td class="px-2 py-1 {getLineClass(line)}">
															<span class="whitespace-pre">{line.content}</span>
														</td>
													</tr>
												{/each}
											</tbody>
										</table>
									</div>
								</div>
							{/each}
						{/if}
					</div>
				</div>
				<div class="bg-white rounded-lg border border-wiki-border p-6">
					<div class="flex items-center justify-between mb-4">
						<h3 class="text-lg font-semibold">Configuration Options</h3>
						<div class="flex items-center space-x-1 px-2 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-medium">
							<svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
								<path fill-rule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clip-rule="evenodd"></path>
							</svg>
							<span>DOC UPDATES</span>
						</div>
					</div>
					<p class="text-sm text-wiki-text-light mb-4">The authentication module requires the following configuration values to be set:</p>
					<ul class="space-y-3 text-sm">
						<li><span class="font-medium text-wiki-text">domain</span>: Your Auth0 domain (found in the dashboard).</li>
						<li><span class="font-medium text-wiki-text">clientId</span>: Client ID of your Auth0 application.</li>
						<li><span class="font-medium text-wiki-text">clientSecret</span>: Client Secret of your Auth0 application.</li>
						<li class="relative">
							<div class="flex items-start space-x-2">
								<span class="font-medium text-wiki-text">enableSelfRegistration</span>
								<div class="flex-1">
									<div class="flex items-center space-x-2 mb-1">
										<span class="text-xs font-medium text-gray-500">Modified</span>
									</div>
									<div class="text-sm">
										<span class="line-through text-red-600 bg-red-50 px-1 rounded">Boolean flag to enable or disable user self-registration. Default is `true`.</span>
										<span class="text-green-600 bg-green-50 px-1 rounded ml-2">Boolean flag to enable or disable user self-registration. Default is `false` (changed from true).</span>
									</div>
								</div>
							</div>
						</li>
						<li class="relative">
							<div class="flex items-start space-x-2">
								<span class="font-medium text-wiki-text">defaultUserGroup</span>
								<div class="flex-1">
									<div class="flex items-center space-x-2 mb-1">
										<span class="text-xs font-medium text-gray-500">Modified</span>
									</div>
									<div class="text-sm">
										<span class="line-through text-red-600 bg-red-50 px-1 rounded">The group new users are assigned to upon first login. Default is `Editors`.</span>
										<span class="text-green-600 bg-green-50 px-1 rounded ml-2">The group new users are assigned to upon first login. Default is `Contributors` (changed from Editors).</span>
									</div>
								</div>
							</div>
						</li>
						<li class="relative">
							<div class="flex items-start space-x-2">
								<span class="font-medium text-wiki-text">tokenExpiration</span>
								<div class="flex-1">
									<div class="flex items-center space-x-2 mb-1">
										<span class="text-xs font-medium text-green-600 bg-green-100 px-2 py-0.5 rounded-full">Added</span>
									</div>
									<div class="text-sm">
										<span class="text-green-600 bg-green-50 px-1 rounded">(New) Defines the token expiration time in seconds. Default is `3600` (1 hour).</span>
									</div>
								</div>
							</div>
						</li>
					</ul>
				</div>
			</div>
		</div>


		<!-- Setup section -->
		<div class="content-section">
			<h2 id="setup" class="text-2xl font-semibold text-wiki-text mb-6">Setup</h2>

			<!-- Section A -->
			<div class="bg-white rounded-lg border border-wiki-border p-6 mb-6">
				<h3 id="create-auth0" class="text-lg font-semibold text-wiki-text mb-4 flex items-center">
					<span class="bg-wiki-sidebar text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium mr-3">A</span>
					Create Auth0 Application
				</h3>
				<div class="space-y-3 text-sm">
					<div class="step-item">
						<span class="step-number">1</span>
						<span>If not already done, create an account on <a href="https://auth0.com" class="text-wiki-sidebar hover:underline" rel="noopener" target="_blank">Auth0 ↗</a></span>
					</div>
					<div class="step-item">
						<span class="step-number">2</span>
						<span>From the dashboard, click on <strong>Applications</strong> in the left navigation.</span>
					</div>
					<div class="step-item">
						<span class="step-number">3</span>
						<span>Click <strong>Create Application</strong>, enter a name (e.g. Wiki) and select <strong>Regular Web Application</strong> as the type.</span>
					</div>
					<div class="step-item">
						<span class="step-number">4</span>
						<span>Click the <strong>Settings</strong> tab.</span>
					</div>
					<div class="step-item">
						<span class="step-number">5</span>
						<span>Once the application is created, switch to the <strong>Settings</strong> tab.</span>
					</div>
					<div class="step-item">
						<span class="step-number">6</span>
						<span>Copy the <strong>Domain</strong>, <strong>Client ID</strong> and <strong>Client Secret</strong> values. You'll need them later.</span>
					</div>
				</div>
			</div>

			<!-- Section B -->
			<div class="bg-white rounded-lg border border-wiki-border p-6 mb-6">
				<h3 id="enable-strategy" class="text-lg font-semibold text-wiki-text mb-4 flex items-center">
					<span class="bg-wiki-sidebar text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium mr-3">B</span>
					Enable the Auth0 strategy in Wiki.js
				</h3>
				<div class="space-y-3 text-sm">
					<div class="step-item">
						<span class="step-number">1</span>
						<span>In the <strong>Administration Area</strong> of your Wiki, click on <strong>Authentication</strong> in the left navigation.</span>
					</div>
					<div class="step-item">
						<span class="step-number">2</span>
						<span>Click on <strong>Auth0</strong>.</span>
					</div>
					<div class="step-item">
						<span class="step-number">3</span>
						<span>Enter the <strong>Domain</strong>, <strong>Client ID</strong> and <strong>Client Secret</strong> values copied earlier.</span>
					</div>
					<div class="step-item">
						<span class="step-number">4</span>
						<span>Enable the <strong>Self-registration</strong> option (unless you plan on authorizing users manually).</span>
					</div>
					<div class="step-item">
						<span class="step-number">5</span>
						<span>Assign groups that auto-assigned to new self-registered users (this login for the first time.)</span>
					</div>
					<div class="step-item">
						<span class="step-number">6</span>
						<span>Make sure the checkbox next to <strong>Auth0</strong> in the list of strategies is checked. The next should show that the strategy is <strong>active</strong>.</span>
					</div>
					<div class="step-item">
						<span class="step-number">7</span>
						<span>Click <strong>Apply</strong> to save the page and then select <strong>Save Configuration</strong>.</span>
					</div>
				</div>
			</div>

			<!-- Section C -->
			<div class="bg-white rounded-lg border border-wiki-border p-6 mb-6">
				<h3 id="allowed-endpoints" class="text-lg font-semibold text-wiki-text mb-4 flex items-center">
					<span class="bg-wiki-sidebar text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium mr-3">C</span>
					Enter the allowed endpoints on Auth0
				</h3>
				<div class="space-y-3 text-sm mb-4">
					<div class="step-item">
						<span class="step-number">1</span>
						<span>Going back to the applications page on the Auth0 dashboard website, you'll need to fill in the values for:</span>
					</div>
				</div>
				<div class="ml-8 space-y-2 text-sm mb-4">
					<div class="text-wiki-text-light">• Allowed Callback URLs</div>
					<div class="text-wiki-text-light">• Allowed Web Origins</div>
					<div class="text-wiki-text-light">• Allowed Logout URLs</div>
				</div>
				<div class="bg-gray-50 p-4 rounded-md text-sm">
					<div class="text-wiki-text-light mb-2">Also, enable <strong>Apply to Application State</strong> under <strong>Configuration Reference</strong>, displayed below the settings of the Auth0 strategy. Click the <strong>Save Changes</strong> button at the bottom of the page when done.</div>
					<div class="text-wiki-text-light">While enabled, the wiki automatically populates <strong>Application Level</strong> for easy identification by you and users.</div>
				</div>
			</div>
		</div>

		<!-- Right sidebar -->
		<div class="fixed top-20 right-6 w-64 hidden xl:block">
			<div class="bg-white rounded-lg border border-wiki-border p-4">
				<h4 class="font-semibold text-wiki-text mb-3 text-sm">ON THIS PAGE</h4>
				<nav class="space-y-2 text-sm">
					<a href="#configuration" class="block text-wiki-text-light hover:text-wiki-sidebar">Configuration</a>
					<a href="#proposed" class="block text-wiki-text-light hover:text-wiki-sidebar">Proposed changes</a>
					<a href="#setup" class="block text-wiki-text-light hover:text-wiki-sidebar">Setup</a>
					<div class="ml-3 space-y-1">
						<a href="#create-auth0" class="block text-wiki-text-muted hover:text-wiki-sidebar text-xs">A) Create Auth0 Application</a>
						<a href="#enable-strategy" class="block text-wiki-text-muted hover:text-wiki-sidebar text-xs">B) Enable Auth0 strategy</a>
						<a href="#allowed-endpoints" class="block text-wiki-text-muted hover:text-wiki-sidebar text-xs">C) Enter allowed endpoints</a>
					</div>
				</nav>
			</div>
			<div class="mt-4 bg-white rounded-lg border border-wiki-border p-4">
				<h4 class="font-semibold text-wiki-text mb-3 text-sm">RELATED ARTICLES</h4>
				<div class="space-y-2 text-sm">
					<a href="/" class="block text-wiki-sidebar hover:underline">Administrator Guide</a>
					<a href="#create-auth0" class="block text-wiki-sidebar hover:underline">A) Create Auth0 Application</a>
					<a href="#enable-strategy" class="block text-wiki-sidebar hover:underline">B) Enable Auth0 strategy</a>
					<a href="#allowed-endpoints" class="block text-wiki-sidebar hover:underline">C) Enter allowed endpoints</a>
				</div>
			</div>
		</div>
	</div>
</div>
