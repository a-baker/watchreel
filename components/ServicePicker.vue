<script setup lang="ts">
    const viewerStore = useViewerStore();
    const regions = ref<any[]>([]);
    const providers = ref<any[]>([]);
    const failed = ref(false);
    const showAll = ref(false);

    // The biggest services, plus any chosen ones further down the list
    const shown = computed(() => showAll.value
        ? providers.value
        : providers.value.filter(({ provider_id }, index) => index < 16 || viewerStore.services.includes(provider_id)));

    // Shops only rent and sell, so they never have anything to stream:
    // Google Play, Amazon Video, YouTube and anything named "... Store"
    const isShop = ({ provider_id, provider_name }: any) => [3, 10, 192].includes(provider_id) || / Store$/.test(provider_name);

    const load = async () => {
        const region = viewerStore.region;
        failed.value = false;
        try {
            const [regionList, providerList] = await Promise.all([
                regions.value.length ? { results: regions.value } : getWatchRegions(),
                getWatchProviders(region),
            ]);
            // The country may have changed while this was loading
            if (region !== viewerStore.region) return;
            regions.value = regionList.results;
            const order = (provider: any) => provider.display_priorities?.[region] ?? provider.display_priority ?? 999;
            providers.value = providerList.results.filter((provider: any) => !isShop(provider)).sort((a, b) => order(a) - order(b));
        }
        catch {
            if (region === viewerStore.region) failed.value = true;
        }
    };

    watch(() => viewerStore.region, load, { immediate: true });
</script>

<template>
    <div class="services">
        <label class="services__country">
            Country
            <select v-model="viewerStore.region" class="dropdown">
                <option v-if="!regions.some(({ iso_3166_1 }) => iso_3166_1 === viewerStore.region)" :value="viewerStore.region">{{ regionName(viewerStore.region) }}</option>
                <option v-for="region in regions" :key="region.iso_3166_1" :value="region.iso_3166_1">{{ region.english_name }}</option>
            </select>
        </label>
        <ErrorMessage v-if="failed" message="We couldn't load the list of services." @retry="load" />
        <div class="chips" role="group" aria-label="My services">
            <button v-for="provider in shown" :key="provider.provider_id" type="button" class="chip" :aria-pressed="viewerStore.services.includes(provider.provider_id)" @click="viewerStore.toggleService(provider.provider_id)">
                <img :src="imageUrl('logo', 's', provider.logo_path)" alt="" width="24" height="24" loading="lazy">
                {{ provider.provider_name }}
            </button>
            <button v-if="!showAll && shown.length < providers.length" type="button" class="chip" @click="showAll = true">Show all {{ providers.length }}</button>
        </div>
    </div>
</template>

<style scoped>
    .services__country {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 1.6rem;
    }

    .chip {
        padding-left: 1rem;
    }

    img {
        border-radius: 3px;
    }
</style>
