<script lang="ts">
	let { original, proposed, filename = 'auth0-config.js' } = $props<{
		original: string;
		proposed: string;
		filename?: string;
	}>();

	// Documentation changes that correspond to the code changes
	const docChanges = [
		{
			key: 'enableSelfRegistration',
			oldDesc: 'Boolean flag to enable or disable user self-registration. Default is `true`.',
			newDesc: 'Boolean flag to enable or disable user self-registration. Default is `false` (changed from true).',
			type: 'modified'
		},
		{
			key: 'defaultUserGroup', 
			oldDesc: 'The group new users are assigned to upon first login. Default is `Editors`.',
			newDesc: 'The group new users are assigned to upon first login. Default is `Contributors` (changed from Editors).',
			type: 'modified'
		},
		{
			key: 'tokenExpiration',
			oldDesc: null,
			newDesc: '(New) Defines the token expiration time in seconds. Default is `3600` (1 hour).',
			type: 'added'
		}
	];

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
	let showLineNumbers = $state(true);

	function recompute() {
		hunks = createDiff(original, proposed);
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

	function getLineNumberClass(line: DiffLine, isOld: boolean): string {
		if (isOld) {
			return line.type === 'delete' ? 'text-red-600' : 'text-gray-500';
		} else {
			return line.type === 'insert' ? 'text-green-600' : 'text-gray-500';
		}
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

	function getSymbol(line: DiffLine): string {
		switch (line.type) {
			case 'insert':
				return '+';
			case 'delete':
				return '-';
			default:
				return ' ';
		}
	}
</script>

<div class="space-y-6">
	<!-- Header -->
	<div class="flex items-center justify-between">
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
	<div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
		<div class="flex items-center space-x-2 text-sm text-gray-600">
			<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
			</svg>
			<span class="font-mono text-gray-800">{filename}</span>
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
			<div class="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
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
