---
title: Slider Area
description: A two-dimensional input where the user selects a point within a given region.
links:
  - label: "ARIA"
    icon: "i-lucide-accessibility"
    to: "https://www.w3.org/WAI/ARIA/apg/patterns/slider"
    target: "_blank"
  - label: "GitHub"
    icon: "i-simple-icons-github"
    to: "https://github.com/vinicunca/akar/blob/v2.3.0/packages/core/src/SliderArea"
    target: "_blank"
  - label: "npm"
    icon: "i-simple-icons-npm"
    to: "https://www.npmjs.com/package/akar"
    target: "_blank"
---
:akar-preview{name="SliderArea"}

## Features

::akar-highlights
---
features: ["Can be controlled or uncontrolled.","Supports multiple thumbs.","Supports touch or click on track to update value.","Supports Right to Left direction.","Full keyboard navigation.","Separate X and Y axis configuration."]
---
::

## Installation

Install the component from your command line.

::code-group{sync="pm"}

```bash [pnpm]
pnpm add akar
```

```bash [yarn]
yarn add akar
```

```bash [npm]
npm install akar
```

```bash [bun]
bun add akar
```

::

## Anatomy

Import all parts and piece them together.

```vue
<script setup>
import {
  SliderAreaArea,
  SliderAreaRegion,
  SliderAreaRoot,
  SliderAreaThumb,
} from 'akar';
</script>

<template>
  <SliderAreaRoot>
    <SliderAreaArea>
      <SliderAreaRegion />
    </SliderAreaArea>
    <SliderAreaThumb />
  </SliderAreaRoot>
</template>
```

## API Reference

### Root

Contains all the parts of a slider area. It will render an `input` when used within a `form` to ensure events propagate correctly.

:akar-api{name="SliderAreaRoot"}

::akar-data-attributes
---
data: [{"attribute":"[data-disabled]","values":"Present when disabled"}]
---
::

### Area

The visual area that represents the 2D range. Must live inside `SliderAreaRoot`. Typically styled with a background color or gradient. Contains the `SliderAreaRegion`.

:akar-api{name="SliderAreaArea"}

::akar-data-attributes
---
data: [{"attribute":"[data-disabled]","values":"Present when disabled"}]
---
::

### Region

The region part. Must live inside `SliderAreaArea`. Represents the bounding box of all thumbs — for a single thumb it spans from the origin to the thumb position, and for multiple thumbs it spans from the minimum to the maximum thumb position on each axis.

:akar-api{name="SliderAreaRegion"}

::akar-data-attributes
---
data: [{"attribute":"[data-disabled]","values":"Present when disabled"}]
---
::

### Thumb

A draggable thumb that positions itself within the 2D area. It has `role="slider"` and handles focus and keyboard navigation for both axes. You can render multiple thumbs.

:akar-api{name="SliderAreaThumb"}

::akar-data-attributes
---
data: [{"attribute":"[data-disabled]","values":"Present when disabled"}]
---
::

## Examples

### Define step size

Use the `stepX` and `stepY` props to increase the stepping interval for each axis.

```vue{9-10}
// index.vue
<script setup>
import { SliderAreaArea, SliderAreaRegion, SliderAreaRoot, SliderAreaThumb } from 'akar'
</script>

<template>
  <SliderAreaRoot
    :default-value="[[50, 50]]"
    :step-x="10"
    :step-y="10"
  >
    <SliderAreaArea>
      <SliderAreaRegion />
    </SliderAreaArea>
    <SliderAreaThumb />
  </SliderAreaRoot>
</template>
```

### Custom axis ranges

Use the `minX`, `maxX`, `minY`, and `maxY` props to define custom ranges for each axis.

```vue{8-11}
// index.vue
<script setup>
import { SliderAreaArea, SliderAreaRegion, SliderAreaRoot, SliderAreaThumb } from 'akar'
</script>

<template>
  <SliderAreaRoot
    :min-x="0"
    :max-x="360"
    :min-y="0"
    :max-y="100"
    :default-value="[[180, 50]]"
  >
    <SliderAreaArea>
      <SliderAreaRegion />
    </SliderAreaArea>
    <SliderAreaThumb />
  </SliderAreaRoot>
</template>
```

### Multiple thumbs

Add multiple `SliderAreaThumb` components to create a multi-point slider area.

```vue{7,16-17}
// index.vue
<script setup>
import { SliderAreaArea, SliderAreaRegion, SliderAreaRoot, SliderAreaThumb } from 'akar'
</script>

<template>
  <SliderAreaRoot :default-value="[[25, 25], [75, 75]]">
    <SliderAreaArea>
      <SliderAreaRegion />
    </SliderAreaArea>
    <SliderAreaThumb />
    <SliderAreaThumb />
  </SliderAreaRoot>
</template>
```

### Prevent thumb overlap

Use `minXStepsBetweenThumbs` and `minYStepsBetweenThumbs` to enforce a minimum distance between thumbs on each axis. Each axis is constrained independently — restricting one axis does not prevent movement on the other.

```vue{10-11}
// index.vue
<script setup>
import { SliderAreaArea, SliderAreaRegion, SliderAreaRoot, SliderAreaThumb } from 'akar'
</script>

<template>
  <SliderAreaRoot
    :default-value="[[25, 25], [75, 75]]"
    :step-x="10"
    :step-y="10"
    :min-x-steps-between-thumbs="1"
    :min-y-steps-between-thumbs="1"
  >
    <SliderAreaArea>
      <SliderAreaRegion />
    </SliderAreaArea>
    <SliderAreaThumb />
    <SliderAreaThumb />
  </SliderAreaRoot>
</template>
```

