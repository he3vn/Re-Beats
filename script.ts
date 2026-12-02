//This project is mostly ts lol yh for the tiles/piano and the other stuff im not the best at it so i didnt make some of the code enjoy tho
{
  type Tile = {
    lane: number;
    y: number;
    height: number;
    hold: boolean;
    holding: boolean;
    done: boolean;
    el: HTMLDivElement;
  };

  type Level = {
    speed: number;
    spawnMs: number;
    holdChance: number;
    doubleChance: number;
  };

  const getEl = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;

  const audio = getEl<HTMLAudioElement>("audio");
  const cover = getEl<HTMLDivElement>("cover");
  const print = getEl<HTMLDivElement>("print");
  const vinyl = getEl<HTMLDivElement>("vinyl");
  const track = getEl<HTMLDivElement>("track");
  const toggle = getEl<HTMLButtonElement>("toggle");
  const bar = getEl<HTMLDivElement>("bar");
  const fill = getEl<HTMLDivElement>("fill");
  const thumb = getEl<HTMLDivElement>("thumb");
  const modal = getEl<HTMLDivElement>("modal");

  const cards = Array.from(document.querySelectorAll(".card")) as HTMLButtonElement[];
  const stageVideo = getEl<HTMLVideoElement>("stagevideo");
  const stageAudio = getEl<HTMLAudioElement>("stageaudio");
  const board = getEl<HTMLDivElement>("board");
  const tilesBox = getEl<HTMLDivElement>("tiles");
  const scoreText = getEl<HTMLDivElement>("score");
  const hitsText = getEl<HTMLDivElement>("hits");
  const gameOver = getEl<HTMLDivElement>("gameover");

  const songs = [
    { title: "Re:Collect.mp3", src: "sounds/recollect.mp3", cover: "img/recollect.jpeg" },
    { title: "Stay Alive.mp3", src: "sounds/staypeak.mp3", cover: "img/stayalive.jpeg" },
    { title: "StyxHelix.mp3", src: "sounds/styxhelix.mp3", cover: "img/styx.jpeg" }
  ];

  let songIndex = 0;
  let savedVol = 0.7;
  let dragging = false;
  let userPaused = false;
  let activeCard = 0;

  function saveAudio(): void {
    if (!audio) return;
    sessionStorage.setItem("beats_audio", JSON.stringify({
      index: songIndex,
      time: audio.currentTime,
      playing: !audio.paused,
      volume: audio.volume
    }));
  }

  function updateVolumeBar(vol: number): void {
    const pct = `${Math.round(vol * 100)}%`;
    if (fill) fill.style.width = pct;
    if (thumb) thumb.style.left = pct;
  }

  function setSpin(playing: boolean): void {
    if (toggle) toggle.textContent = playing ? "❚❚" : "▶";
    vinyl?.classList.toggle("spinning", playing);
  }

  function loadSong(target: number, autoPlay: boolean, startTime = 0): void {
    if (!audio || !track) return;
    songIndex = (target + songs.length) % songs.length;
    const item = songs[songIndex];
    audio.src = item.src;
    track.textContent = item.title;
    if (cover) cover.style.backgroundImage = `url("${item.cover}")`;
    if (print) print.style.backgroundImage = `url("${item.cover}")`;

    audio.onloadedmetadata = (): void => {
      if (startTime > 0 && startTime < audio.duration) audio.currentTime = startTime;
      if (autoPlay) {
        audio.play().then(() => setSpin(true)).catch(() => setSpin(false));
      } else {
        setSpin(false);
      }
    };
  }

  function setVolume(x: number): void {
    if (!bar || !audio) return;
    const rect = bar.getBoundingClientRect();
    const vol = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
    audio.volume = vol;
    if (vol > 0) savedVol = vol;
    updateVolumeBar(vol);
    saveAudio();
  }

  const rawAudio = sessionStorage.getItem("beats_audio");
  if (audio && rawAudio) {
    const data = JSON.parse(rawAudio);
    savedVol = data.volume || 0.7;
    userPaused = !data.playing;
    audio.volume = data.volume;
    updateVolumeBar(data.volume);
    loadSong(data.index, data.playing, data.time);
  } else if (audio) {
    audio.volume = savedVol;
    updateVolumeBar(savedVol);
  }

  function unlockAudio(): void {
    if (audio && audio.paused && !userPaused) {
      audio.play().then(() => { setSpin(true); saveAudio(); }).catch(() => {});
    }
    if (stageVideo && stageVideo.paused && gameOver?.classList.contains("hidden")) {
      stageVideo.play().catch(() => {});
    }
    if (stageAudio && stageAudio.paused && gameOver?.classList.contains("hidden")) {
      stageAudio.play().catch(() => {});
    }
  }

  window.addEventListener("pointerdown", unlockAudio);
  window.addEventListener("keydown", unlockAudio);
  audio?.addEventListener("timeupdate", saveAudio);
  audio?.addEventListener("ended", () => loadSong(songIndex + 1, true));

  toggle?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!audio) return;
    if (audio.paused) {
      userPaused = false;
      audio.play().then(() => { setSpin(true); saveAudio(); });
    } else {
      userPaused = true;
      audio.pause();
      setSpin(false);
      saveAudio();
    }
  });

  getEl("prev")?.addEventListener("click", () => {
    if (audio && audio.currentTime > 3) audio.currentTime = 0;
    else loadSong(songIndex - 1, !audio?.paused);
  });

  getEl("next")?.addEventListener("click", () => loadSong(songIndex + 1, !audio?.paused));
  bar?.addEventListener("mousedown", (e) => { dragging = true; setVolume(e.clientX); });
  window.addEventListener("mousemove", (e) => { if (dragging) setVolume(e.clientX); });
  window.addEventListener("mouseup", () => { dragging = false; });

  getEl("mute")?.addEventListener("click", () => {
    if (!audio) return;
    audio.volume = audio.volume > 0 ? 0 : savedVol;
    updateVolumeBar(audio.volume);
    saveAudio();
  });

  function selectCard(target: number): void {
    if (!cards.length) return;
    activeCard = (target + cards.length) % cards.length;
    cards.forEach((c, i) => c.classList.toggle("active", i === activeCard));
    cards[activeCard].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }

  function startSong(card: HTMLButtonElement): void {
    sessionStorage.setItem("beats_song", JSON.stringify({
      title: card.dataset.title || "RE:COLLECT",
      diff: card.dataset.diff || "normal",
      audio: card.dataset.audio || "sounds/recollect.mp3",
      video: card.dataset.video || "img/recollect.mp4"
    }));
    saveAudio();
    window.location.href = "play.html";
  }

  cards.forEach((card, i) => {
    card.addEventListener("click", () => { selectCard(i); startSong(card); });
  });

  getEl("left")?.addEventListener("click", () => selectCard(activeCard - 1));
  getEl("right")?.addEventListener("click", () => selectCard(activeCard + 1));
  getEl("start")?.addEventListener("click", () => { saveAudio(); window.location.href = "game.html"; });
  getEl("back")?.addEventListener("click", () => { saveAudio(); window.location.href = "index.html"; });
  getEl("exit")?.addEventListener("click", () => { window.location.href = "game.html"; });
  getEl("settings")?.addEventListener("click", () => modal?.classList.remove("hidden"));
  getEl("close")?.addEventListener("click", () => modal?.classList.add("hidden"));
  getEl("quit")?.addEventListener("click", () => window.close());

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") modal?.classList.add("hidden");
    if (cards.length) {
      if (e.key === "ArrowLeft") selectCard(activeCard - 1);
      if (e.key === "ArrowRight") selectCard(activeCard + 1);
      if (e.key === "Enter") startSong(cards[activeCard]);
    }
  });

  function playEasy(): Level {
    return { speed: 320, spawnMs: 680, holdChance: 0.18, doubleChance: 0 };
  }

  function playNormal(): Level {
    return { speed: 440, spawnMs: 500, holdChance: 0.25, doubleChance: 0.1 };
  }

  function playHard(): Level {
    return { speed: 580, spawnMs: 360, holdChance: 0.35, doubleChance: 0.22 };
  }

  function playInsane(): Level {
    return { speed: 730, spawnMs: 260, holdChance: 0.42, doubleChance: 0.34 };
  }

  if (stageVideo && stageAudio && board && tilesBox) {
    const rawSong = sessionStorage.getItem("beats_song");
    const song = rawSong
      ? JSON.parse(rawSong)
      : { title: "RE:COLLECT", diff: "normal", audio: "sounds/recollect.mp3", video: "img/recollect.mp4" };

    if (rawAudio) stageAudio.volume = JSON.parse(rawAudio).volume ?? 0.7;
    stageVideo.src = song.video;
    stageAudio.src = song.audio;

    const titleHud = getEl("songtitle");
    if (titleHud) titleHud.textContent = `${song.title} [${song.diff.toUpperCase()}]`;

    const level =
      song.diff === "easy" ? playEasy() :
      song.diff === "hard" ? playHard() :
      song.diff === "insane" ? playInsane() : playNormal();

    const keys = ["d", "f", "j", "k"];
    const lanes = [0, 25, 50, 75];
    const keyBtns = Array.from(document.querySelectorAll(".key")) as HTMLDivElement[];
    const tiles: Tile[] = [];

    let hp = 100;
    let hits = 0;
    let alive = true;
    let lastLane = -1;
    let lastTime = performance.now();
    let timer = 0;

    function updateHud(): void {
      if (scoreText) {
        scoreText.textContent = `${hp}`;
        scoreText.classList.toggle("low", hp <= 40);
      }
      if (hitsText) hitsText.textContent = `HITS: ${hits}`;
    }

    function showEndScreen(won: boolean, reason: string): void {
      if (!alive) return;
      alive = false;
      stageVideo?.pause();
      stageAudio?.pause();

      const endTitle = getEl("endtitle");
      if (endTitle) {
        endTitle.textContent = won ? "STAGE CLEAR" : "GAME OVER";
        endTitle.className = won ? "clear" : "danger";
      }
      if (getEl("endsong")) getEl("endsong")!.textContent = `${song.title} [${song.diff.toUpperCase()}]`;
      if (getEl("endhits")) getEl("endhits")!.textContent = `TILES HIT: ${hits}`;
      if (getEl("endreason")) getEl("endreason")!.textContent = reason;
      gameOver?.classList.remove("hidden");
    }

    function loseHp(reason: string): void {
      if (!alive) return;
      hp = Math.max(0, hp - 20);
      updateHud();
      board?.classList.add("hurt");
      setTimeout(() => board?.classList.remove("hurt"), 140);
      if (hp === 0) showEndScreen(false, reason);
    }

    function addHit(gain: number): void {
      hits++;
      hp = Math.min(100, hp + gain);
      updateHud();
    }

    function spawnTile(skipLane = -1): number {
      let lane = Math.floor(Math.random() * 4);
      while (lane === skipLane || lane === lastLane) {
        lane = Math.floor(Math.random() * 4);
      }
      lastLane = lane;

      const hold = Math.random() < level.holdChance;
      const height = hold ? 260 : 145;
      const el = document.createElement("div");
      el.className = hold ? "tile hold" : "tile";
      el.style.left = `${lanes[lane]}%`;
      el.style.height = `${height}px`;
      el.textContent = hold ? "HOLD" : "";

      const item: Tile = { lane, y: -height, height, hold, holding: false, done: false, el };
      el.style.transform = `translateY(${item.y}px)`;

      el.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        unlockAudio();
        hitLane(lane);
      });
      el.addEventListener("pointerup", () => releaseLane(lane));

      tilesBox?.appendChild(el);
      tiles.push(item);
      return lane;
    }

    function hitLane(lane: number): void {
      if (!alive || !board) return;
      const hitLine = board.clientHeight - 120;
      const target = tiles.find(
        (t) => t.lane === lane && !t.done && t.y + t.height >= hitLine - 110 && t.y <= hitLine + 95
      );

      if (!target) {
        loseHp("WRONG KEY (-20)");
        return;
      }

      if (target.hold) {
        target.holding = true;
        target.el.classList.add("holding");
      } else {
        target.done = true;
        target.el.classList.add("hit");
        addHit(2);
      }
    }

    function releaseLane(lane: number): void {
      if (!alive || !board) return;
      const hitLine = board.clientHeight - 120;

      for (const t of tiles) {
        if (t.lane === lane && t.hold && t.holding && !t.done) {
          t.holding = false;
          t.el.classList.remove("holding");
          if (t.y >= hitLine - 75) {
            t.done = true;
            t.el.classList.add("hit");
            addHit(4);
          } else {
            t.done = true;
            t.el.classList.add("miss");
            loseHp("LET GO EARLY (-20)");
          }
        }
      }
    }

    window.addEventListener("keydown", (e) => {
      const idx = keys.indexOf(e.key.toLowerCase());
      if (idx === -1 || e.repeat || !alive) return;
      keyBtns[idx]?.classList.add("pressed");
      hitLane(idx);
    });

    window.addEventListener("keyup", (e) => {
      const idx = keys.indexOf(e.key.toLowerCase());
      if (idx === -1) return;
      keyBtns[idx]?.classList.remove("pressed");
      releaseLane(idx);
    });

    stageAudio.addEventListener("ended", () => showEndScreen(true, `FINAL HP: ${hp}`));
    getEl("restart")?.addEventListener("click", () => window.location.reload());
    getEl("quitplay")?.addEventListener("click", () => { window.location.href = "game.html"; });

    updateHud();
    stageVideo.play().catch(() => {});
    stageAudio.play().catch(() => {});
    spawnTile();

    function loop(now: number): void {
      if (!alive || !board) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      timer += dt * 1000;

      if (timer >= level.spawnMs) {
        timer = 0;
        const first = spawnTile();
        if (Math.random() < level.doubleChance) spawnTile(first);
      }

      const bottom = board.clientHeight;
      const hitLine = bottom - 120;

      for (let i = tiles.length - 1; i >= 0; i--) {
        const t = tiles[i];
        t.y += level.speed * dt;
        t.el.style.transform = `translateY(${t.y}px)`;

        if (t.hold && t.holding && !t.done && t.y >= hitLine - 25) {
          t.done = true;
          t.holding = false;
          t.el.classList.remove("holding");
          t.el.classList.add("hit");
          addHit(4);
        }
        // WHEN YOU MISS ZA TILE YOU GET ZA PENALTY
        if (!t.done && t.y > bottom - 10) {
          t.done = true;
          t.el.classList.add("miss");
          loseHp("MISSED TILE (-20)");
        }

        if (t.y > bottom + 40) {
          t.el.remove();
          tiles.splice(i, 1);
        }
      }

      if (alive) requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  }
}
