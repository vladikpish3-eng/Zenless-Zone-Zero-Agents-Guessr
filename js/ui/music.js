const tracks = {
  'deadly-interrogation': 'deadly-interrogation.mp3',
  'original-me': 'original-me.mp3',
  damidami: 'damidami.mp3',
  'main-menu': 'main-menu.mp3',
  'sixth-street': 'sixth-street.mp3'
};

export function setupMusic() {
  const select = document.getElementById('music-track');
  const toggle = document.getElementById('music-toggle');
  const volume = document.getElementById('music-volume');
  const status = document.getElementById('music-status');
  const audio = document.getElementById('background-audio');
  let selection = 0;
  let controller;
  let objectUrl;
  audio.volume = Number(volume.value) / 100;

  function setStatus(message) { status.textContent = message; }
  function syncButton() { toggle.textContent = audio.paused ? 'PLAY' : 'PAUSE'; }

  async function loadTrack() {
    const current = ++selection;
    controller?.abort();
    controller = new AbortController();
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = undefined; }
    toggle.disabled = true;
    syncButton();
    if (!select.value) { setStatus('Select a track to begin.'); return; }

    const filename = tracks[select.value];
    const url = new URL(`../../assets/audio/${filename}`, import.meta.url);
    setStatus(`Loading ${select.selectedOptions[0].textContent}…`);
    try {
      const response = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      if (!response.ok) throw new Error(`Audio file unavailable (HTTP ${response.status}).`);
      const bytes = await response.arrayBuffer();
      if (current !== selection) return;
      const header = new Uint8Array(bytes, 0, Math.min(3, bytes.byteLength));
      const isMp3 = (header[0] === 73 && header[1] === 68 && header[2] === 51) || (header[0] === 255 && (header[1] & 224) === 224);
      if (!isMp3) throw new Error('The server returned something other than an MP3 file.');
      objectUrl = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
      audio.src = objectUrl;
      audio.load();
      toggle.disabled = false;
      setStatus(`Ready: ${select.selectedOptions[0].textContent}. Press PLAY.`);
    } catch (error) {
      if (current !== selection || error.name === 'AbortError') return;
      setStatus(`Cannot load track: ${error.message}`);
    }
  }

  select.addEventListener('change', loadTrack);
  toggle.addEventListener('click', async () => {
    if (!audio.paused) { audio.pause(); setStatus('Paused.'); syncButton(); return; }
    try { await audio.play(); setStatus(`Now playing: ${select.selectedOptions[0].textContent}`); }
    catch (error) {
      if (error.name === 'NotAllowedError') setStatus('Browser blocked playback. Press PLAY again.');
      else if (audio.error?.code === 4) setStatus('The browser could not decode the MP3 data.');
      else setStatus(`Playback failed: ${error.message || error.name}`);
    }
    syncButton();
  });
  volume.addEventListener('input', () => { audio.volume = Number(volume.value) / 100; });
  audio.addEventListener('error', () => { if (select.value && objectUrl && audio.currentSrc.startsWith('blob:')) setStatus('The browser could not decode the MP3 data.'); syncButton(); });
  audio.addEventListener('pause', syncButton);
  audio.addEventListener('play', syncButton);
}
