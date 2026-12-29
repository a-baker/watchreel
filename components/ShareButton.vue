<script setup lang="ts">
    const props = defineProps<{ path: string, title: string, label: string }>();
    const emit = defineEmits(['shared']);

    const copied = ref(false);
    const fallbackUrl = ref('');

    const share = async () => {
        const url = window.location.origin + props.path;
        copied.value = false;
        fallbackUrl.value = '';

        // Only phones and tablets get the share sheet: on desktop, copying is quicker
        if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
            try {
                await navigator.share({ title: props.title, url });
                emit('shared');
                return;
            }
            catch (err: any) {
                if (err.name === 'AbortError') return;
            }
        }

        try {
            await navigator.clipboard.writeText(url);
            copied.value = true;
        }
        catch {
            fallbackUrl.value = url;
        }
        emit('shared');
    };
</script>

<template>
    <span class="share">
        <button type="button" class="button" @click="share">{{ label }}</button>
        <span role="status">{{ copied ? 'Link copied' : '' }}</span>
        <label v-if="fallbackUrl">Copy this link <input class="field" readonly :value="fallbackUrl" @focus="($event.target as HTMLInputElement).select()"></label>
    </span>
</template>

<style scoped>
    .share {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 1rem;
    }
</style>
