export default function initVideoControls() {
  document.addEventListener('click', async event => {
    const button = event.target.closest('.video-play-button');
    if (!button) return;
    const container = button.closest('.video-container');
    try {
      await container.querySelector('video').play();
      container.querySelector('.video-play-status').textContent = '';
    } catch (_) {
      container.querySelector('.video-play-status').textContent = 'Unable to play this video. Try the video controls below.';
    }
  });
  for (const name of ['play', 'pause', 'ended']) {
    document.addEventListener(name, event => {
      if (!event.target.matches('.block-video video')) return;
      event.target.closest('.video-container').classList.toggle('is-playing', !event.target.paused && !event.target.ended);
    }, true);
  }
}
