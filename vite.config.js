import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    // Dummy, well-formed Firebase config so importing src/firebase.js in
    // unit tests doesn't throw auth/invalid-api-key before real .env.local
    // values exist. Never used for a real network call in these tests.
    env: {
      VITE_FIREBASE_API_KEY: 'AIzaSyDUMMY0000000000000000000000000',
      VITE_FIREBASE_AUTH_DOMAIN: 'dummy-test.firebaseapp.com',
      VITE_FIREBASE_DATABASE_URL: 'https://dummy-test-default-rtdb.firebaseio.com',
      VITE_FIREBASE_PROJECT_ID: 'dummy-test',
      VITE_FIREBASE_STORAGE_BUCKET: 'dummy-test.appspot.com',
      VITE_FIREBASE_MESSAGING_SENDER_ID: '000000000000',
      VITE_FIREBASE_APP_ID: '1:000000000000:web:0000000000000000000000',
    },
  },
})
