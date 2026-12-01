<script setup lang="ts">
import { RovingFocusGroup, RovingFocusItem } from 'akar';
</script>

<template>
  <div class="akar-demo akar-demo-RovingFocus">
    <div class="flex flex-col gap-4 justify-center">
      <p class="text-xs dark:color-stone-200">
        Tab to focus
      </p>
      <RovingFocusGroup
        orientation="horizontal"
        class="flex gap-2 items-center"
      >
        <RovingFocusItem
          class="color-[var(--ui-color-text-highlighted)] font-medium px-4 py-2 border border-[var(--ui-color-border)] rounded-lg bg-[var(--ui-color-bg-elevated)] transition focus:bg-[var(--ui-color-bg-accented)] hover:bg-[var(--ui-color-bg-accented)]"
          as="button"
        >
          Button 1
        </RovingFocusItem>
        <RovingFocusItem
          class="color-[var(--ui-color-text-highlighted)] font-medium px-4 py-2 border border-[var(--ui-color-border)] rounded-lg bg-[var(--ui-color-bg-elevated)] transition focus:bg-[var(--ui-color-bg-accented)] hover:bg-[var(--ui-color-bg-accented)]"
          as="button"
        >
          Button 2
        </RovingFocusItem>
        <RovingFocusItem
          class="color-[var(--ui-color-text-highlighted)] font-medium px-4 py-2 border border-[var(--ui-color-border)] rounded-lg bg-[var(--ui-color-bg-elevated)] transition focus:bg-[var(--ui-color-bg-accented)] hover:bg-[var(--ui-color-bg-accented)]"
          as="button"
        >
          Button 3
        </RovingFocusItem>
      </RovingFocusGroup>
    </div>
  </div>
</template>
