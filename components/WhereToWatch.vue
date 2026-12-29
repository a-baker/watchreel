<script setup lang="ts">
    const props = defineProps<{ movie: any }>();

    const viewerStore = useViewerStore();
    const options = computed(() => watchOptions(props.movie, viewerStore.region));
    const groups = computed(() => [
        { label: 'Stream', providers: options.value.stream },
        { label: 'Rent', providers: options.value.rent },
        { label: 'Buy', providers: options.value.buy },
    ].filter(({ providers }) => providers.length));

    const countryName = computed(() => regionName(viewerStore.region));
</script>

<template>
    <section class="where">
        <h2 class="section-title">Where to watch</h2>
        <p v-if="!movie.detailsFetched" class="where__empty">Checking services…</p>
        <p v-else-if="!groups.length" class="where__empty">Nowhere we know of to stream, rent or buy this right now.</p>
        <dl v-else>
            <div v-for="group in groups" :key="group.label" class="where__group">
                <dt>{{ group.label }}</dt>
                <dd>
                    <ul class="where__providers">
                        <li v-for="provider in group.providers" :key="provider.provider_id" :class="{ 'where__provider': true, 'where__provider--mine': group.label === 'Stream' && viewerStore.services.includes(provider.provider_id) }">
                            <img :src="imageUrl('logo', 's', provider.logo_path)" alt="" width="32" height="32">
                            {{ provider.provider_name }}
                        </li>
                    </ul>
                </dd>
            </div>
        </dl>
        <p class="small">
            <a v-if="options.link" :href="options.link" target="_blank" rel="noopener">See all options</a>
            <NuxtLink to="/services">{{ countryName }}, change</NuxtLink>
            <span>Data from <a href="https://www.justwatch.com" target="_blank" rel="noopener">JustWatch</a></span>
        </p>
    </section>
</template>

<style scoped>
    dl, dd {
        margin: 0;
    }

    .section-title {
        font-size: 3rem;
        margin-bottom: 1.2rem;
    }

    .where__empty {
        margin-bottom: 1.2rem;
    }

    .where__group {
        display: flex;
        gap: 1rem;
        margin-bottom: 1.2rem;
    }

    dt {
        flex: 0 0 5.6rem;
        line-height: 4.4rem;
        color: var(--color-muted);
    }

    .where__providers {
        display: flex;
        flex-wrap: wrap;
        gap: 0.8rem;
    }

    .where__provider {
        display: flex;
        align-items: center;
        gap: 0.8rem;
        min-height: 4.4rem;
        padding: 0.6rem 1.2rem 0.6rem 0.6rem;
        border-radius: 6px;
        background-color: var(--color-dark-grey);
        line-height: 1.2;
    }

    .where__provider--mine {
        background-color: var(--color-brand);
        color: var(--color-black);
        font-weight: 600;
    }

    img {
        border-radius: 4px;
    }

    .small {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem 2rem;
        color: var(--color-muted);
    }
</style>
