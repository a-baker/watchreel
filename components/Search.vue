<script setup lang="ts">
    interface SearchResult {
        id: string,
        poster_path: string,
        title: string,
        release_date?: string,
    }

    let controller: AbortController | undefined;

    const searchTerm = ref('');
    const results = ref<SearchResult[]>([]);
    const open = ref(false);
    const message = ref('');
    let timer: ReturnType<typeof setTimeout>;
            
    const updateList = async () => {
        if (controller) controller.abort();
        
        message.value = '';
        if (!searchTerm.value.trim()) {
            results.value = [];
            return;
        }
        
        controller = new AbortController();
        const thisSignal = controller.signal;
        
        try {
            const response = await search('movie', searchTerm.value.trim(), { signal: thisSignal });
            results.value = response.results;
            if (!results.value.length) message.value = 'No movies found';
        }
        catch (err) {
            if (thisSignal.aborted) return;
            results.value = [];
            message.value = 'Search isn\'t working right now. Try again in a moment.';
        }
    };

    // Wait for a pause in typing before searching
    watch(searchTerm, () => {
        clearTimeout(timer);
        timer = setTimeout(updateList, 200);
    });

    const field = ref<HTMLInputElement>();
    const root = ref<HTMLElement>();

    // Up and down move between the box and the results, Escape closes them
    const onKeydown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
            open.value = false;
            field.value?.focus();
            open.value = false;
            return;
        }
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        const stops = [field.value, ...(root.value?.querySelectorAll<HTMLElement>('.search__link') || [])];
        const next = stops[stops.indexOf(document.activeElement as HTMLElement) + (event.key === 'ArrowDown' ? 1 : -1)];
        if (next) {
            event.preventDefault();
            next.focus();
        }
    };

    const goToFirst = () => root.value?.querySelector<HTMLElement>('.search__link')?.click();

    // "/" jumps to search from anywhere that isn't a text box
    const onShortcut = (event: KeyboardEvent) => {
        if (event.key !== '/' || event.ctrlKey || event.metaKey || (event.target as HTMLElement).closest('input, select, textarea')) return;
        event.preventDefault();
        field.value?.focus();
    };
    onMounted(() => window.addEventListener('keydown', onShortcut));
    onUnmounted(() => window.removeEventListener('keydown', onShortcut));
</script>

<template>
    <div ref="root" class="search" role="search" @keydown="onKeydown">
        <input
            ref="field"
            v-model="searchTerm"
            type="search"
            class="search__field"
            placeholder="Search movies"
            aria-label="Search movies"
            enterkeyhint="search"
            autocomplete="off"
            @input="open = true"
            @focus="open = true"
            @keydown.enter="goToFirst"
        >
        <ul v-if="results?.length && open" class="search__list">
            <li v-for="result in results" :key="result.id" class="search__item">
                <img v-if="result.poster_path" class="search__poster" :src="imageUrl('poster', 's', result.poster_path)" alt="" width="40" height="60" decoding="async">
                <span v-else class="search__poster" />
                <NuxtLink class="search__link" :to="'/movie/' + result.id" @click="open = false">{{ result.title }} <span v-if="result.release_date" class="search__year">{{ result.release_date.split('-')[0] }}</span></NuxtLink>
            </li>
        </ul>
        <p v-else-if="message && open" class="search__list search__list--message" role="status">{{ message }}</p>
    </div>
</template>

<style scoped>
    .search {
        position: relative;
    }

    .search__field {
        display: block;
        width: 100%;
        height: 4.4rem;
        padding: 0 1.4rem;
        border: 2px solid transparent;
        border-radius: 6px;
        background-color: var(--color-dark-grey);
        color: var(--color-white);
        appearance: none;
    }

    .search__field::placeholder {
        color: var(--color-muted);
    }

    .search__field:focus {
        outline: none;
        border-color: var(--color-brand);
    }

    .search__field::-webkit-search-cancel-button {
        filter: invert(1) grayscale(1);
    }

    .search__list {
        position: absolute;
        top: calc(100% + 0.6rem);
        right: 0;
        left: 0;
        z-index: 3;
        max-height: min(60rem, calc(100vh - 14rem));
        padding: 0.6rem;
        overflow-y: auto;
        border-radius: 6px;
        background-color: var(--color-dark-grey);
        box-shadow: 0 1.2rem 3rem #000;
        scrollbar-width: thin;
        scrollbar-color: #4a4f55 transparent;
    }

    .search__list--message {
        padding: 1.6rem;
    }

    .search:not(:focus-within) .search__list {
        display: none;
    }

    .search__item {
        position: relative;
        display: flex;
        align-items: center;
        gap: 1.2rem;
        padding: 0.6rem;
        border-radius: 4px;
        line-height: 1.25;
    }

    .search__item:hover,
    .search__item:focus-within {
        background-color: var(--color-brand);
        color: var(--color-black);
    }

    .search__link {
        color: inherit;
        font-weight: 600;
        text-decoration: none;
        outline: none;
    }

    .search__link::before {
        content: '';
        position: absolute;
        inset: 0;
    }

    .search__year {
        font-weight: 400;
    }

    .search__poster {
        flex: none;
        width: 4rem;
        height: 6rem;
        border-radius: 3px;
        background-color: #33383d;
        object-fit: cover;
    }
</style>
