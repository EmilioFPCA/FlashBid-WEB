import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        auction: resolve(__dirname, 'auction.html'),
        profile: resolve(__dirname, 'profile.html'),
        watchlist: resolve(__dirname, 'watchlist.html'),
        myAuctions: resolve(__dirname, 'my-auctions.html'),
        myBids: resolve(__dirname, 'my-bids.html'),
        admin: resolve(__dirname, 'admin.html'),
        terms: resolve(__dirname, 'terms.html'),
        landing: resolve(__dirname, 'src/pages/landing/index.html'),
        auth: resolve(__dirname, 'src/pages/auth/index.html'),
        dashboard: resolve(__dirname, 'src/pages/dashboard/index.html'),
      },
    },
  },
});
