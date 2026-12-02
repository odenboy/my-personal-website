const phrases = [
  "a Student at L.G. Pinkston High School",
  "an Aspiring mechanical Engineer",
  "an Aspiring army officer",
  "an Aspiring mentor and leader"
];

const target = document.getElementById("typed-role");

const typeSpeed = 75;
const deleteSpeed = 40;
const holdAfterType = 1600;
const holdAfterDelete = 350;

let phraseIndex = 0;
let charIndex = 0;
let isDeleting = false;

function tick() {
  if (!target) return;

  const currentPhrase = phrases[phraseIndex];

  if (!isDeleting) {
    charIndex++;
    target.textContent = currentPhrase.slice(0, charIndex);

    if (charIndex === currentPhrase.length) {
      isDeleting = true;
      setTimeout(tick, holdAfterType);
      return;
    }
    setTimeout(tick, typeSpeed);
  } else {
    charIndex--;
    target.textContent = currentPhrase.slice(0, charIndex);

    if (charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      setTimeout(tick, holdAfterDelete);
      return;
    }
    setTimeout(tick, deleteSpeed);
  }
}

tick();

const sections = document.querySelectorAll("section");
const navLinks = document.querySelectorAll("header nav a");

window.addEventListener("scroll", () => {
  let current = "";

  sections.forEach((section) => {
    const sectionTop = section.offsetTop - 150;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute("id");
    }
  });

  navLinks.forEach((link) => {
    link.classList.remove("active");
    if (link.getAttribute("href") === `#${current}`) {
      link.classList.add("active");
    }
  });
});
