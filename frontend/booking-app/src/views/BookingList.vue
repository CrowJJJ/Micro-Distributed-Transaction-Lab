<template>
  <section>
    <p v-if="store.loading">載入中...</p>
    <p v-else-if="!store.bookings.length">尚無預訂</p>
    <div class="grid" v-else>
      <article v-for="booking in store.bookings" :key="booking.id" class="card" @click="goDetail(booking.id)">
        <header>
          <h3>{{ booking.id }}</h3>
          <span>{{ booking.status }}</span>
        </header>
        <p>{{ booking.serviceType }} · {{ booking.date }}</p>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useBookingStore } from '../stores/booking';
import { listBookings } from '../api/client';

const router = useRouter();
const store = useBookingStore();

onMounted(async () => {
  store.setLoading(true);
  try {
    const bookings = await listBookings();
    store.setBookings(bookings);
  } finally {
    store.setLoading(false);
  }
});

const goDetail = (id: string) => {
  router.push(`/booking/${id}`);
};
</script>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
}

.card {
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 0.75rem;
  padding: 1rem;
  cursor: pointer;
}

header {
  display: flex;
  justify-content: space-between;
}
</style>
