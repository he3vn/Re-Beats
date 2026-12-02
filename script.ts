{
  type SavedAudio = {
    index: number;
    time: number;
    playing: boolean;
    volume: number;
  };

  const STORAGE_KEY = "temz_beats_audio";

  const start = document.getElementById("start") as HTMLButtonElement | null;
  const settings = document.getElementById("settings") as HTMLButtonElement | null;
  const quit = document.getElementById("quit") as HTMLButtonElement | null;
  const modal = document.getElementById("modal") as HTMLDivElement | null;
  const close = document.getElementById("close") as HTMLButtonElement | null;
  const back = document.getElementById("back") as HTMLButtonElement | null;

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

  const cardsContainer = document.getElementById("cards") as HTMLDivElement | null;
  const leftArrow = document.getElementById("left") as HTMLButtonElement | null;
  const rightArrow = document.getElementById("right") as HTMLButtonElement | null;
  const cardButtons = Array.from(document.querySelectorAll(".card")) as HTMLButtonElement[];

  const playlist: { title: string; src: string; cover: string }[] = [
    { title: "Re:Collect.mp3", src: "sounds/recollect.mp3", cover: "img/recollect.jpeg" },
    { title: "Stay Alive.mp3", src: "sounds/staypeak.mp3", cover: "img/stayalive.jpeg" },
    { title: "StyxHelix.mp3", src: "sounds/styxhelix.mp3", cover: "img/styx.jpeg" }
  ];

  let index = 0;
  let dragging = false;
  let saved = 0.7;
  let selectedCard = 0;

  function saveAudioState(): void {
    if (!audio) return;
    const state: SavedAudio = {
      index,
      time: audio.currentTime,
      playing: !audio.paused,
      volume: audio.volume
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function applyVolumeUI(vol: number): void {
    if (!fill || !thumb) return;
    const percent = `${Math.round(vol * 100)}%`;
    fill.style.width = percent;
    thumb.style.left = percent;
  }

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

  function load(target: number, autoplay: boolean, startTime = 0): void {
    if (!audio || !track) return;
    index = (target + playlist.length) % playlist.length;
    const song = playlist[index];
    audio.src = song.src;
    track.textContent = song.title;
    if (cover) cover.style.backgroundImage = `url("${song.cover}")`;
    if (print) print.style.backgroundImage = `url("${song.cover}")`;

    const applySeekAndPlay = (): void => {
      if (startTime > 0 && startTime < audio.duration) {
        audio.currentTime = startTime;
      }
      if (autoplay) {
        audio.play().then(() => {
          setPlaying(true);
          saveAudioState();
        }).catch(() => {
          setPlaying(false);
        });
      } else {
        setPlaying(false);
        saveAudioState();
      }
    };

    if (audio.readyState >= 1) {
      applySeekAndPlay();
    } else {
      audio.addEventListener("loadedmetadata", applySeekAndPlay, { once: true });
    }
  }

  function restoreAudioState(): void {
    if (!audio) return;
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      audio.volume = saved;
      applyVolumeUI(saved);
      return;
    }
    try {
      const state = JSON.parse(raw) as SavedAudio;
      saved = state.volume > 0 ? state.volume : 0.7;
      audio.volume = state.volume;
      applyVolumeUI(state.volume);
      load(state.index, state.playing, state.time);
    } catch {
      audio.volume = saved;
      applyVolumeUI(saved);
    }
  }

  function setVolume(clientX: number): void {
    if (!bar || !audio) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    audio.volume = ratio;
    if (ratio > 0) saved = ratio;
    applyVolumeUI(ratio);
    saveAudioState();
  }

  restoreAudioState();

  audio?.addEventListener("timeupdate", (): void => {
    saveAudioState();
  });

  window.addEventListener("beforeunload", (): void => {
    saveAudioState();
  });

  toggle?.addEventListener("click", (): void => {
    if (!audio) return;
    if (audio.paused) {
      audio.play().then(() => {
        setPlaying(true);
        saveAudioState();
      }).catch(() => setPlaying(false));
    } else {
      audio.pause();
      setPlaying(false);
      saveAudioState();
    }
  });

  prev?.addEventListener("click", (): void => {
    if (!audio) return;
    if (audio.currentTime > 3 || playlist.length === 1) {
      audio.currentTime = 0;
      saveAudioState();
    } else {
      load(index - 1, !audio.paused);
    }
  });

  next?.addEventListener("click", (): void => {
    if (!audio) return;
    if (playlist.length === 1) {
      audio.currentTime = 0;
      audio.play().then(() => {
        setPlaying(true);
        saveAudioState();
      }).catch(() => setPlaying(false));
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
    if (!audio) return;
    const volume = audio.volume > 0 ? 0 : saved;
    audio.volume = volume;
    applyVolumeUI(volume);
    saveAudioState();
  });

  function selectCard(target: number): void {
    if (cardButtons.length === 0) return;
    selectedCard = (target + cardButtons.length) % cardButtons.length;
    cardButtons.forEach((card, i) => {
      card.classList.toggle("active", i === selectedCard);
    });
    cardButtons[selectedCard].scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest"
    });
  }

  cardButtons.forEach((card, i) => {
    card.addEventListener("click", (): void => {
      selectCard(i);
    });
  });

  leftArrow?.addEventListener("click", (): void => {
    selectCard(selectedCard - 1);
  });

  rightArrow?.addEventListener("click", (): void => {
    selectCard(selectedCard + 1);
  });

  start?.addEventListener("click", (): void => {
    saveAudioState();
    window.location.href = "game.html";
  });

  back?.addEventListener("click", (): void => {
    saveAudioState();
    window.location.href = "index.html";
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
    if (cardsContainer) {
      if (e.key === "ArrowLeft") selectCard(selectedCard - 1);
      if (e.key === "ArrowRight") selectCard(selectedCard + 1);
    }
  });
}
