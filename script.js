"use strict";
{
    const STORAGE_KEY = "temz_beats_audio";
    const start = document.getElementById("start");
    const settings = document.getElementById("settings");
    const quit = document.getElementById("quit");
    const modal = document.getElementById("modal");
    const close = document.getElementById("close");
    const back = document.getElementById("back");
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
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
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
        const raw = sessionStorage.getItem(STORAGE_KEY);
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
        });
    });
    leftArrow?.addEventListener("click", () => {
        selectCard(selectedCard - 1);
    });
    rightArrow?.addEventListener("click", () => {
        selectCard(selectedCard + 1);
    });
    start?.addEventListener("click", () => {
        saveAudioState();
        window.location.href = "game.html";
    });
    back?.addEventListener("click", () => {
        saveAudioState();
        window.location.href = "index.html";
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
        }
    });
}
