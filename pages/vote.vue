<script setup lang="ts">
    import { useLocalStorage } from '@vueuse/core';

    const moviesStore = useMoviesStore();
    const route = useRoute();
    const router = useRouter();
    const track = useTrack();

    const ids = computed(() => parseIds(route.query.ids, 6));
    const votes = computed(() => parseVotes(route.query.v, ids.value));

    const { error, refresh } = await useAsyncData(`vote-${ids.value.join()}`, async () => {
        const failed = await moviesStore.fetchAllDetails(ids.value);
        if (failed && failed === ids.value.length) throw createError({ statusCode: 502 });
        return true;
    });

    const movies = computed(() => ids.value.map(moviesStore.getMovie).filter(movie => movie?.detailsFetched));
    const winners = computed(() => leaders(ids.value, votes.value));
    const votersFor = (id: number) => votes.value.filter(vote => vote.ids.includes(id)).map(({ name }) => name).join(', ');

    const name = useLocalStorage('voter-name', '');
    const choices = ref<number[]>([]);
    const voted = ref(false);
    const canVote = computed(() => cleanName(name.value) && choices.value.length);

    const toggle = (id: number) => {
        choices.value = choices.value.includes(id) ? choices.value.filter(choice => choice !== id) : [...choices.value, id];
    };

    const submit = async () => {
        if (!canVote.value) return;
        // The vote goes into the address, so the link to share always has every vote so far
        await router.replace({ query: voteQuery(ids.value, addVote(votes.value, { name: name.value, ids: choices.value })) });
        voted.value = true;
        track('vote');
    };

    const description = 'Pick the ones you\'d watch, add your vote and pass the link on.';
    useSeoMeta({
        title: 'Vote on tonight\'s movie',
        description,
        ogTitle: 'What are we watching tonight?',
        ogDescription: description,
        robots: 'noindex',
    });
</script>

<template>
    <div>
        <h1>What are we watching tonight?</h1>

        <p v-if="!ids.length" class="notice">
            There are no movies in this link.
            <NuxtLink class="button" to="/tonight">Pick some movies</NuxtLink>
        </p>
        <ErrorMessage v-else-if="error" @retry="refresh()" />

        <ClientOnly v-else>
            <p class="intro">Choose every movie you'd be happy to watch.</p>
            <CardList :movies="movies" title="The options" v-slot="{ movie }">
                <p class="facts">{{ formatRuntime(movie.runtime) }}</p>
                <p v-if="votersFor(movie.id)" class="facts"><strong v-if="winners.includes(movie.id)">In the lead: </strong>{{ votersFor(movie.id) }}</p>
                <button v-if="!voted" type="button" class="chip" :aria-pressed="choices.includes(movie.id)" @click="toggle(movie.id)">
                    {{ choices.includes(movie.id) ? 'I\'d watch this ✓' : 'I\'d watch this' }}
                </button>
            </CardList>

            <form v-if="!voted" class="vote" @submit.prevent="submit">
                <label>Your name <input v-model="name" class="field" maxlength="20" autocomplete="given-name" required></label>
                <button type="submit" class="button" :disabled="!canVote">Add my vote</button>
            </form>
            <div v-else class="notice" role="status">
                <p>Your vote is in the link. Send it to the next person, or back to the group, so they can see it.</p>
                <div class="chips">
                    <ShareButton :path="route.fullPath" title="What are we watching tonight?" label="Share the link" @shared="track('share', { content_type: 'vote' })" />
                    <button type="button" class="chip" @click="voted = false">Change my vote</button>
                </div>
            </div>
        </ClientOnly>
    </div>
</template>

<style scoped>
    h1 {
        margin: 3rem 0 1rem;
        font-size: 4rem;
        line-height: 1.1;
    }

    .intro {
        font-size: 1.8rem;
    }

    .facts {
        margin-bottom: 1rem;
    }

    strong {
        color: var(--color-brand);
        font-weight: 600;
    }

    .vote,
    .vote label {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 1rem;
    }
</style>
