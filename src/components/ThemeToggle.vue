<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

const props = defineProps<{ label: string }>();

// The server renders "not pressed"; once hydrated the button reflects the theme actually in use.
const dark = ref(false);

const systemDark = () => matchMedia('(prefers-color-scheme: dark)');
const chosen = () => document.documentElement.dataset.theme;

// With no choice on the page the CSS follows the system, so the button has to follow it too.
function sync() {
  const theme = chosen();
  dark.value = theme ? theme === 'dark' : systemDark().matches;
}

// A stored choice pins the theme: only a page that follows the system reacts to the system changing.
function onSystemChange() {
  if (!chosen()) sync();
}

onMounted(() => {
  sync();
  systemDark().addEventListener('change', onSystemChange);
});

onBeforeUnmount(() => systemDark().removeEventListener('change', onSystemChange));

function toggle() {
  const next = dark.value ? 'light' : 'dark';
  dark.value = next === 'dark';
  const root = document.documentElement;
  // Landing on the theme the system already uses hands control back to the system instead of pinning it.
  const followSystem = next === (systemDark().matches ? 'dark' : 'light');
  if (followSystem) delete root.dataset.theme;
  else root.dataset.theme = next;
  try {
    if (followSystem) localStorage.removeItem('theme');
    else localStorage.setItem('theme', next);
  } catch {
    // Private mode or storage disabled: the choice lasts for this page only.
  }
}
</script>

<template>
  <button type="button" class="theme" :aria-pressed="dark" :aria-label="props.label" @click="toggle">
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="8.25" fill="none" stroke="currentColor" stroke-width="1.75" />
      <path d="M12 3.75a8.25 8.25 0 0 1 0 16.5z" fill="currentColor" />
    </svg>
  </button>
</template>

<style scoped>
.theme {
  display: inline-grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  margin: -0.5rem -0.5rem -0.5rem 0;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  transition: color 0.15s ease-out;
}
.theme:hover {
  color: var(--ink);
}
.theme[aria-pressed='true'] svg {
  transform: rotate(180deg);
}
svg {
  transition: transform 0.3s var(--ease-out-expo);
}
@media (prefers-reduced-motion: reduce) {
  svg {
    transition: none;
  }
}
</style>
