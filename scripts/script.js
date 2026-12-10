// Some pretty basic interaction/respondance, will build on this
const themes = {
    about: "#54cecc",
    music: "#4dc1ff",
    sound_design: "#7a62c4",
    contact: "#ff9ec4",
};

// Sounds load once at the start, so they play right away instead of downloading on every hover
const sounds = {
    click: new Audio("media/audio/ui/click.ogg"),
    clack: new Audio("media/audio/ui/clack.ogg"),
    hover: new Audio("media/audio/ui/hover.ogg"),
};

const root = document.documentElement;
const header = document.querySelector("header");
const logoLink = document.querySelector("#logo");
const bgm = document.querySelector("header audio");
bgm.volume = 0.5;
const sections = document.querySelectorAll("main > section");
const navLinks = document.querySelectorAll("header li a");

let sfxOn = true;
let unlocked = false;
let activeId = "about";

function setTheme(id) {
    root.style.setProperty("--theme", themes[id]);
    if (id === "sound_design") {
        root.style.setProperty("--text", "#fff");
    } else {
        root.style.setProperty("--text", "#000");
    }
}

const bgLogo = document.createElement("div");
bgLogo.className = "bg-logo";
bgLogo.setAttribute("aria-hidden", "true");
bgLogo.textContent = "00";
document.body.prepend(bgLogo);

const bgGrid = document.createElement("div");
bgGrid.className = "bg-grid";
bgGrid.setAttribute("aria-hidden", "true");
document.body.prepend(bgGrid);

const bgGallery = document.createElement("div");
bgGallery.className = "bg-gallery";
bgGallery.setAttribute("aria-hidden", "true");
const bgTrack = document.createElement("div");
bgTrack.className = "bg-gallery-track";
for (let i = 0; i < 2; i++) {
    document.querySelectorAll(".photo_grid img").forEach((photo) => {
        const img = document.createElement("img");
        img.src = photo.srcset.split(" ")[0];
        img.alt = "";
        img.decoding = "async";
        bgTrack.appendChild(img);
    });
}
bgGallery.appendChild(bgTrack);
document.body.prepend(bgGallery);

const meta = document.createElement("div");
meta.className = "user-meta";
meta.innerHTML = 'welcome, <b>oopart</b><span class="now">now viewing: about</span>';
logoLink.after(meta);
const nowLabel = meta.querySelector(".now");

const tag = document.createElement("div");
tag.className = "version-tag";
tag.textContent = "user@00parts // ver. 1.0.0";
document.body.appendChild(tag);

const hud = document.createElement("div");
hud.className = "sound-buttons";
hud.innerHTML =
    '<button type="button" class="music-btn" aria-label="Toggle music">' +
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 18.5a3 3 0 1 1-2-2.83V5.5l12-2.5v13a3 3 0 1 1-2-2.83V7.1l-8 1.67z"/></svg>' +
    '</button>' +
    '<button type="button" class="sfx-btn on" aria-label="Toggle interface sounds">' +
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>' +
    '</button>';
document.body.appendChild(hud);
const musicBtn = hud.querySelector(".music-btn");
const sfxBtn = hud.querySelector(".sfx-btn");

sections.forEach((section, i) => {
    const h1 = section.querySelector("h1");
    h1.dataset.num = String(i + 1).padStart(2, "0");

    const panel = section.querySelector("h1 + *");
    const tab = document.createElement("span");
    tab.className = "tab";
    tab.setAttribute("aria-hidden", "true");
    tab.textContent = section.id.replace("_", " ");
    panel.prepend(tab);

    h1.classList.add("reveal");
    panel.classList.add("reveal");
    panel.style.transitionDelay = "0.1s";
});

function slamIn() {
    const targets = [logoLink, meta, ...Array.from(navLinks).map((a) => a.parentElement), bgm, hud, tag];
    targets.forEach((el, i) => {
        el.style.setProperty("--i", i);
        el.classList.add("slam");
    });
}

function playSound(name) {
    if (!sfxOn || !unlocked) return;
    const sound = sounds[name].cloneNode();
    sound.volume = 0.3;
    sound.play().catch(() => {});
}

