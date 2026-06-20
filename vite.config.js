// Hello! This file helps start the development server for our app.
// Think of it as telling the computer how to run our toy box of code.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// We export a small setup that says: use React and when we ask for '/api',
// send those requests to our backend server running on port 3000.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
