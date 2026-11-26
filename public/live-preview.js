// Static servers cannot compile JSX. Load the Vite build without changing routes.
window.loadPortfolioPreview = async function () {
  try {
    const response = await fetch('/dist/.vite/manifest.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Build manifest unavailable');
    const manifest = await response.json();
    const entry = Object.values(manifest).find((item) => item.isEntry);
    if (!entry) throw new Error('Build entry unavailable');
    window.portfolioAssetBase = '/dist';
    for (const css of entry.css || []) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = '/dist/' + css;
      document.head.appendChild(link);
    }
    await import('/dist/' + entry.file);
  } catch (error) {
    document.getElementById('root').textContent = 'Run npm run build in the project terminal, then refresh this page.';
    console.error('Portfolio preview could not load:', error);
  }
};
