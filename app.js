const cv = window.CV_DATA;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function setText(selector, text) {
  const element = $(selector);
  if (element) {
    element.textContent = text;
  }
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text) {
    element.textContent = text;
  }
  return element;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2200);
}

async function copyText(text, successMessage) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    document.body.append(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
  }
  showToast(successMessage);
}

function renderContact() {
  const contact = cv.person.contact;
  const quickContact = $("#quickContact");
  const items = [
    ["MAIL", contact.email],
    ["TEL", contact.phone]
  ];

  items.forEach(([label, value]) => {
    const item = createElement("div", "contact-item");
    item.append(createElement("span", "", label));
    item.append(createElement("strong", "", value));
    quickContact.append(item);
  });

  $("#emailButton").href = `mailto:${contact.email}?subject=Vacante%20para%20Calixto%20Zavala`;
  $("#contactText").textContent = `Correo: ${contact.email} | Telefono: ${contact.phone}`;
}

function renderMetrics() {
  const metrics = $("#metrics");
  cv.metrics.forEach((metric, index) => {
    const item = createElement("article", "metric reveal");
    item.append(createElement("span", "metric-index", `0${index + 1}`));
    item.append(createElement("strong", "", metric.value));
    item.append(createElement("p", "", metric.label));
    metrics.append(item);
  });
}

