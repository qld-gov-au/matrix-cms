<script setup>
import { ref } from "vue";
import { formatDate } from "@project-kit/utils";

const count = ref(0);
const today = formatDate(new Date());
</script>

<template>
  <h1>Project Kit demo</h1>
  <p>
    An example app built with Vue, Vite and Turborepo. Edit
    <code>apps/demo/src/App.vue</code> and save to see it update.
  </p>
  <p>Today is {{ today }}, formatted by the shared <code>@project-kit/utils</code> package.</p>
  <button type="button" @click="count++">Count is {{ count }}</button>
</template>
