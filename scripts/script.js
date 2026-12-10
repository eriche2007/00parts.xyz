// Some pretty basic interaction/respondance, will build on this
const themes = {
    about: "#54cecc",
    music: "#4dc1ff",
    sound_design: "#7a62c4",
};

const sounds = {
    click: "media/audio/ui/click.ogg",
    clack: "media/audio/ui/clack.ogg",
    hover: "media/audio/ui/hover.ogg",
};


// Using observer to determine which section is in view and change theme accordingly
const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            document.documentElement.style.setProperty("--theme", themes[entry.target.id]);
            if (entry.target.id === "sound_design") {
                document.documentElement.style.setProperty("--text", "#fff")
            } else {
                document.documentElement.style.setProperty("--text", "#000")
            }
        }
    });
}, {rootMargin: "-45% 0px -45% 0px"});

document.querySelectorAll("main > section").forEach((section) => {
    observer.observe(section);
});

// Simple interactive grid movement according to pointer moveme3nt
window.addEventListener("pointermove", (event) => {
    document.documentElement.style.setProperty("--mouse-x", event.clientX + "px");
    document.documentElement.style.setProperty("--mouse-y", event.clientY + "px");
});


function playSound(name) {
    const sound = new Audio(sounds[name]);
    sound.volume = 0.3;
    sound.play();
}

document.querySelectorAll("a, button").forEach((btn) => {
    btn.addEventListener("mouseenter", () => playSound("hover"));
});

document.addEventListener("click", (event) => {
    if (event.target.closest("a, button")) {
        playSound("clack");
    } else {
        playSound("click");
    }
});
