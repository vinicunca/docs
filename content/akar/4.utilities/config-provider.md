---
title: Config Provider
description: Wraps your app to provide global configurations.
---
::akar-highlights
---
features: ["Enables all primitives to inherit global reading direction.","Translates the text that primitives give to assistive technology.","Enables changing the behavior of scroll body when setting body lock.","Much more controls to prevent layout shifts."]
---
::

## Anatomy

Import the component.

```vue
<script setup lang="ts">
import { ConfigProvider } from 'akar';
</script>

<template>
  <ConfigProvider>
    <slot />
  </ConfigProvider>
</template>
```

## API Reference

### Config Provider

When creating localized apps that require right-to-left (RTL) reading direction, you need to wrap your application with the `ConfigProvider` component to ensure all of the primitives adjust their behavior based on the `dir` prop.

You can also change the global behavior of `bodylock` for components such as `Alert`, `DropdownMenu` and etc to fit your layout to prevent any [content shifts](https://github.com/unovue/reka-ui/issues/385).

:akar-api{name="ConfigProvider"}

## Example

Use the config provider.

Set global direction to `rtl`, and scroll body behavior to `false` (will not set any padding/margin).

```vue
<script setup lang="ts">
import { ConfigProvider } from 'akar';
</script>

<template>
  <ConfigProvider
    dir="rtl"
    :scroll-body="false"
  >
    <slot />
  </ConfigProvider>
</template>
```

## Translations

Some primitives give text to assistive technology that no prop or slot sets: the name of a calendar, the label of a pagination button, a toast announcement, the name of a date segment. This text is English by default. Pass `translations` to replace it, by key.

```vue
<script setup lang="ts">
import { ConfigProvider } from 'akar';
</script>

<template>
  <ConfigProvider
    locale="de"
    :translations="{
      calendarLabel: 'Datum',
      calendarPrev: 'Vorherige Seite',
      calendarNext: 'Nächste Seite',
      paginationPage: 'Seite {page}',
      sliderValue: ({ index, total }) => `Wert ${index} von ${total}`,
    }"
  >
    <slot />
  </ConfigProvider>
</template>
```

- A message is a string. Some messages are given values, such as `{page}` in `paginationPage`. Use a `{name}` placeholder for each value, or a function that takes the values and returns the string.
- A key you leave out keeps the text of the nearest `ConfigProvider` above, then the built-in English. You can nest providers to change only part of the app.
- A label you pass to a part itself still wins: an `aria-label`, or a prop such as `calendarLabel` or the `label` of `ToastViewport`.

`defaultTranslations` holds every key with its built-in English text. The types are `Translations` (every key and its message), `TranslationKey` and `TranslationParams` (the values of each message that has any).

```ts
import type { Translations } from 'akar';

const de: Partial<Translations> = {
  numberFieldIncrement: 'Erhöhen',
  numberFieldDecrement: 'Verringern',
};
```

### Date segment names

Date and time fields name each segment for screen readers (`dateFieldDay`, `dateFieldMonth`, …). `createDateSegmentTranslations(locale)` builds these names from [`Intl.DisplayNames`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DisplayNames). If the runtime has no names for that language, it returns an empty object, and the built-in English stays.

```vue
<script setup lang="ts">
import { ConfigProvider, createDateSegmentTranslations } from 'akar';
import { computed, ref } from 'vue';

const locale = ref('de');
const translations = computed(() => ({
  ...createDateSegmentTranslations(locale.value),
  calendarLabel: 'Datum',
}));
</script>

<template>
  <ConfigProvider
    :locale="locale"
    :translations="translations"
  >
    <slot />
  </ConfigProvider>
</template>
```

## Hydration issue

`ConfigProvider` can accept a custom `useId` function for frameworks that need to provide their own SSR-stable ID source. Akar uses this function before Vue's native `useId`, so every primitive that generates accessibility IDs follows the same app-provided source.

This is useful in Nuxt projects where prerendered HTML and client hydration can use different Vue app ID prefixes. Pass Nuxt's [`useId`](https://nuxt.com/docs/api/composables/use-id) through `ConfigProvider` so Reka-generated IDs stay stable across server and client rendering.

> Inspired by [Headless UI](https://github.com/tailwindlabs/headlessui/pull/2959)

 ```vue
 <!-- in Nuxt's app.vue -->
<script setup lang="ts">
import { ConfigProvider } from 'akar';

const useIdFunction = () => useId();
</script>

<template>
   <ConfigProvider :use-id="useIdFunction">
     …
   </ConfigProvider>
</template>
```
