<template>
  <article v-if="booking">
    <h3>{{ booking.id }}</h3>
    <p>會員：{{ booking.memberId }}</p>
    <p>服務：{{ booking.serviceType }}</p>
    <p>日期：{{ booking.date }}</p>
    <p>狀態：{{ booking.status }}</p>
    <RouterLink to="/booking">返回列表</RouterLink>
  </article>
  <p v-else>找不到資料</p>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useBookingStore } from '../stores/booking';

const route = useRoute();
const store = useBookingStore();

const booking = computed(() => store.bookings.find((b) => b.id === route.params.id));
</script>
