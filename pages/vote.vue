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

    const shareTitle = 'What are we watching tonight?';
    const { copied, fallbackUrl, share } = useShare();

    // Puts the vote in the address, so the link always has every vote so far, then shares it
    const submit = async () => {
        if (!canVote.value) return;
        const query = voteQuery(ids.value, addVote(votes.value, { name: name.value, ids: choices.value }));
        await router.replace({ query });
        voted.value = true;
        track('vote');
        send();
    };

    const send = async () => {
        if (await share(route.fullPath, shareTitle)) track('share', { content_type: 'vote' });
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
        <h1 class="page-title">What are we watching tonight?</h1>

        <div v-if="!ids.length" class="notice">
            <p>There are no movies in this link.</p>
            <NuxtLink class="button" to="/tonight">Pick some movies</NuxtLink>
        </div>
        <ErrorMessage v-else-if="error" @retry="refresh()" />

        <ClientOnly v-else>
            <p class="intro">{{ voted ? 'Your vote is in. Send the link to the next person, or back to the group.' : 'Tap every movie you\'d be happy to watch, then send the link on.' }}</p>
            <div class="options">
                <Card v-for="movie in movies" :key="movie.id" :movie="movie" overview eager heading-level="h2" :class="{ 'option--chosen': !voted && choices.includes(movie.id) }">
                    <p v-if="votersFor(movie.id)" class="voters"><strong v-if="winners.includes(movie.id)">In the lead: </strong>{{ votersFor(movie.id) }}</p>
                    <button v-if="!voted" type="button" class="chip option__vote" :aria-pressed="choices.includes(movie.id)" :aria-label="'I\'d watch ' + movie.title" @click="toggle(movie.id)">
                        {{ choices.includes(movie.id) ? '✓ I\'d watch this' : 'I\'d watch this' }}
                    </button>
                </Card>
            </div>

            <form v-if="!voted" class="send" @submit.prevent="submit">
                <input v-model="name" class="field" maxlength="20" autocomplete="given-name" aria-label="Your name" placeholder="Your name" required>
                <button type="submit" class="button" :disabled="!canVote">Send my vote</button>
            </form>
            <div v-else class="send">
                <button type="button" class="button" @click="send">Send the link</button>
                <button type="button" class="chip" @click="voted = false">Change my vote</button>
                <ShareResult :copied="copied" :url="fallbackUrl" />
            </div>
        </ClientOnly>
    </div>
</template>

<style scoped>
    .page-title {
        margin-bottom: 1.4rem;
    }

    .intro {
        margin-bottom: 2.4rem;
        font-size: 1.9rem;
    }

    .options {
        display: grid;
        gap: 2rem 1.6rem;
    }

    .option--chosen {
        outline: 3px solid var(--color-brand);
        outline-offset: 3px;
        border-radius: 6px;
    }

    .option__vote {
        width: 100%;
    }

    .voters {
        margin-bottom: 1.2rem;
    }

    strong {
        color: var(--color-brand);
    }

    .send {
        position: sticky;
        bottom: 0;
        z-index: 5;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.8rem;
        margin: 1.2rem -1.6rem 0;
        padding: 1.2rem 1.6rem calc(1.2rem + env(safe-area-inset-bottom));
        background-color: var(--color-black);
    }

    .send .field {
        flex: 1 1 10rem;
        max-width: 28rem;
        min-width: 0;
    }

    @media all and (min-width: 60em) {
        .options {
            grid-template-columns: repeat(3, minmax(0, 1fr));
        }
    }
</style>
