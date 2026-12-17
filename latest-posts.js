// Lists the latest posts from the keithgreer.dev RSS feed. If the feed can't be loaded,
// the link to the blog already in the page stays in place.
(async () => {
  const list = document.getElementById('latest-posts');
  try {
    const response = await fetch('https://keithgreer.dev/rss.xml');
    if (!response.ok) throw new Error(`Feed returned ${response.status}`);

    const xml = new DOMParser().parseFromString(await response.text(), 'application/xml');
    const posts = [...xml.querySelectorAll('item')].slice(0, 4);
    if (!posts.length) throw new Error('No posts found in the feed');

    list.replaceChildren(...posts.map((post) => {
      const text = (tag) => post.querySelector(tag)?.textContent.trim() ?? '';

      // UTM tags so visits from this list show up in the keithgreer.dev analytics
      const url = new URL(text('link'));
      url.searchParams.set('utm_source', 'keitholo.gy');
      url.searchParams.set('utm_medium', 'referral');
      url.searchParams.set('utm_campaign', 'latest-posts');

      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.textContent = text('title');

      const published = new Date(text('pubDate'));
      const date = document.createElement('time');
      date.dateTime = published.toISOString();
      date.textContent = published.toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric'
      });

      const item = document.createElement('li');
      item.append(' ', link, ' ', date); // the first space separates the link from the CSS dash
      return item;
    }));
  } catch (error) {
    console.error('Could not load latest posts:', error);
  }
})();
