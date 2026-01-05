import { createRouter, createWebHistory, Router } from 'vue-router';
import BookingList from './views/BookingList.vue';
import BookingDetail from './views/BookingDetail.vue';

export const createBookingRouter = (base = '/booking'): Router =>
  createRouter({
    history: createWebHistory(window.__POWERED_BY_QIANKUN__ ? base : '/'),
    routes: [
      { path: '/', redirect: '/booking' },
      { path: '/booking', component: BookingList },
      { path: '/booking/:id', component: BookingDetail, props: true }
    ]
  });
