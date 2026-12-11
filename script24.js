
// Register only when served from a secure origin (Cloudflare HTTPS).
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js', {scope: './'})
      .catch(err => console.warn('Tender Register offline setup failed:', err));
  });
}