### Inverted axes

Use the `invertedX` and `invertedY` props to invert the direction of each axis.

```vue{9-10}
// index.vue
<script setup>
import { SliderAreaArea, SliderAreaRegion, SliderAreaRoot, SliderAreaThumb } from 'akar'
</script>

<template>
  <SliderAreaRoot
    :default-value="[[20, 30]]"
    inverted-x
    inverted-y
  >
    <SliderAreaArea>
      <SliderAreaRegion />
    </SliderAreaArea>
    <SliderAreaThumb />
  </SliderAreaRoot>
</template>
```

### Thumb alignment

Use the `thumbAlignment` prop to control how the thumb is positioned relative to the track edges.

- `overflow` (default): the thumb can visually overflow the track boundaries.
- `contain`: the thumb is contained within the track boundaries.

```vue{9}
// index.vue
<script setup>
import { SliderAreaArea, SliderAreaRegion, SliderAreaRoot, SliderAreaThumb } from 'akar'
</script>

<template>
  <SliderAreaRoot
    :default-value="[[50, 50]]"
    thumb-alignment="contain"
  >
    <SliderAreaArea>
      <SliderAreaRegion />
    </SliderAreaArea>
    <SliderAreaThumb />
  </SliderAreaRoot>
</template>
```

## Accessibility

Adheres to the [Slider WAI-ARIA design pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider).

### Keyboard Interactions

::akar-keyboard
---
data: [{"keys":["ArrowRight"],"description":"Increases the X value by the `stepX` amount."},{"keys":["ArrowLeft"],"description":"Decreases the X value by the `stepX` amount."},{"keys":["ArrowDown"],"description":"Increases the Y value by the `stepY` amount. SliderArea uses screen-coordinate convention where Y increases downward. Use `invertedY` to flip this."},{"keys":["ArrowUp"],"description":"Decreases the Y value by the `stepY` amount. SliderArea uses screen-coordinate convention where Y increases downward. Use `invertedY` to flip this."},{"keys":["Shift + ArrowRight"],"description":"Increases the X value by a larger `stepX`."},{"keys":["Shift + ArrowLeft"],"description":"Decreases the X value by a larger `stepX`."},{"keys":["Shift + ArrowDown"],"description":"Increases the Y value by a larger `stepY`."},{"keys":["Shift + ArrowUp"],"description":"Decreases the Y value by a larger `stepY`."},{"keys":["Home"],"description":"Sets the X value to its minimum, regardless of `dir` or `invertedX`."},{"keys":["End"],"description":"Sets the X value to its maximum, regardless of `dir` or `invertedX`."},{"keys":["PageUp"],"description":"Decreases the Y value by a larger `stepY`."},{"keys":["PageDown"],"description":"Increases the Y value by a larger `stepY`."}]
---
::

#### Inverted axes

When axes are inverted, some keyboard controls are inverted as well:

- When `invertedX` is set (or `dir` is `rtl`), <kbd>ArrowRight</kbd>, <kbd>ArrowLeft</kbd>, <kbd>Shift + ArrowRight</kbd>, and <kbd>Shift + ArrowLeft</kbd> are inverted.
- When `invertedY` is set, <kbd>ArrowUp</kbd>, <kbd>ArrowDown</kbd>, <kbd>PageUp</kbd>, <kbd>PageDown</kbd>, <kbd>Shift + ArrowUp</kbd>, and <kbd>Shift + ArrowDown</kbd> are inverted.

## Custom APIs

Create your own API by abstracting the primitive parts into your own component.

### Abstract all parts

This example abstracts all of the `SliderArea` parts so it can be used as a self-closing element.

#### Usage

```vue
<script setup lang="ts">
import { SliderArea } from './your-slider-area';
</script>

<template>
  <SliderArea :default-value="[[50, 50]]" />
</template>
```

#### Implementation

 ```ts
// your-slider-area.ts
export { default as SliderArea } from './SliderArea.vue';
```

```vue
 <!-- SliderArea.vue -->
<script setup lang="ts">
import type { SliderAreaRootEmits, SliderAreaRootProps } from 'akar';
import { SliderAreaArea, SliderAreaRegion, SliderAreaRoot, SliderAreaThumb, useForwardPropsEmits } from 'akar';

const props = defineProps<SliderAreaRootProps>();
const emits = defineEmits<SliderAreaRootEmits>();

const forward = useForwardPropsEmits(props, emits);
</script>

<template>
  <SliderAreaRoot
    v-slot="{ modelValue }"
    v-bind="forward"
  >
    <SliderAreaArea>
      <SliderAreaRegion />
    </SliderAreaArea>

    <SliderAreaThumb
      v-for="(_, i) in modelValue"
      :key="i"
    />
  </SliderAreaRoot>
</template>
```

## Caveats

### Mouse events are not fired

Because of a limitation in the implementation, the following example won't work as expected and the `@mousedown` and `@mouseup` event handlers won't be fired:

```vue
<SliderAreaRoot
  @mousedown="() => { console.log('onMouseDown')  }"
  @mouseup="() => { console.log('onMouseUp')  }"
>
  …
</SliderAreaRoot>
```

We recommend using pointer events instead (eg. `@pointerdown`, `@pointerup`). Regardless of the above limitation, these events are better suited for cross-platform/device handling as they are fired for all pointer input types (mouse, touch, pen, etc.).