function activateExperienceFilter(filter, shouldScroll = false) {
  $$("#focusFilters .filter-button").forEach((button) => {
    const active = button.dataset.filter === filter;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  renderExperience(filter);

  if (shouldScroll) {
    $("#experiencia").scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function renderHeroTags() {
  const filterMap = {
    "Soporte N1/N2": "Soporte TI",
    "Microsoft 365": "Soporte TI",
    "Redes e infraestructura": "Infraestructura",
    Ciberseguridad: "Ciberseguridad",
    "Node.js y SQL": "Desarrollo"
  };

  cv.heroTags.forEach((tag) => {
    const button = createElement("button", "hero-tag", tag);
    button.type = "button";
    button.addEventListener("click", () => {
      const filter = filterMap[tag];
      const modeIndex = cv.profileModes.findIndex((mode) => mode.filter === filter);
      if (modeIndex >= 0) {
        selectProfileMode(modeIndex, true);
      }
      activateExperienceFilter(filter, true);
    });
    $("#heroTags").append(button);
  });
}

let profileRotation;

function selectProfileMode(index, userInitiated = false) {
  const mode = cv.profileModes[index];
  if (!mode) {
    return;
  }

  $$("#capabilitySwitcher .capability-button").forEach((button, buttonIndex) => {
    const active = buttonIndex === index;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  setText("#capabilityCode", mode.code);
  setText("#capabilityTitle", mode.title);
  setText("#capabilityText", mode.text);
  setText("#roleRotator", mode.filter);

  const output = $(".capability-output");
  output.classList.remove("is-changing");
  void output.offsetWidth;
  output.classList.add("is-changing");

  if (userInitiated) {
    window.clearInterval(profileRotation);
  }
}

function renderProfileModes() {
  const switcher = $("#capabilitySwitcher");
  cv.profileModes.forEach((mode, index) => {
    const button = createElement("button", "capability-button");
    button.type = "button";
    button.setAttribute("aria-pressed", String(index === 0));
    button.append(createElement("span", "", `0${index + 1}`));
    button.append(createElement("strong", "", mode.label));
    button.addEventListener("click", () => selectProfileMode(index, true));
    switcher.append(button);
  });

  selectProfileMode(0);

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let current = 0;
    profileRotation = window.setInterval(() => {
      current = (current + 1) % cv.profileModes.length;
      selectProfileMode(current);
    }, 3600);
  }
}

function renderFilters() {
  const filterRow = $("#focusFilters");
  cv.focusAreas.forEach((area) => {
    const button = createElement("button", "filter-button", area);
    button.type = "button";
    button.dataset.filter = area;
    button.setAttribute("aria-pressed", String(area === "Todos"));
    if (area === "Todos") {
      button.classList.add("is-active");
    }
    filterRow.append(button);
  });

  filterRow.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) {
      activateExperienceFilter(button.dataset.filter);
    }
  });
}

function renderExperience(filter = "Todos") {
  const list = $("#experienceList");
  list.innerHTML = "";
  const jobs = cv.experience.filter((job) => filter === "Todos" || job.tags.includes(filter));

  jobs.forEach((job, index) => {
    const details = createElement("details", "job-card reveal");
    details.open = index === 0;

    const summary = createElement("summary", "job-summary");
    summary.append(createElement("span", "job-index", String(index + 1).padStart(2, "0")));

    const titleGroup = createElement("div", "job-title");
    titleGroup.append(createElement("h3", "", job.company));
    titleGroup.append(createElement("p", "role", job.role));
    summary.append(titleGroup);
    summary.append(createElement("span", "period", job.period));
    summary.append(createElement("span", "expand-mark", "+"));

    const body = createElement("div", "job-body");
    const tags = createElement("div", "tag-row");
    job.tags.forEach((tag) => tags.append(createElement("span", "tag", tag)));

    const bullets = createElement("ul", "bullet-list");
    job.bullets.forEach((bullet) => bullets.append(createElement("li", "", bullet)));

    body.append(tags, bullets);
    details.append(summary, body);
    list.append(details);
  });

  observeReveals();
}

const skillDescriptions = {
  "Desarrollo y datos": "Tecnologias para construir herramientas internas y trabajar con informacion.",
  Infraestructura: "Plataformas y dispositivos que mantienen la operacion conectada.",
  Ciberseguridad: "Monitoreo, prevencion y respuesta con enfoque en riesgos reales.",
  "Trabajo profesional": "La forma de colaborar, comunicar y resolver en el dia a dia."
};

function activateSkill(index) {
  const group = cv.skills[index];
  $$("#skillsTabs .skill-tab").forEach((button, buttonIndex) => {
    const active = buttonIndex === index;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active ? 0 : -1;
  });

  const panel = $("#skillPanel");
  panel.innerHTML = "";
  const heading = createElement("div", "skill-panel-heading");
  const titleBlock = createElement("div");
  titleBlock.append(createElement("span", "skill-code", `CAPABILITY / 0${index + 1}`));
  titleBlock.append(createElement("h3", "", group.title));
  titleBlock.append(createElement("p", "", skillDescriptions[group.title]));
  heading.append(titleBlock);
  heading.append(createElement("strong", "skill-count", String(group.items.length).padStart(2, "0")));

  const tags = createElement("div", "skill-cloud");
  group.items.forEach((skill, skillIndex) => {
    const tag = createElement("span", "skill-tag", skill);
    tag.style.setProperty("--delay", `${skillIndex * 35}ms`);
    tags.append(tag);
  });
  panel.append(heading, tags);
}

function renderSkills() {
  const tabs = $("#skillsTabs");
  cv.skills.forEach((group, index) => {
    const button = createElement("button", "skill-tab");
    button.type = "button";
    button.id = `skill-tab-${index}`;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-controls", "skillPanel");
    button.setAttribute("aria-selected", String(index === 0));
    button.append(createElement("span", "", `0${index + 1}`));
    button.append(createElement("strong", "", group.title));
    button.addEventListener("click", () => activateSkill(index));
    tabs.append(button);
  });

  tabs.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    const buttons = $$("#skillsTabs .skill-tab");
    const current = buttons.indexOf(document.activeElement);
    const direction = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    const next = (current + direction + buttons.length) % buttons.length;
    activateSkill(next);
    buttons[next].focus();
  });

  activateSkill(0);
}

function renderEducation() {
  cv.education.forEach((item) => {
    const block = createElement("article", "education-item reveal");
    block.append(createElement("span", "education-code", "EDU / 01"));
    block.append(createElement("h3", "", item.title));
    block.append(createElement("p", "", item.place));
    $("#educationList").append(block);
  });

  cv.certifications.forEach((certification) => {
    $("#certificationList").append(createElement("span", "skill-tag", certification));
  });
}

