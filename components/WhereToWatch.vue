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
        <h2 class="section-title">Where to watch: {{ countryName }}</h2>
        <p v-if="!groups.length">We don't know of anywhere to stream, rent or buy this in your country right now.</p>
        <dl v-else>
            <div v-for="group in groups" :key="group.label" class="where__group">
                <dt>{{ group.label }}</dt>
                <dd>
                    <ul class="where__providers">
                        <li v-for="provider in group.providers" :key="provider.provider_id" :class="{ 'where__provider': true, 'where__provider--mine': group.label === 'Stream' && viewerStore.services.includes(provider.provider_id) }">
                            <img :src="imageUrl('logo', 's', provider.logo_path)" alt="" width="32" height="32" loading="lazy">
                            {{ provider.provider_name }}
                        </li>
                    </ul>
                </dd>
            </div>
        </dl>
        <p class="small">
            <a v-if="options.link" :href="options.link" target="_blank" rel="noopener">See all options</a>
            <NuxtLink to="/tonight">Change country or services</NuxtLink>
            <span>Streaming data from <a href="https://www.justwatch.com" target="_blank" rel="noopener">JustWatch</a></span>
        </p>
    </section>
</template>

<style scoped>
    .where {
        padding-top: 3rem;
    }

    dl, dd {
        margin: 0;
    }

    .where__group {
        display: flex;
        gap: 1rem;
        margin-bottom: 1.2rem;
    }

    dt {
        flex: 0 0 6rem;
        line-height: 4.4rem;
        font-weight: 600;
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
        padding: 0.6rem 1.2rem 0.6rem 0.6rem;
        border-radius: 5px;
        background-color: var(--color-dark-grey);
    }

    .where__provider--mine {
        box-shadow: inset 0 0 0 2px var(--color-brand);
    }

    img {
        border-radius: 4px;
    }

    .small {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem 2rem;
    }
</style>
