"use strict";
{
    const start = document.getElementById("start");
    const settings = document.getElementById("settings");
    const quit = document.getElementById("quit");
    const modal = document.getElementById("modal");
    const close = document.getElementById("close");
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
    const playlist = [
        { title: "Re:Collect.mp3", src: "sounds/recollect.mp3", cover: "img/recollect.jpeg" },
        { title: "Stay Alive.mp3", src: "sounds/staypeak.mp3", cover: "img/stayalive.jpeg" },
        { title: "StyxHelix.mp3", src: "sounds/styxhelix.mp3", cover: "img/styx.jpeg" }
    ];
    let index = 0;
    let dragging = false;
    let saved = 0.7;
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
    function load(target, autoplay) {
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
        if (autoplay) {
            audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
        }
        else {
            setPlaying(false);
        }
    }
    function setVolume(clientX) {
        if (!bar || !fill || !thumb || !audio)
            return;
        const rect = bar.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        audio.volume = ratio;
        if (ratio > 0)
            saved = ratio;
        const percent = `${Math.round(ratio * 100)}%`;
        fill.style.width = percent;
        thumb.style.left = percent;
    }
    if (audio) {
        audio.volume = saved;
    }
    toggle?.addEventListener("click", () => {
        if (!audio)
            return;
        if (audio.paused) {
            audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
        }
        else {
            audio.pause();
            setPlaying(false);
        }
    });
    prev?.addEventListener("click", () => {
        if (!audio)
            return;
        if (audio.currentTime > 3 || playlist.length === 1) {
            audio.currentTime = 0;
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
            audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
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
        if (!audio || !fill || !thumb)
            return;
        const volume = audio.volume > 0 ? 0 : saved;
        audio.volume = volume;
        const percent = `${Math.round(volume * 100)}%`;
        fill.style.width = percent;
        thumb.style.left = percent;
    });
    start?.addEventListener("click", () => {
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
    });
}
