<script setup lang="ts">
import { TagGroupItem, TagGroupItemDelete, TagGroupItemText, TagGroupRoot } from 'akar';
import { ref } from 'vue';

const tags = ref(['Apple', 'Banana', 'Blueberry', 'Grape']);
const selected = ref<Array<string>>(['Banana']);

function onRemove(values: Array<string>) {
  tags.value = tags.value.filter((tag) => !values.includes(tag));
}
</script>

<template>
  <div class="akar-demo akar-demo-TagGroup">
    <TagGroupRoot
      v-model="selected"
      selection-mode="multiple"
      aria-label="Fruits"
      class="flex flex-wrap gap-2 w-[380px] items-center"
      @remove="onRemove"
    >
      <TagGroupItem
        v-for="tag in tags"
        :key="tag"
        :value="tag"
        class="color-text-highlighted data-[state=checked]:bg-primary focus-visible:ring-primary/50 text-sm font-medium px-2 py-1 outline-none rounded-lg bg-background border border-border data-[state=checked]:border-primary flex gap-1.5 cursor-default shadow-md items-center justify-center data-[state=checked]:color-text-inverted data-[disabled]:opacity-50 focus-visible:ring-2"
      >
        <TagGroupItemText>{{ tag }}</TagGroupItemText>
        <TagGroupItemDelete
          class="hover:bg-current/15 focus-visible:ring-primary/50 p-0.5 rounded bg-transparent focus-visible:outline-none focus-visible:ring-2"
        >
          <PIcon
            name="i-lucide-x"
            class="size-3"
          />
        </TagGroupItemDelete>
      </TagGroupItem>
      <span
        v-if="!tags.length"
        class="color-text-muted text-sm"
      >No fruits</span>
    </TagGroupRoot>
  </div>
</template>