function bindActions() {
  $("#copySummary").addEventListener("click", () => copyText(cv.recruiterPitch, "Perfil copiado"));
  $("#copyEmail").addEventListener("click", () => copyText(cv.person.contact.email, "Correo copiado"));
  $("#copyPhone").addEventListener("click", () => copyText(cv.person.contact.phone, "Telefono copiado"));
  $("#printButton").addEventListener("click", () => window.print());

  const dialog = $("#pdfDialog");
  $("#openPdf").addEventListener("click", () => {
    const frame = $("#pdfFrame");
    if (!frame.dataset.loaded) {
      frame.innerHTML = '<object data="./assets/cv-calixto-zavala.pdf" type="application/pdf"><a href="./assets/cv-calixto-zavala.pdf">Abrir PDF</a></object>';
      frame.dataset.loaded = "true";
    }
    dialog.showModal();
  });
  $("#closePdf").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
}

function initScrollEffects() {
  const updateProgress = () => {
    const available = document.documentElement.scrollHeight - window.innerHeight;
    const progress = available > 0 ? window.scrollY / available : 0;
    $("#scrollProgress").style.transform = `scaleX(${progress})`;
  };
  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });

  const sections = $$("main > section[id]");
  const navLinks = $$(".site-nav a");
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
          });
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }
}

let revealObserver;

function observeReveals() {
  if (!revealObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  $$(".reveal:not(.is-visible)").forEach((element) => revealObserver.observe(element));
}

function initReveals() {
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  document.documentElement.classList.add("motion-ready");
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  observeReveals();
}

function initTechCanvas() {
  const canvas = $("#techCanvas");
  const hero = $(".hero");
  const context = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  let points = [];
  const pointer = { x: -1000, y: -1000 };

  function resize() {
    const bounds = hero.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const pointCount = width < 700 ? 22 : 44;
    points = Array.from({ length: pointCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18
    }));
  }

  function draw() {
    context.clearRect(0, 0, width, height);

    points.forEach((point, index) => {
      if (!reducedMotion) {
        point.x += point.vx;
        point.y += point.vy;
        if (point.x < 0 || point.x > width) point.vx *= -1;
        if (point.y < 0 || point.y > height) point.vy *= -1;

        const pointerDistance = Math.hypot(point.x - pointer.x, point.y - pointer.y);
        if (pointerDistance < 120 && pointerDistance > 0) {
          point.x += ((point.x - pointer.x) / pointerDistance) * 0.45;
          point.y += ((point.y - pointer.y) / pointerDistance) * 0.45;
        }
      }

      for (let otherIndex = index + 1; otherIndex < points.length; otherIndex += 1) {
        const other = points[otherIndex];
        const distance = Math.hypot(point.x - other.x, point.y - other.y);
        if (distance < 132) {
          context.beginPath();
          context.moveTo(point.x, point.y);
          context.lineTo(other.x, other.y);
          context.strokeStyle = `rgba(77, 210, 255, ${0.12 * (1 - distance / 132)})`;
          context.stroke();
        }
      }

      context.beginPath();
      context.arc(point.x, point.y, 1.5, 0, Math.PI * 2);
      context.fillStyle = "rgba(103, 220, 255, 0.56)";
      context.fill();
    });

    if (!reducedMotion) {
      window.requestAnimationFrame(draw);
    }
  }

  hero.addEventListener("pointermove", (event) => {
    const bounds = hero.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left;
    pointer.y = event.clientY - bounds.top;
  });
  hero.addEventListener("pointerleave", () => {
    pointer.x = -1000;
    pointer.y = -1000;
  });
  window.addEventListener("resize", resize);
  resize();
  draw();
}

function bindPrintState() {
  let openStates = [];
  window.addEventListener("beforeprint", () => {
    const jobs = $$(".job-card");
    openStates = jobs.map((job) => job.open);
    jobs.forEach((job) => {
      job.open = true;
    });
  });
  window.addEventListener("afterprint", () => {
    $$(".job-card").forEach((job, index) => {
      job.open = openStates[index] ?? false;
    });
  });
}

function init() {
  setText("#personName", cv.person.name);
  setText("#headline", cv.person.headline);
  setText("#summary", cv.person.summary);
  setText("#updatedLabel", cv.person.updated);

  renderHeroTags();
  renderProfileModes();
  renderContact();
  renderMetrics();
  renderFilters();
  renderExperience();
  renderSkills();
  renderEducation();
  bindActions();
  initReveals();
  initScrollEffects();
  initTechCanvas();
  bindPrintState();
}

init();