document.addEventListener("pointerover", (event) => {
    const target = event.target.closest("a, button, .music_display, .sd_snippet, .photo_grid img");
    if (target && !target.contains(event.relatedTarget)) {
        playSound("hover");
    }
});

document.addEventListener("click", (event) => {
    if (event.target.closest("a, button")) {
        playSound("clack");
    } else {
        playSound("click");
    }
});

sfxBtn.addEventListener("click", () => {
    sfxOn = !sfxOn;
    sfxBtn.classList.toggle("on", sfxOn);
});

musicBtn.addEventListener("click", () => {
    if (bgm.paused) {
        bgm.play();
    } else {
        bgm.pause();
    }
});

function updateMusicBtn() {
    musicBtn.classList.toggle("on", !bgm.paused);
}

bgm.addEventListener("play", updateMusicBtn);
bgm.addEventListener("pause", updateMusicBtn);
updateMusicBtn();

function startSite() {
    unlocked = true;
    bgm.play().then(updateMusicBtn).catch(() => {});
    slamIn();
}

bgm.play().then(() => {
    startSite();
}).catch(() => {
    const enter = document.createElement("div");
    enter.className = "enter";
    enter.innerHTML = "<h2>00.parts</h2><p>click anywhere to enter</p>";
    document.body.appendChild(enter);

    function go() {
        enter.classList.add("gone");
        startSite();
        playSound("clack");
        window.removeEventListener("keydown", go);
    }
    enter.addEventListener("click", go, { once: true });
    window.addEventListener("keydown", go);
});

// Using observer to determine which section is in view and change theme accordingly
function setActive(id) {
    activeId = id;
    setTheme(id);
    nowLabel.textContent = "now viewing: " + id.replace("_", " ");
    navLinks.forEach((a) => {
        a.classList.toggle("active", a.hash === "#" + id);
    });
}

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            setActive(entry.target.id);
        }
    });
}, { rootMargin: "-45% 0px -45% 0px" });

sections.forEach((section) => observer.observe(section));

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.15 });

document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

navLinks.forEach((a) => {
    const id = a.hash.replace("#", "");
    a.addEventListener("mouseenter", () => setTheme(id));
    a.addEventListener("mouseleave", () => setTheme(activeId));
    a.addEventListener("click", () => {
        a.classList.remove("ping");
        void a.offsetWidth;
        a.classList.add("ping");
    });
});

const photoTrack = document.querySelector(".photo_track");

if (photoTrack) {
    const copy = photoTrack.querySelector(".photo_grid").cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    photoTrack.appendChild(copy);

    const lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.hidden = true;
    lightbox.innerHTML = "<img src='' alt=''><p></p>";
    document.body.appendChild(lightbox);
    const bigImg = lightbox.querySelector("img");
    const caption = lightbox.querySelector("p");

    photoTrack.addEventListener("click", (event) => {
        const photo = event.target.closest("img");
        if (!photo) return;
        bigImg.src = photo.getAttribute("src");
        bigImg.alt = photo.alt;
        caption.textContent = photo.alt;
        lightbox.hidden = false;
    });

    lightbox.addEventListener("click", () => {
        lightbox.hidden = true;
    });

    window.addEventListener("keydown", (event) => {
        if (event.key === "Escape") lightbox.hidden = true;
    });
}

function updateHeaderHeight() {
    root.style.setProperty("--header-h", header.offsetHeight + "px");
}
new ResizeObserver(updateHeaderHeight).observe(header);

// Simple interactive grid movement according to pointer moveme3nt
// Moves only the grid layer, so the rest of the page doesn't get restyled on every mouse move
window.addEventListener("pointermove", (event) => {
    bgGrid.style.translate = event.clientX * 0.05 + "px " + event.clientY * 0.05 + "px";
});

// Pause things that scroll out of view
const pauseObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        entry.target.classList.toggle("offscreen", !entry.isIntersecting);
        if (!entry.isIntersecting && entry.target.tagName === "VIDEO") {
            entry.target.pause();
        }
    });
});

document.querySelectorAll(".photo_window, video").forEach((el) => pauseObserver.observe(el));
