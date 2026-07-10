import { defineConfig } from 'vite';

export default defineConfig({
  // Base path for GitHub Pages deployment.
  // Update this to match your repository name on GitHub (e.g., '/<repo-name>/').
  base: '/MadhurAetherBlog/',
  server: {
    port: 3000,
    open: true
  }
});
