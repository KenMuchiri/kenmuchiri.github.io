// Ken Muchiri — Site V2 — core interactions

// Mobile nav toggle
document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Shared ambient background, including on pages that do not have homepage markup.
  let canvas = document.querySelector(".ambient-canvas");
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.className = "ambient-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.prepend(canvas);
  }
  if (!document.querySelector(".page-orbits")) {
    const orbits = document.createElement("div");
    orbits.className = "page-orbits";
    orbits.setAttribute("aria-hidden", "true");
    orbits.innerHTML =
      '<span class="page-orbit page-orbit-one"></span><span class="page-orbit page-orbit-two"></span>';
    document.body.prepend(orbits);
  }

  // Cinematic opening: only a brief identity reveal, never a blocking loader.
  const loader = document.querySelector(".site-loader");
  if (loader) {
    window.setTimeout(() => loader.classList.add("loaded"), prefersReducedMotion ? 100 : 900);
  }

  // Fine-pointer-only signature cursor.
  if (!prefersReducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.documentElement.style.cursor = "none";
    document.querySelectorAll("a, button, input, textarea").forEach((element) => {
      element.style.cursor = "none";
    });
    let dot = document.querySelector(".cursor-orb-dot");
    let ring = document.querySelector(".cursor-orb-ring");
    if (!dot) {
      dot = document.createElement("div");
      dot.className = "cursor-orb cursor-orb-dot";
      dot.setAttribute("aria-hidden", "true");
      document.body.append(dot);
    }
    if (!ring) {
      ring = document.createElement("div");
      ring.className = "cursor-orb cursor-orb-ring";
      ring.setAttribute("aria-hidden", "true");
      document.body.append(ring);
    }
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    window.addEventListener("mousemove", (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
      dot.classList.add("visible");
      ring.classList.add("visible");
    });
    const animateCursor = () => {
      ringX += (mouseX - ringX) * 0.14;
      ringY += (mouseY - ringY) * 0.14;
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;
      window.requestAnimationFrame(animateCursor);
    };
    animateCursor();
    document.querySelectorAll("a, button").forEach((element) => {
      element.addEventListener("mouseenter", () => ring.classList.add("active"));
      element.addEventListener("mouseleave", () => ring.classList.remove("active"));
    });
  }

  // Quiet field of particles behind the page, with reduced-motion fallback.
  if (canvas && !prefersReducedMotion) {
    const context = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];
    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = Array.from({ length: Math.min(42, Math.floor(width / 32)) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.12,
        vy: (Math.random() - 0.5) * 0.12,
        r: Math.random() * 1.1 + 0.3,
      }));
    };
    const drawField = () => {
      context.clearRect(0, 0, width, height);
      for (const particle of particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        if (particle.x < 0) particle.x = width;
        if (particle.x > width) particle.x = 0;
        if (particle.y < 0) particle.y = height;
        if (particle.y > height) particle.y = 0;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
        context.fillStyle = "rgba(0, 229, 255, 0.25)";
        context.fill();
      }
      window.requestAnimationFrame(drawField);
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    drawField();
  }

  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    const closeMenu = () => {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    };
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "site-navigation");
    links.id = "site-navigation";
    toggle.addEventListener("click", () => {
      const isOpen = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });
    links
      .querySelectorAll("a")
      .forEach((a) =>
        a.addEventListener("click", closeMenu),
      );
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  // Reading progress is intentionally global; it works on every article and
  // page because it uses the document's actual scrollable height.
  const progress = document.createElement("div");
  progress.className = "reading-progress";
  progress.setAttribute("aria-hidden", "true");
  progress.innerHTML = '<span class="reading-progress-bar"></span>';
  document.body.prepend(progress);
  const progressBar = progress.querySelector(".reading-progress-bar");

  // A compact "back to top" affordance appears after the reader leaves the
  // opening viewport.
  const backToTop = document.createElement("button");
  backToTop.className = "back-to-top";
  backToTop.type = "button";
  backToTop.setAttribute("aria-label", "Back to top");
  backToTop.innerHTML = "&uarr;";
  document.body.append(backToTop);

  const updateScrollUi = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
    progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
    backToTop.classList.toggle("visible", window.scrollY > 520);
  };
  window.addEventListener("scroll", updateScrollUi, { passive: true });
  window.addEventListener("resize", updateScrollUi);
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  updateScrollUi();

  // Universal command menu: quick navigation from anywhere on the site.
  const commandTrigger = document.createElement("button");
  commandTrigger.className = "command-trigger";
  commandTrigger.type = "button";
  commandTrigger.setAttribute("aria-label", "Open command menu");
  commandTrigger.innerHTML = '<b aria-hidden="true">/</b><span>COMMAND</span>';
  document.body.append(commandTrigger);

  const commandPalette = document.createElement("dialog");
  commandPalette.className = "command-palette";
  commandPalette.setAttribute("aria-label", "Command menu");
  commandPalette.innerHTML = `
    <div class="command-palette-header">
      <span class="command-palette-prompt" aria-hidden="true">&gt;</span>
      <input type="search" autocomplete="off" placeholder="Where do you want to go?" aria-label="Search destinations">
    </div>
    <ul class="command-palette-list">
      <li><a href="/"><span>Home</span><small>G H</small></a></li>
      <li><a href="/about/"><span>About Ken</span><small>G A</small></a></li>
      <li><a href="/portfolio/"><span>View work</span><small>G W</small></a></li>
      <li><a href="/services/"><span>Services</span><small>G S</small></a></li>
      <li><a href="/blog/"><span>Writing</span><small>G B</small></a></li>
      <li><a href="/contact/"><span>Start a conversation</span><small>G C</small></a></li>
      <li><a href="https://alphaai.co.ke" target="_blank" rel="noopener"><span>Explore AlphaAI</span><small>EXTERNAL</small></a></li>
    </ul>
    <p class="command-palette-empty">No destinations found.</p>
  `;
  document.body.append(commandPalette);

  const commandInput = commandPalette.querySelector("input");
  const commandLinks = Array.from(commandPalette.querySelectorAll("a"));
  const commandEmpty = commandPalette.querySelector(".command-palette-empty");

  const openCommandPalette = () => {
    commandPalette.showModal();
    commandInput.value = "";
    commandLinks.forEach((link) => {
      link.parentElement.hidden = false;
    });
    commandEmpty.classList.remove("visible");
    requestAnimationFrame(() => commandInput.focus());
  };

  commandTrigger.addEventListener("click", openCommandPalette);
  commandPalette.addEventListener("click", (event) => {
    if (event.target === commandPalette) commandPalette.close();
  });
  commandInput.addEventListener("input", () => {
    const query = commandInput.value.trim().toLowerCase();
    let visibleCount = 0;
    commandLinks.forEach((link) => {
      const visible = link.textContent.toLowerCase().includes(query);
      link.parentElement.hidden = !visible;
      if (visible) visibleCount += 1;
    });
    commandEmpty.classList.toggle("visible", visibleCount === 0);
  });

  document.addEventListener("keydown", (event) => {
    const activeTag = document.activeElement?.tagName;
    const isTyping = activeTag === "INPUT" || activeTag === "TEXTAREA";
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openCommandPalette();
    } else if (event.key === "/" && !isTyping && !commandPalette.open) {
      event.preventDefault();
      openCommandPalette();
    } else if (event.key === "Escape" && commandPalette.open) {
      commandPalette.close();
    }
  });

  // Magnetic pull on primary actions.
  if (!prefersReducedMotion) {
    document.querySelectorAll(".btn-primary").forEach((button) => {
      button.addEventListener("mousemove", (event) => {
        const rect = button.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        button.style.transform = `translate(${x * 0.12}px, ${y * 0.16}px)`;
      });
      button.addEventListener("mouseleave", () => {
        button.style.removeProperty("transform");
      });
    });
  }

  // Add a restrained cursor spotlight to cards on devices that have a mouse.
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".card").forEach((card) => {
      card.classList.add("spotlight-card");
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${y * -3}deg) rotateY(${x * 3}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.removeProperty("transform");
      });
    });
  }

  // Mark active nav link
  const path = window.location.pathname.replace(/\/index\.html$/, "/");
  document.querySelectorAll(".nav-links a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === path || (href === "/" && path === "/")) {
      a.classList.add("active");
    }
  });

  // Scroll reveal — add the hide class only after the first paint so the text
  // does not flash and disappear on refresh.
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    document.documentElement.classList.add("js-ready");

    requestAnimationFrame(() => {
      revealEls.forEach((el) => el.classList.add("reveal-ready"));

      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in");
              io.unobserve(entry.target);
            }
          });
        },
        // threshold: 0 + a small negative rootMargin fires as soon as any
        // part of a target enters the viewport. This matters a lot for the
        // blog: article bodies are often wrapped in a single tall .reveal
        // container, and a "15% of the element visible" threshold can
        // require scrolling most of the way through a long post before it
        // ever satisfies — which read as the reveal being "stuck" and the
        // text staying invisible. Triggering on first contact instead of
        // on-screen area fixes that regardless of how tall the element is.
        { threshold: 0, rootMargin: "0px 0px -10% 0px" },
      );

      revealEls.forEach((el) => io.observe(el));
    });
  }

  const blogArticles = [
    {
      href: "/blog/building-offline-first-ai-for-kenyan-mobile-applications.html",
      title: "Building Offline-First AI for Kenyan Mobile Applications",
      description: "Durable outboxes, local models, sync protocols, conflict handling, and server authority.",
      topics: ["ai", "architecture", "mobile", "africa", "trust"],
    },
    {
      href: "/blog/architecting-reliable-agentic-ai-for-african-startups.html",
      title: "Architecting Reliable Agentic AI for African Startups",
      description: "State machines, tool safety, evaluation, observability, and resilient execution in constrained environments.",
      topics: ["ai", "architecture", "building", "africa", "trust"],
    },
    {
      href: "/blog/claude-conversations-touch-grass-karura-forest.html",
      title: "Claude Conversations: Touch Grass at Karura Forest",
      description: "A day away from the laptop, among good people, forest trails, and questions about AI and livelihoods in Kenya.",
      topics: ["ai", "community", "kenya"],
    },
    {
      href: "/blog/blog1.html",
      title: "Why Africa Needs to Build AI, Not Just Buy It",
      description: "Technology, ownership, and the economics of agency.",
      topics: ["ai", "africa", "economics", "ownership"],
    },
    {
      href: "/blog/blog2.html",
      title: "What Studying Philosophy Taught Me About Building AI",
      description: "How philosophy changes the way we build.",
      topics: ["ai", "philosophy", "building"],
    },
    {
      href: "/blog/blog3.html",
      title: "Notes From Building MshauriAI",
      description: "A small case study in focus and useful constraints.",
      topics: ["building", "founder", "finance"],
    },
    {
      href: "/blog/Practical_AI_for_Kenyan_Classrooms.html",
      title: "Practical AI for Kenyan Classrooms",
      description: "Where AI can support teachers, learners, and schools.",
      topics: ["ai", "education", "kenya"],
    },
    {
      href: "/blog/founder-job-changing-age-of-ai.html",
      title: "The Founder’s Job Is Changing",
      description: "Building companies in the age of AI.",
      topics: ["ai", "founder", "building"],
    },
    {
      href: "/blog/why-ive-been-so-silent-september-2026.html",
      title: "Why I’ve Been So Silent",
      description: "September 2026, building Cloud Shule, and founder life in motion.",
      topics: ["founder", "building", "education"],
    },
    {
      href: "/blog/lessons-from-claude-community-kenya.html",
      title: "What I Learned from the Claude Community in Kenya",
      description: "Meeting young builders, making connections, and seeing local AI ambition up close.",
      topics: ["ai", "community", "kenya"],
    },
    {
      href: "/blog/designing-for-constraints.html",
      title: "Designing for Constraints",
      description: "Why useful AI starts with the world as it is.",
      topics: ["ai", "design", "africa"],
    },
    {
      href: "/blog/the-challenges-of-preseed-startups.html",
      title: "The Challenges of Pre-Seed Startups",
      description: "What it really looks like to build before traction, funding, or certainty.",
      topics: ["founder", "building", "economics"],
    },
    {
      href: "/blog/who-owns-the-value-when-african-data-trains-global-ai.html",
      title: "Who Owns the Value When African Data Trains Global AI?",
      description: "Ownership, agency, and the economics of local AI capability.",
      topics: ["ai", "africa", "economics", "ownership"],
    },
    {
      href: "/blog/can-an-ai-understand-what-it-doesnt-know.html",
      title: "Can an AI Understand What It Doesn’t Know?",
      description: "On uncertainty, trust, and the limits of intelligence.",
      topics: ["ai", "philosophy", "trust"],
    },
    {
      href: "/blog/ai-in-the-classroom-without-replacing-the-teacher.html",
      title: "AI in the Classroom Without Replacing the Teacher",
      description: "A practical case for teacher-centered AI in education.",
      topics: ["ai", "education", "kenya"],
    },
    {
      href: "/blog/the-economic-dangers-of-ai.html",
      title: "The Economic Dangers of AI",
      description: "Concentration of power, labor disruption, and the cost of ignoring distribution.",
      topics: ["ai", "economics", "ownership"],
    },
  ];
  const readingStorageKey = "kenmuchiri-reading-v1";
  let readingStorageAvailable = true;
  const getReadingState = () => {
    try {
      const state = JSON.parse(localStorage.getItem(readingStorageKey) || "{}");
      return state && typeof state === "object" && !Array.isArray(state) ? state : {};
    } catch {
      readingStorageAvailable = false;
      return {};
    }
  };
  const saveReadingState = (state) => {
    try {
      localStorage.setItem(readingStorageKey, JSON.stringify(state));
      readingStorageAvailable = true;
      return true;
    } catch {
      readingStorageAvailable = false;
      return false;
    }
  };
  const readingState = getReadingState();
  const currentArticle = blogArticles.find(
    (article) => article.href === window.location.pathname,
  );
  const articleBody = document.querySelector(".article-body");

  if (currentArticle && articleBody) {
    const wordCount = articleBody.textContent.trim().split(/\s+/).filter(Boolean).length;
    const totalMinutes = Math.max(1, Math.ceil(wordCount / 220));
    const previous = readingState[currentArticle.href] || {};
    const tracker = document.createElement("aside");
    tracker.className = "article-reading-tracker reveal";
    tracker.setAttribute("aria-label", "Article reading progress");
    tracker.innerHTML = `
      <div class="article-reading-topline">
        <span class="article-reading-label">YOUR READING</span>
        <span class="article-reading-time">${totalMinutes} MIN READ</span>
      </div>
      <div class="article-reading-meter" role="progressbar" aria-label="Article reading progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <span></span>
      </div>
      <div class="article-reading-bottomline">
        <span class="article-reading-status" role="status" aria-live="polite">0% read · ${totalMinutes} min left</span>
        <div class="article-reading-actions">
          <button class="article-resume-button" type="button" hidden>Resume</button>
          <button class="article-complete-button" type="button">Mark as finished</button>
        </div>
      </div>
    `;
    articleBody.before(tracker);
    tracker.classList.add("in");

    const meter = tracker.querySelector(".article-reading-meter");
    const meterFill = meter.querySelector("span");
    const status = tracker.querySelector(".article-reading-status");
    const resumeButton = tracker.querySelector(".article-resume-button");
    const completeButton = tracker.querySelector(".article-complete-button");
    let completed = Boolean(previous.completed);
    let hasReadThisVisit = false;
    let lastSavedProgress = -1;
    let lastSaveSucceeded = readingStorageAvailable;

    const updateTracker = (save = false) => {
      const bodyTop = articleBody.getBoundingClientRect().top + window.scrollY;
      const scrollRange = Math.max(1, articleBody.offsetHeight - window.innerHeight);
      const currentProgress = completed
        ? 100
        : Math.round(Math.min(100, Math.max(0, ((window.scrollY - bodyTop) / scrollRange) * 100)));
      const progress =
        !hasReadThisVisit && !completed && previous.progress > 0
          ? Math.min(99, previous.progress)
          : currentProgress;
      const minutesLeft = Math.ceil((totalMinutes * (100 - progress)) / 100);
      meterFill.style.transform = `scaleX(${progress / 100})`;
      meter.setAttribute("aria-valuenow", String(progress));
      status.textContent = completed
        ? lastSaveSucceeded
          ? "Finished · saved to your reading history"
          : "Finished · progress could not be saved"
        : `${progress}% read · ${minutesLeft} min left`;
      completeButton.textContent = completed ? "Finished ✓" : "Mark as finished";
      resumeButton.hidden = !completed && !(previous.progress > 0);

      if (save && !completed && Math.abs(progress - lastSavedProgress) >= 1) {
        const nextState = getReadingState();
        nextState[currentArticle.href] = {
          title: currentArticle.title,
          progress,
          completed: false,
          updatedAt: Date.now(),
        };
        if (saveReadingState(nextState)) {
          lastSaveSucceeded = true;
          Object.assign(readingState, nextState);
          previous.progress = progress;
          previous.updatedAt = nextState[currentArticle.href].updatedAt;
          lastSavedProgress = progress;
          status.textContent = `${progress}% read · ${minutesLeft} min left · saved`;
        } else {
          lastSaveSucceeded = false;
          status.textContent = `${progress}% read · progress could not be saved`;
        }
      }
    };

    const handleTrackerScroll = () => {
      hasReadThisVisit = true;
      updateTracker(true);
    };
    window.addEventListener("scroll", handleTrackerScroll, { passive: true });
    window.addEventListener("resize", () => updateTracker());
    completeButton.addEventListener("click", () => {
      completed = !completed;
      const nextState = getReadingState();
      nextState[currentArticle.href] = {
        title: currentArticle.title,
        progress: completed ? 100 : 0,
        completed,
        updatedAt: Date.now(),
      };
      if (saveReadingState(nextState)) {
        lastSaveSucceeded = true;
        Object.assign(readingState, nextState);
        previous.progress = completed ? 100 : 0;
        previous.completed = completed;
        previous.updatedAt = nextState[currentArticle.href].updatedAt;
      } else {
        lastSaveSucceeded = false;
      }
      updateTracker();
    });
    resumeButton.addEventListener("click", () => {
      const bodyTop = articleBody.getBoundingClientRect().top + window.scrollY;
      const scrollRange = Math.max(0, articleBody.offsetHeight - window.innerHeight);
      window.scrollTo({
        top: bodyTop + (scrollRange * (previous.progress || 0)) / 100,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
    updateTracker();

    const topicCounts = new Map();
    currentArticle.topics.forEach((topic) => topicCounts.set(topic, 1));
    const relatedArticles = blogArticles
      .filter((article) => article.href !== currentArticle.href)
      .map((article) => ({
        ...article,
        sharedTopics: article.topics.filter((topic) => topicCounts.has(topic)),
        score: article.topics.reduce((score, topic) => score + (topicCounts.get(topic) || 0), 0),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    const topicLabels = {
      ai: "AI",
      africa: "Africa",
      architecture: "Architecture",
      building: "Building",
      community: "Community",
      design: "Design",
      economics: "Economics",
      education: "Education",
      finance: "Finance",
      founder: "Founder",
      kenya: "Kenya",
      mobile: "Mobile",
      ownership: "Ownership",
      philosophy: "Philosophy",
      trust: "Trust",
    };
    const recommendations = document.createElement("section");
    recommendations.className = "related-reading reveal";
    recommendations.setAttribute("aria-labelledby", "related-reading-heading");
    recommendations.innerHTML = `
      <span class="eyebrow">Keep exploring</span>
      <h2 id="related-reading-heading">If this resonated</h2>
      <div class="related-reading-grid">
        ${relatedArticles.map((article) => `
          <a class="related-reading-card" href="${article.href}">
            <span class="related-reading-topic">${(article.sharedTopics.length ? article.sharedTopics : article.topics.slice(0, 1)).map((topic) => topicLabels[topic] || topic).join(" + ")}</span>
            <h3>${article.title}</h3>
            <p>${article.description}</p>
            <span class="related-reading-link">Read next <b aria-hidden="true">→</b></span>
          </a>
        `).join("")}
      </div>
    `;
    const backToWriting = document.querySelector('a[href="/blog/"].btn');
    if (backToWriting) {
      backToWriting.before(recommendations);
    } else {
      articleBody.after(recommendations);
    }
  }

  const writingGrid = document.querySelector(".blog-page .grid.grid-3");
  if (!articleBody && writingGrid) {
    const historyPanel = document.createElement("section");
    historyPanel.className = "reading-history";
    historyPanel.setAttribute("aria-labelledby", "reading-history-heading");
    const savedEntries = Object.entries(readingState)
      .filter(([href, entry]) => blogArticles.some((article) => article.href === href) && entry && typeof entry === "object")
      .sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0));
    const completedCount = savedEntries.filter(([, entry]) => entry.completed).length;
    const latest = savedEntries[0];
    historyPanel.innerHTML = `
      <div class="reading-history-heading">
        <div>
          <span class="eyebrow">Your reading</span>
          <h2 id="reading-history-heading">Pick up where you left off.</h2>
        </div>
        <span class="reading-history-count">${completedCount} FINISHED</span>
      </div>
      <div class="reading-history-content">
        ${latest ? `
          <div class="reading-history-latest">
            <span class="reading-history-label">${latest[1].completed ? "LAST FINISHED" : "LAST OPENED"}</span>
            <a href="${latest[0]}">${latest[1].title || "Continue reading"}</a>
            <div class="reading-history-progress"><span style="width:${Math.min(100, Math.max(0, latest[1].progress || 0))}%"></span></div>
            <span class="reading-history-percent">${latest[1].completed ? "Complete" : `${Math.min(100, Math.max(0, latest[1].progress || 0))}% complete`}</span>
          </div>
          <div class="reading-history-list">
            ${savedEntries.slice(0, 4).map(([href, entry]) => `
              <a href="${href}" class="reading-history-item">
                <span>${entry.title || "Saved article"}</span>
                <small>${entry.completed ? "DONE" : `${Math.min(100, Math.max(0, entry.progress || 0))}%`}</small>
              </a>
            `).join("")}
          </div>
        ` : `
          <p class="reading-history-empty">Your reading progress and finished essays will show up here on this device.</p>
          <a class="reading-history-start" href="${blogArticles[0].href}">Start with a reader favourite <b aria-hidden="true">→</b></a>
        `}
      </div>
      ${readingStorageAvailable ? "" : '<p class="reading-history-note">Reading progress is unavailable in this browser session.</p>'}
    `;
    writingGrid.before(historyPanel);
  }

  // Contact form — open a WhatsApp message with the submitted details.
  const form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const message = [
        "New message from kenmuchiri.github.io",
        `Name: ${formData.get("name")}`,
        `Email: ${formData.get("email")}`,
        "",
        formData.get("message"),
      ].join("\n");
      const whatsappUrl = `https://wa.me/254706219989?${new URLSearchParams({
        text: message,
      })}`;
      window.location.href = whatsappUrl;
    });
  }

  // Image sandbox — the secret stays on the server, never in the page.
  const imageForm = document.getElementById("image-sandbox-form");
  if (imageForm) {
    imageForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const prompt = document.getElementById("image-prompt").value.trim();
      const status = document.getElementById("image-sandbox-status");
      const output = document.getElementById("image-sandbox-output");
      const button = imageForm.querySelector("button[type=submit]");
      const buttonText = button.querySelector("span");

      if (!prompt) return;
      button.disabled = true;
      buttonText.textContent = "Making image...";
      status.classList.remove("error");
      status.textContent = "Qwen is working on it...";

      try {
        const response = await fetch("/api/generate-image", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ prompt }),
        });

        if (!response.ok) {
          throw new Error(
            "The image service could not generate that image. Please try again.",
          );
        }

        const image = document.createElement("img");
        image.src = URL.createObjectURL(await response.blob());
        image.alt = `Generated image for: ${prompt}`;
        output.replaceChildren(image);
        status.textContent = "Image ready.";
      } catch (error) {
        status.classList.add("error");
        status.textContent =
          error.message || "Unable to generate an image right now.";
      } finally {
        button.disabled = false;
        buttonText.textContent = "Generate image";
      }
    });
  }
});
