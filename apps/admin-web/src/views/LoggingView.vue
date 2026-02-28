<script setup lang="ts">
import { FileText } from "lucide-vue-next";

import AdminLayout from "@/layouts/AdminLayout.vue";
</script>

<template>
  <AdminLayout>
    <div class="mx-auto max-w-5xl space-y-4">
      <div class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div class="flex items-center gap-2">
          <FileText class="h-5 w-5 text-[var(--accent-600)]" />
          <h1 class="page-title">Logging</h1>
        </div>
        <p class="mt-2 text-sm text-slate-600">
          This module is planned for the next phase. It will present gateway + API logs and filtering workflows directly in Corrad.
        </p>
      </div>
    </div>
  </AdminLayout>
</template>

