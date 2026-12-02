{
  type SavedAudio = {
    index: number;
    time: number;
    playing: boolean;
    volume: number;
  };

  type SelectedSong = {
    title: string;
    diff: string;
    audio: string;
    video: string;
  };

  const AUDIO_KEY = "temz_beats_audio";
  const SONG_KEY = "temz_beats_song";

  const start = document.getElementById("start") as HTMLButtonElement | null;
  const settings = document.getElementById("settings") as HTMLButtonElement | null;
  const quit = document.getElementById("quit") as HTMLButtonElement | null;
  const modal = document.getElementById("modal") as HTMLDivElement | null;
  const close = document.getElementById("close") as HTMLButtonElement | null;
  const back = document.getElementById("back") as HTMLButtonElement | null;
  const exit = document.getElementById("exit") as HTMLButtonElement | null;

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

  const stageVideo = document.getElementById("stagevideo") as HTMLVideoElement | null;
  const stageAudio = document.getElementById("stageaudio") as HTMLAudioElement | null;
  const songTitle = document.getElementById("songtitle") as HTMLDivElement | null;
  const board = document.getElementById("board") as HTMLDivElement | null;
  const tilesLayer = document.getElementById("tiles") as HTMLDivElement | null;
  const scoreDisplay = document.getElementById("score") as HTMLDivElement | null;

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
    sessionStorage.setItem(AUDIO_KEY, JSON.stringify(state));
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
    const raw = sessionStorage.getItem(AUDIO_KEY);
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

  function launchSong(card: HTMLButtonElement): void {
    const song: SelectedSong = {
      title: card.dataset.title || "RE:COLLECT",
      diff: card.dataset.diff || "normal",
      audio: card.dataset.audio || "sounds/recollect.mp3",
      video: card.dataset.video || "img/recollect.mp4"
    };
    sessionStorage.setItem(SONG_KEY, JSON.stringify(song));
    saveAudioState();
    window.location.href = "play.html";
  }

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
      launchSong(card);
    });
  });

  leftArrow?.addEventListener("click", (): void => {
    selectCard(selectedCard - 1);
  });

  rightArrow?.addEventListener("click", (): void => {
    selectCard(selectedCard + 1);
  });

  function initPlayPage(): void {
    if (!stageVideo || !stageAudio || !board || !tilesLayer) return;

    const rawSong = sessionStorage.getItem(SONG_KEY);
    const rawAudio = sessionStorage.getItem(AUDIO_KEY);

    let song: SelectedSong = {
      title: "RE:COLLECT",
      diff: "normal",
      audio: "sounds/recollect.mp3",
      video: "img/recollect.mp4"
    };

    if (rawSong) {
      try {
        song = JSON.parse(rawSong) as SelectedSong;
      } catch {}
    }

    if (rawAudio) {
      try {
        const audioState = JSON.parse(rawAudio) as SavedAudio;
        stageAudio.volume = audioState.volume;
      } catch {}
    }

    stageVideo.src = song.video;
    stageAudio.src = song.audio;
    if (songTitle) {
      songTitle.textContent = `${song.title} [${song.diff.toUpperCase()}]`;
    }

    stageVideo.play().catch(() => { });

    const keyElements = Array.from(document.querySelectorAll(".key")) as HTMLDivElement[];

    function setKeyPressed(key: string, pressed: boolean): void {
      const el = keyElements.find((k) => k.dataset.key === key);
      if (!el) return;
      el.classList.toggle("pressed", pressed);
    }

    window.addEventListener("keydown", (e: KeyboardEvent): void => {
      if (!e.repeat) setKeyPressed(e.key.toLowerCase(), true);
    });

    window.addEventListener("keyup", (e: KeyboardEvent): void => {
      setKeyPressed(e.key.toLowerCase(), false);
    });

    const positions = [0, 25, 50, 75];
    let count = 0;

    const spawner = setInterval((): void => {
      if (!tilesLayer) return;

      const randomIndex = Math.floor(Math.random() * 4);
      const randomPosition = positions[randomIndex];

      const tile = document.createElement("div");
      tile.className = "tile";
      tile.style.left = `${randomPosition}%`;
      tile.style.top = "10px";
      tilesLayer.appendChild(tile);

      const animation = tile.animate(
        [
          { transform: 'translateY(-200px)' },
          { transform: 'translateY(580px)' }
        ],
        {
          duration: 1800,
          easing: 'linear',
          fill: 'forwards'
        }
      );

      animation.onfinish = (): void => {
        tile.remove();
      };

      count++;
      if (count >= 5) clearInterval(spawner);
    }, 500);
  }

  initPlayPage();

  start?.addEventListener("click", (): void => {
    saveAudioState();
    window.location.href = "game.html";
  });

  back?.addEventListener("click", (): void => {
    saveAudioState();
    window.location.href = "index.html";
  });

  exit?.addEventListener("click", (): void => {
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
    if (cardsContainer) {
      if (e.key === "ArrowLeft") selectCard(selectedCard - 1);
      if (e.key === "ArrowRight") selectCard(selectedCard + 1);
      if (e.key === "Enter" && cardButtons[selectedCard]) {
        launchSong(cardButtons[selectedCard]);
      }
    }
  });
}
