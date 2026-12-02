{
  const start = document.getElementById("start") as HTMLButtonElement | null;
  const settings = document.getElementById("settings") as HTMLButtonElement | null;
  const quit = document.getElementById("quit") as HTMLButtonElement | null;
  const modal = document.getElementById("modal") as HTMLDivElement | null;
  const close = document.getElementById("close") as HTMLButtonElement | null;

  const audio = document.getElementById("audio") as HTMLAudioElement | null;
  const cover = document.getElementById("cover") as HTMLDivElement | null;
  const print = document.getElementById("print") as HTMLDivElement | null;
  const vinyl = document.getElementById("vinyl") as HTMLDivElement | null;
  const track = document.getElementById("track") as HTMLDivElement | null;
  const prev = document.getElementById("prev") as HTMLButtonElement | null;
  const toggle = document.getElementById("toggle") as HTMLButtonElement | null;
  const next = document.getElementById("next") as HTMLButtonElement | null;
  const bar = document.getElementById("bar") as HTMLDivElement | null;
  const fill = document.getElementById("fill") as HTMLDivElement | null;
  const thumb = document.getElementById("thumb") as HTMLDivElement | null;
  const mute = document.getElementById("mute") as HTMLSpanElement | null;

  const playlist: { title: string; src: string; cover: string }[] = [
    { title: "Re:Collect.mp3", src: "sounds/recollect.mp3", cover: "img/recollect.jpeg" },
    { title: "Stay Alive.mp3", src: "sounds/staypeak.mp3", cover: "img/stayalive.jpeg" },
    { title: "StyxHelix.mp3", src: "sounds/styxhelix.mp3", cover: "img/styx.jpeg" }
  ];

  let index = 0;
  let dragging = false;
  let saved = 0.7;

  function setPlaying(playing: boolean): void {
    if (!toggle || !vinyl) return;
    if (playing) {
      toggle.textContent = "❚❚";
      vinyl.classList.add("spinning");
    } else {
      toggle.textContent = "▶";
      vinyl.classList.remove("spinning");
    }
  }

  function load(target: number, autoplay: boolean): void {
    if (!audio || !track) return;
    index = (target + playlist.length) % playlist.length;
    const song = playlist[index];
    audio.src = song.src;
    track.textContent = song.title;
    if (cover) cover.style.backgroundImage = `url("${song.cover}")`;
    if (print) print.style.backgroundImage = `url("${song.cover}")`;
    if (autoplay) {
      audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      setPlaying(false);
    }
  }

  function setVolume(clientX: number): void {
    if (!bar || !fill || !thumb || !audio) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    audio.volume = ratio;
    if (ratio > 0) saved = ratio;
    const percent = `${Math.round(ratio * 100)}%`;
    fill.style.width = percent;
    thumb.style.left = percent;
  }

  if (audio) {
    audio.volume = saved;
  }

  toggle?.addEventListener("click", (): void => {
    if (!audio) return;
    if (audio.paused) {
      audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      audio.pause();
      setPlaying(false);
    }
  });

  prev?.addEventListener("click", (): void => {
    if (!audio) return;
    if (audio.currentTime > 3 || playlist.length === 1) {
      audio.currentTime = 0;
    } else {
      load(index - 1, !audio.paused);
    }
  });

  next?.addEventListener("click", (): void => {
    if (!audio) return;
    if (playlist.length === 1) {
      audio.currentTime = 0;
      audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      load(index + 1, !audio.paused);
    }
  });

  audio?.addEventListener("ended", (): void => {
    load(index + 1, true);
  });

  bar?.addEventListener("mousedown", (e: MouseEvent): void => {
    dragging = true;
    setVolume(e.clientX);
  });

  window.addEventListener("mousemove", (e: MouseEvent): void => {
    if (dragging) {
      setVolume(e.clientX);
    }
  });

  window.addEventListener("mouseup", (): void => {
    dragging = false;
  });

  mute?.addEventListener("click", (): void => {
    if (!audio || !fill || !thumb) return;
    const volume = audio.volume > 0 ? 0 : saved;
    audio.volume = volume;
    const percent = `${Math.round(volume * 100)}%`;
    fill.style.width = percent;
    thumb.style.left = percent;
  });

  start?.addEventListener("click", (): void => {
    window.location.href = "game.html";
  });

  settings?.addEventListener("click", (): void => {
    modal?.classList.remove("hidden");
  });

  close?.addEventListener("click", (): void => {
    modal?.classList.add("hidden");
  });

  quit?.addEventListener("click", (): void => {
    window.close();
  });

  window.addEventListener("keydown", (e: KeyboardEvent): void => {
    if (e.key === "Escape" && modal && !modal.classList.contains("hidden")) {
      modal.classList.add("hidden");
    }
  });
}
