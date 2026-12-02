"use strict";
//Ok this is where i do the ts it would be super huge its the main thing of this project
{
    const getEl = (id) => document.getElementById(id);
    const audio = getEl("audio");
    const cover = getEl("cover");
    const print = getEl("print");
    const vinyl = getEl("vinyl");
    const track = getEl("track");
    const toggle = getEl("toggle");
    const bar = getEl("bar");
    const fill = getEl("fill");
    const thumb = getEl("thumb");
    const modal = getEl("modal");
    const cards = Array.from(document.querySelectorAll(".card"));
    const stageVideo = getEl("stagevideo");
    const stageAudio = getEl("stageaudio");
    const board = getEl("board");
    const tilesBox = getEl("tiles");
    const scoreText = getEl("score");
    const hitsText = getEl("hits");
    const gameOver = getEl("gameover");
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
    function saveAudio() {
        if (!audio)
            return;
        sessionStorage.setItem("beats_audio", JSON.stringify({
            index: songIndex,
            time: audio.currentTime,
            playing: !audio.paused,
            volume: audio.volume
        }));
    }
    function updateVolumeBar(vol) {
        const pct = `${Math.round(vol * 100)}%`;
        if (fill)
            fill.style.width = pct;
        if (thumb)
            thumb.style.left = pct;
    }
    function setSpin(playing) {
        if (toggle)
            toggle.textContent = playing ? "❚❚" : "▶";
        vinyl?.classList.toggle("spinning", playing);
    }
    function loadSong(target, autoPlay, startTime = 0) {
        if (!audio || !track)
            return;
        songIndex = (target + songs.length) % songs.length;
        const item = songs[songIndex];
        audio.src = item.src;
        track.textContent = item.title;
        if (cover)
            cover.style.backgroundImage = `url("${item.cover}")`;
        if (print)
            print.style.backgroundImage = `url("${item.cover}")`;
        audio.onloadedmetadata = () => {
            if (startTime > 0 && startTime < audio.duration)
                audio.currentTime = startTime;
            if (autoPlay) {
                audio.play().then(() => setSpin(true)).catch(() => setSpin(false));
            }
            else {
                setSpin(false);
            }
        };
    }
    function setVolume(x) {
        if (!bar || !audio)
            return;
        const rect = bar.getBoundingClientRect();
        const vol = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
        audio.volume = vol;
        if (vol > 0)
            savedVol = vol;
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
    }
    else if (audio) {
        audio.volume = savedVol;
        updateVolumeBar(savedVol);
    }
    function unlockAudio() {
        if (audio && audio.paused && !userPaused) {
            audio.play().then(() => { setSpin(true); saveAudio(); }).catch(() => { });
        }
        if (stageVideo && stageVideo.paused && gameOver?.classList.contains("hidden")) {
            stageVideo.play().catch(() => { });
        }
        if (stageAudio && stageAudio.paused && gameOver?.classList.contains("hidden")) {
            stageAudio.play().catch(() => { });
        }
    }
    window.addEventListener("pointerdown", unlockAudio);
    window.addEventListener("keydown", unlockAudio);
    audio?.addEventListener("timeupdate", saveAudio);
    audio?.addEventListener("ended", () => loadSong(songIndex + 1, true));
    toggle?.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!audio)
            return;
        if (audio.paused) {
            userPaused = false;
            audio.play().then(() => { setSpin(true); saveAudio(); });
        }
        else {
            userPaused = true;
            audio.pause();
            setSpin(false);
            saveAudio();
        }
    });
    getEl("prev")?.addEventListener("click", () => {
        if (audio && audio.currentTime > 3)
            audio.currentTime = 0;
        else
            loadSong(songIndex - 1, !audio?.paused);
    });
    getEl("next")?.addEventListener("click", () => loadSong(songIndex + 1, !audio?.paused));
    bar?.addEventListener("mousedown", (e) => { dragging = true; setVolume(e.clientX); });
    window.addEventListener("mousemove", (e) => { if (dragging)
        setVolume(e.clientX); });
    window.addEventListener("mouseup", () => { dragging = false; });
    getEl("mute")?.addEventListener("click", () => {
        if (!audio)
            return;
        audio.volume = audio.volume > 0 ? 0 : savedVol;
        updateVolumeBar(audio.volume);
        saveAudio();
    });
    function selectCard(target) {
        if (!cards.length)
            return;
        activeCard = (target + cards.length) % cards.length;
        cards.forEach((c, i) => c.classList.toggle("active", i === activeCard));
        cards[activeCard].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
    function startSong(card) {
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
        if (e.key === "Escape")
            modal?.classList.add("hidden");
        if (cards.length) {
            if (e.key === "ArrowLeft")
                selectCard(activeCard - 1);
            if (e.key === "ArrowRight")
                selectCard(activeCard + 1);
            if (e.key === "Enter")
                startSong(cards[activeCard]);
        }
    });
    //Ok these are the different levels and ima js do speeds for the different my first version was horrendous i used ai to make the first part of it
    function playEasy() {
        return { speed: 320, spawnMs: 680, holdChance: 0.18, doubleChance: 0 };
    }
    function playNormal() {
        return { speed: 440, spawnMs: 500, holdChance: 0.25, doubleChance: 0.1 };
    }
    function playHard() {
        return { speed: 580, spawnMs: 360, holdChance: 0.35, doubleChance: 0.22 };
    }
    function playInsane() {
        return { speed: 730, spawnMs: 260, holdChance: 0.42, doubleChance: 0.34 };
    }
}
