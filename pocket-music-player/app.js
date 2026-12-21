(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const audio = $("audio");
  const input = $("fileInput");
  const list = $("trackList");
  const tracks = [];
  let current = -1;
  let repeatMode = 0; // 0 off, 1 all, 2 one
  let shuffleOn = false;

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60).toString().padStart(2, "0");
    return m + ":" + s;
  };
  const titleFromName = (name) => name.replace(/\.[^.]+$/, "").replace(/[_]+/g, " ").trim() || "Unknown track";
  const openPicker = () => input.click();

  ["addButton", "addTop", "addSmall"].forEach(id => $(id).addEventListener("click", openPicker));
  input.addEventListener("change", (event) => {
    const files = Array.from(event.target.files || []).filter(file =>
      file.type.startsWith("audio/") || /\.(mp3|m4a|aac|wav|ogg|flac|opus)$/i.test(file.name)
    );
    files.forEach(file => tracks.push({
      id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()),
      file,
      url: URL.createObjectURL(file),
      title: titleFromName(file.name),
      artist: "On this device"
    }));
    if (current < 0 && tracks.length) loadTrack(0, false);
    render();
    input.value = "";
  });

  function loadTrack(index, autoplay = true) {
    if (!tracks.length) return;
    current = (index + tracks.length) % tracks.length;
    const track = tracks[current];
    audio.src = track.url;
    $("trackTitle").textContent = track.title;
    $("trackArtist").textContent = track.artist;
    $("artwork").innerHTML = "<span>♫</span>";
    $("seek").value = "0";
    $("currentTime").textContent = "0:00";
    $("duration").textContent = "0:00";
    render();
    if (autoplay) audio.play().then(updatePlayButton).catch(updatePlayButton);
  }
  function updatePlayButton() {
    const playing = !audio.paused && !audio.ended;
    $("play").textContent = playing ? "Ⅱ" : "▶";
    $("play").setAttribute("aria-label", playing ? "Pause" : "Play");
  }
  function nextTrack() {
    if (!tracks.length) return;
    if (shuffleOn && tracks.length > 1) {
      let next = current;
      while (next === current) next = Math.floor(Math.random() * tracks.length);
      loadTrack(next);
    } else if (current < tracks.length - 1) loadTrack(current + 1);
    else if (repeatMode === 1) loadTrack(0);
    else { audio.pause(); audio.currentTime = 0; updatePlayButton(); }
  }
  $("play").addEventListener("click", () => {
    if (!tracks.length) return openPicker();
    if (audio.paused) {
      if (audio.ended) audio.currentTime = 0;
      audio.play().catch(() => {});
    } else audio.pause();
    updatePlayButton();
  });
  $("next").addEventListener("click", nextTrack);
  $("previous").addEventListener("click", () => {
    if (!tracks.length) return;
    if (audio.currentTime > 3) { audio.currentTime = 0; return; }
    loadTrack(current - 1);
  });
  $("shuffle").addEventListener("click", () => {
    shuffleOn = !shuffleOn;
    $("shuffle").classList.toggle("active", shuffleOn);
    $("shuffle").setAttribute("aria-pressed", String(shuffleOn));
  });
  $("repeat").addEventListener("click", () => {
    repeatMode = (repeatMode + 1) % 3;
    $("repeat").classList.toggle("active", repeatMode !== 0);
    $("repeat").textContent = repeatMode === 2 ? "↻¹" : "↻";
    $("repeat").setAttribute("aria-label", ["Repeat off", "Repeat all", "Repeat one"][repeatMode]);
    $("repeat").title = ["Repeat off", "Repeat all", "Repeat one"][repeatMode];
  });
  audio.addEventListener("play", updatePlayButton);
  audio.addEventListener("pause", updatePlayButton);
  audio.addEventListener("loadedmetadata", () => $("duration").textContent = formatTime(audio.duration));
  audio.addEventListener("timeupdate", () => {
    $("currentTime").textContent = formatTime(audio.currentTime);
    if (Number.isFinite(audio.duration) && audio.duration > 0) $("seek").value = String(Math.round(audio.currentTime / audio.duration * 1000));
  });
  audio.addEventListener("ended", () => {
    if (repeatMode === 2) { audio.currentTime = 0; audio.play().catch(() => {}); }
    else nextTrack();
  });
  $("seek").addEventListener("input", () => {
    if (Number.isFinite(audio.duration)) audio.currentTime = Number($("seek").value) / 1000 * audio.duration;
  });
  $("volume").addEventListener("input", () => {
    audio.volume = Number($("volume").value);
    $("volumeValue").textContent = Math.round(audio.volume * 100) + "%";
  });
  audio.volume = 0.8;

  function render() {
    const query = $("search").value.trim().toLowerCase();
    const visible = tracks.map((track, index) => ({track, index})).filter(({track}) =>
      (track.title + " " + track.artist + " " + track.file.name).toLowerCase().includes(query)
    );
    $("trackCount").textContent = tracks.length + (tracks.length === 1 ? " track" : " tracks");
    $("emptyState").classList.toggle("hidden", tracks.length > 0);
    list.innerHTML = "";
    visible.forEach(({track, index}) => {
      const li = document.createElement("li");
      li.className = "track-row" + (index === current ? " playing" : "");
      const art = document.createElement("div");
      art.className = "row-art";
      art.textContent = "♫";
      const meta = document.createElement("div");
      meta.className = "row-meta";
      const title = document.createElement("div");
      title.className = "row-title";
      title.textContent = track.title;
      const sub = document.createElement("div");
      sub.className = "row-sub";
      sub.textContent = track.artist + " · " + track.file.name;
      meta.append(title, sub);
      const play = document.createElement("button");
      play.className = "row-play";
      play.type = "button";
      play.textContent = index === current && !audio.paused ? "Ⅱ" : "▶";
      play.setAttribute("aria-label", "Play " + track.title);
      play.addEventListener("click", () => {
        if (index === current) {
          if (audio.paused) audio.play().catch(() => {}); else audio.pause();
        } else loadTrack(index);
      });
      const remove = document.createElement("button");
      remove.className = "row-remove";
      remove.type = "button";
      remove.textContent = "×";
      remove.setAttribute("aria-label", "Remove " + track.title);
      remove.addEventListener("click", () => removeTrack(index));
      li.append(art, meta, play, remove);
      list.append(li);
    });
    if (tracks.length && !visible.length) {
      const li = document.createElement("li");
      li.className = "empty-state";
      li.textContent = "No songs match your search.";
      list.append(li);
    }
  }
  function removeTrack(index) {
    const removed = tracks[index];
    URL.revokeObjectURL(removed.url);
    tracks.splice(index, 1);
    if (!tracks.length) {
      audio.pause(); audio.removeAttribute("src"); audio.load(); current = -1;
      $("trackTitle").textContent = "Choose a song";
      $("trackArtist").textContent = "Your library is waiting";
      $("seek").value = "0"; $("currentTime").textContent = "0:00"; $("duration").textContent = "0:00";
    } else if (index === current) {
      current = -1; loadTrack(Math.min(index, tracks.length - 1), false);
    } else if (index < current) current--;
    render();
    updatePlayButton();
  }
  $("search").addEventListener("input", render);
  window.addEventListener("beforeunload", () => tracks.forEach(track => URL.revokeObjectURL(track.url)));
  render();
})();