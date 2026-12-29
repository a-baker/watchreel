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
</script>

<template>
    <div class="search">
        <input
        type="search"
        class="search__field"
        placeholder="Search movies..."
        aria-label="Search movies"
        v-model="searchTerm"
        @input="open = true"
        @focus="open = true"
        />
        <ul v-if="results?.length && open" class="search__list">
            <li v-for="result in results" :key="result.id" class="search__item">
                <img class="search__poster" :src="imageUrl('poster', 's', result.poster_path)" alt="">
                <p><NuxtLink class="transparent-link block-link search__link" :to="'/movie/' + result.id" @click="open = false">{{ result.title }} <span v-if="result.release_date" class="year">({{ result.release_date.split('-')[0] }})</span></NuxtLink></p>
            </li>
        </ul>
        <p v-else-if="message && open" class="search__list" role="status">{{ message }}</p>
    </div>
</template>

<style scoped>
.search {
    position: relative;
    display: block;
}

.search__field {
    width: 100%;
    padding: 1rem;
    border-radius: 3px;
    background-color: transparent;
    border: 2px solid var(--color-light-grey);
    color: var(--color-white);
}

.search__field:focus {
    outline: none;
    border-color: var(--color-brand);
}

.search__field::-webkit-search-cancel-button {
    -webkit-appearance: none;
    height: 20px;
    width: 20px;
    background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23eaeaea' d='M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z'%3E%3C/path%3E%3C/svg%3E") center / contain;
}

.search__list {
    position: absolute;
    top: 100%;
    margin-top: 1rem;
    right: 0;
    width: calc(100vw - 3rem);
    text-align: left;
    background-color: var(--color-dark-grey);
    padding: 1rem;
    z-index: 3;
    box-shadow: 0px 5px 10px -2px #000;
    max-height: calc(100vh - 10rem);
    overflow-y: auto;
    border-radius: 5px;
}

.search__list::-webkit-scrollbar {
    width: 0.8rem;
}

.search__list::-webkit-scrollbar-thumb {
    background-color: transparent;
    border-radius: 1rem;
}

.search__list:hover::-webkit-scrollbar-thumb {
    background-color: rgba(234, 234, 234, 60%);
}

.search:not(:focus-within) .search__list {
    display: none;
}

.search__item {
    padding: 1rem;
    border-radius: 5px;
    display: flex;
    align-items: center;
    position: relative;
}

.search__item:hover, .search__item:focus-within {
    background-color: var(--color-brand);
    color: var(--color-black);
    cursor: pointer;
}

.search__link {
    outline: none;
}

.search__poster {
    width: 4rem;
    height: 6rem;
    overflow: hidden;
    margin-right: 1rem;
}

@media all and (min-width: 48em) {
    .search__list {
        width: 100%;
    }
}
</style>