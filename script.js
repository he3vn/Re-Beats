"use strict";
{
    const AUDIO_KEY = "temz_beats_audio";
    const SONG_KEY = "temz_beats_song";
    const start = document.getElementById("start");
    const settings = document.getElementById("settings");
    const quit = document.getElementById("quit");
    const modal = document.getElementById("modal");
    const close = document.getElementById("close");
    const back = document.getElementById("back");
    const exit = document.getElementById("exit");
    const audio = document.getElementById("audio");
    const cover = document.getElementById("cover");
    const print = document.getElementById("print");
    const vinyl = document.getElementById("vinyl");
    const track = document.getElementById("track");
    const prev = document.getElementById("prev");
    const toggle = document.getElementById("toggle");
    const next = document.getElementById("next");
    const bar = document.getElementById("bar");
    const fill = document.getElementById("fill");
    const thumb = document.getElementById("thumb");
    const mute = document.getElementById("mute");
    const cardsContainer = document.getElementById("cards");
    const leftArrow = document.getElementById("left");
    const rightArrow = document.getElementById("right");
    const cardButtons = Array.from(document.querySelectorAll(".card"));
    const stageVideo = document.getElementById("stagevideo");
    const stageAudio = document.getElementById("stageaudio");
    const songTitle = document.getElementById("songtitle");
    const board = document.getElementById("board");
    const tilesLayer = document.getElementById("tiles");
    const scoreDisplay = document.getElementById("score");
    const playlist = [
        { title: "Re:Collect.mp3", src: "sounds/recollect.mp3", cover: "img/recollect.jpeg" },
        { title: "Stay Alive.mp3", src: "sounds/staypeak.mp3", cover: "img/stayalive.jpeg" },
        { title: "StyxHelix.mp3", src: "sounds/styxhelix.mp3", cover: "img/styx.jpeg" }
    ];
    let index = 0;
    let dragging = false;
    let saved = 0.7;
    let selectedCard = 0;
    function saveAudioState() {
        if (!audio)
            return;
        const state = {
            index,
            time: audio.currentTime,
            playing: !audio.paused,
            volume: audio.volume
        };
        sessionStorage.setItem(AUDIO_KEY, JSON.stringify(state));
    }
    function applyVolumeUI(vol) {
        if (!fill || !thumb)
            return;
        const percent = `${Math.round(vol * 100)}%`;
        fill.style.width = percent;
        thumb.style.left = percent;
    }
    function setPlaying(playing) {
        if (!toggle || !vinyl)
            return;
        if (playing) {
            toggle.textContent = "❚❚";
            vinyl.classList.add("spinning");
        }
        else {
            toggle.textContent = "▶";
            vinyl.classList.remove("spinning");
        }
    }
    function load(target, autoplay, startTime = 0) {
        if (!audio || !track)
            return;
        index = (target + playlist.length) % playlist.length;
        const song = playlist[index];
        audio.src = song.src;
        track.textContent = song.title;
        if (cover)
            cover.style.backgroundImage = `url("${song.cover}")`;
        if (print)
            print.style.backgroundImage = `url("${song.cover}")`;
        const applySeekAndPlay = () => {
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
            }
            else {
                setPlaying(false);
                saveAudioState();
            }
        };
        if (audio.readyState >= 1) {
            applySeekAndPlay();
        }
        else {
            audio.addEventListener("loadedmetadata", applySeekAndPlay, { once: true });
        }
    }
    function restoreAudioState() {
        if (!audio)
            return;
        const raw = sessionStorage.getItem(AUDIO_KEY);
        if (!raw) {
            audio.volume = saved;
            applyVolumeUI(saved);
            return;
        }
        try {
            const state = JSON.parse(raw);
            saved = state.volume > 0 ? state.volume : 0.7;
            audio.volume = state.volume;
            applyVolumeUI(state.volume);
            load(state.index, state.playing, state.time);
        }
        catch {
            audio.volume = saved;
            applyVolumeUI(saved);
        }
    }
    function setVolume(clientX) {
        if (!bar || !audio)
            return;
        const rect = bar.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        audio.volume = ratio;
        if (ratio > 0)
            saved = ratio;
        applyVolumeUI(ratio);
        saveAudioState();
    }
    restoreAudioState();
    audio?.addEventListener("timeupdate", () => {
        saveAudioState();
    });
    window.addEventListener("beforeunload", () => {
        saveAudioState();
    });
    toggle?.addEventListener("click", () => {
        if (!audio)
            return;
        if (audio.paused) {
            audio.play().then(() => {
                setPlaying(true);
                saveAudioState();
            }).catch(() => setPlaying(false));
        }
        else {
            audio.pause();
            setPlaying(false);
            saveAudioState();
        }
    });
    prev?.addEventListener("click", () => {
        if (!audio)
            return;
        if (audio.currentTime > 3 || playlist.length === 1) {
            audio.currentTime = 0;
            saveAudioState();
        }
        else {
            load(index - 1, !audio.paused);
        }
    });
    next?.addEventListener("click", () => {
        if (!audio)
            return;
        if (playlist.length === 1) {
            audio.currentTime = 0;
            audio.play().then(() => {
                setPlaying(true);
                saveAudioState();
            }).catch(() => setPlaying(false));
        }
        else {
            load(index + 1, !audio.paused);
        }
    });
    audio?.addEventListener("ended", () => {
        load(index + 1, true);
    });
    bar?.addEventListener("mousedown", (e) => {
        dragging = true;
        setVolume(e.clientX);
    });
    window.addEventListener("mousemove", (e) => {
        if (dragging) {
            setVolume(e.clientX);
        }
    });
    window.addEventListener("mouseup", () => {
        dragging = false;
    });
    mute?.addEventListener("click", () => {
        if (!audio)
            return;
        const volume = audio.volume > 0 ? 0 : saved;
        audio.volume = volume;
        applyVolumeUI(volume);
        saveAudioState();
    });
    function launchSong(card) {
        const song = {
            title: card.dataset.title || "RE:COLLECT",
            diff: card.dataset.diff || "normal",
            audio: card.dataset.audio || "sounds/recollect.mp3",
            video: card.dataset.video || "img/recollect.mp4"
        };
        sessionStorage.setItem(SONG_KEY, JSON.stringify(song));
        saveAudioState();
        window.location.href = "play.html";
    }
    function selectCard(target) {
        if (cardButtons.length === 0)
            return;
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
        card.addEventListener("click", () => {
            selectCard(i);
            launchSong(card);
        });
    });
    leftArrow?.addEventListener("click", () => {
        selectCard(selectedCard - 1);
    });
    rightArrow?.addEventListener("click", () => {
        selectCard(selectedCard + 1);
    });
    function initPlayPage() {
        if (!stageVideo || !stageAudio || !board || !tilesLayer)
            return;
        const rawSong = sessionStorage.getItem(SONG_KEY);
        const rawAudio = sessionStorage.getItem(AUDIO_KEY);
        let song = {
            title: "RE:COLLECT",
            diff: "normal",
            audio: "sounds/recollect.mp3",
            video: "img/recollect.mp4"
        };
        if (rawSong) {
            try {
                song = JSON.parse(rawSong);
            }
            catch { }
        }
        if (rawAudio) {
            try {
                const audioState = JSON.parse(rawAudio);
                stageAudio.volume = audioState.volume;
            }
            catch { }
        }
        stageVideo.src = song.video;
        stageAudio.src = song.audio;
        if (songTitle) {
            songTitle.textContent = `${song.title} [${song.diff.toUpperCase()}]`;
        }
        stageVideo.play().catch(() => { });
        const keyElements = Array.from(document.querySelectorAll(".key"));
        function setKeyPressed(key, pressed) {
            const el = keyElements.find((k) => k.dataset.key === key);
            if (!el)
                return;
            el.classList.toggle("pressed", pressed);
        }
        window.addEventListener("keydown", (e) => {
            if (!e.repeat)
                setKeyPressed(e.key.toLowerCase(), true);
        });
        window.addEventListener("keyup", (e) => {
            setKeyPressed(e.key.toLowerCase(), false);
        });
        const positions = [0, 25, 50, 75];
        let count = 0;
        const spawner = setInterval(() => {
            if (!tilesLayer)
                return;
            const randomIndex = Math.floor(Math.random() * 4);
            const randomPosition = positions[randomIndex];
            const tile = document.createElement("div");
            tile.className = "tile";
            tile.style.left = `${randomPosition}%`;
            tile.style.top = "10px";
            tilesLayer.appendChild(tile);
            const animation = tile.animate([
                { transform: 'translateY(-200px)' },
                { transform: 'translateY(580px)' }
            ], {
                duration: 1800,
                easing: 'linear',
                fill: 'forwards'
            });
            animation.onfinish = () => {
                tile.remove();
            };
            count++;
            if (count >= 5)
                clearInterval(spawner);
        }, 500);
    }
    initPlayPage();
    start?.addEventListener("click", () => {
        saveAudioState();
        window.location.href = "game.html";
    });
    back?.addEventListener("click", () => {
        saveAudioState();
        window.location.href = "index.html";
    });
    exit?.addEventListener("click", () => {
        window.location.href = "game.html";
    });
    settings?.addEventListener("click", () => {
        modal?.classList.remove("hidden");
    });
    close?.addEventListener("click", () => {
        modal?.classList.add("hidden");
    });
    quit?.addEventListener("click", () => {
        window.close();
    });
    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal && !modal.classList.contains("hidden")) {
            modal.classList.add("hidden");
        }
        if (cardsContainer) {
            if (e.key === "ArrowLeft")
                selectCard(selectedCard - 1);
            if (e.key === "ArrowRight")
                selectCard(selectedCard + 1);
            if (e.key === "Enter" && cardButtons[selectedCard]) {
                launchSong(cardButtons[selectedCard]);
            }
        }
    });
}
