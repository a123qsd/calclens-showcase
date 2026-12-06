(() => {
  const english = document.documentElement.lang === "en";
  const historyPage = english ? "history-en.html" : "history.html";
  const guidePage = english ? "guide-en.html" : "guide.html";
  const historyIds = /^(?:history-(?:macos|windows)|history-tab-(?:macos|windows)|(?:macos|windows)-v[0-9-]+|download-notes)$/;
  const guideIds = new Set([
    "project",
    "workspace-3-4-0",
    "gaussian-advanced",
    "geometry-formats",
    "external-inputs",
    "checkpoint-tools",
    "auto-recommend",
    "molecule-drawing",
    "workspace-1-3-0",
    "viewport-1-2-3"
  ]);

  function resolveHash() {
    const fragment = window.location.hash;
    if (!fragment) return;
    let id;
    try {
      id = decodeURIComponent(fragment.slice(1));
    } catch {
      return;
    }
    if (id === "downloads") {
      window.location.replace("#closed-beta");
      return;
    }
    if (document.getElementById(id)) return;
    if (historyIds.test(id)) {
      window.location.replace(historyPage + fragment);
    } else if (guideIds.has(id)) {
      window.location.replace(guidePage + fragment);
    }
  }

  resolveHash();
  window.addEventListener("hashchange", resolveHash);

  /* ── Apple-Style Scroll Progress, Hero 3D Entrance & Reveal Choreography ── */
  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  let progressBar = document.querySelector(".scroll-progress");
  if (!prefersReducedMotion) {
    document.documentElement.classList.add("js-motion");

    if (!progressBar && document.body) {
      progressBar = document.createElement("div");
      progressBar.className = "scroll-progress";
      progressBar.setAttribute("aria-hidden", "true");
      document.body.prepend(progressBar);
    }
  }

  const heroFrame = document.querySelector("[data-hero-frame]");
  const revealNodes = Array.from(document.querySelectorAll("[data-reveal]"));

  function revealVisibleNow() {
    if (prefersReducedMotion || !revealNodes.length) return;
    const vh = window.innerHeight || 900;
    revealNodes.forEach((node) => {
      if (node.classList.contains("is-visible")) return;
      const rect = node.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;
      if (rect.top < vh * 0.96 && rect.bottom > 0) {
        node.classList.add("is-visible");
      }
    });
  }

  if (!prefersReducedMotion && revealNodes.length) {
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
      );

      revealNodes.forEach((node) => revealObserver.observe(node));
      requestAnimationFrame(() => {
        revealVisibleNow();
      });
    } else {
      revealNodes.forEach((node) => node.classList.add("is-visible"));
    }

    document.querySelectorAll("[data-history-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        requestAnimationFrame(revealVisibleNow);
      });
    });
  }

  /* ── Interactive Sticky Feature Spotlight ── */
  const spotlight = document.querySelector("[data-spotlight]");
  let syncSpotlightOnScroll = null;

  if (spotlight) {
    const steps = Array.from(spotlight.querySelectorAll("[data-spotlight-step]"));
    const layers = Array.from(spotlight.querySelectorAll("[data-spotlight-layer]"));
    const pills = Array.from(spotlight.querySelectorAll("[data-spotlight-pill]"));
    const stageTitle = spotlight.querySelector("[data-spotlight-title]");
    const stageCaption = spotlight.querySelector("[data-spotlight-caption]");
    const stageLink = spotlight.querySelector("[data-spotlight-link]");
    const stageBodyLink = spotlight.querySelector("[data-spotlight-stage-link]");

    let activeIndex = 0;

    function activateStep(index) {
      if (index < 0 || index >= steps.length) return;
      activeIndex = index;

      steps.forEach((step, i) => {
        const isCurrent = i === index;
        step.classList.toggle("is-active", isCurrent);
        if (isCurrent) {
          step.setAttribute("aria-current", "step");
        } else {
          step.removeAttribute("aria-current");
        }
      });

      layers.forEach((layer, i) => {
        layer.classList.toggle("is-active", i === index);
      });

      pills.forEach((pill, i) => {
        const isCurrent = i === index;
        pill.classList.toggle("is-active", isCurrent);
        pill.setAttribute("aria-pressed", String(isCurrent));
      });

      const currentStep = steps[index];
      const title = currentStep.getAttribute("data-title") || "";
      const caption = currentStep.getAttribute("data-caption") || "";
      const href = currentStep.getAttribute("data-href") || "";

      if (stageTitle && title) stageTitle.textContent = title;
      if (stageCaption && caption) stageCaption.textContent = caption;
      if (stageLink && href) stageLink.setAttribute("href", href);
      if (stageBodyLink && href) {
        stageBodyLink.setAttribute("href", href);
        if (title) {
          stageBodyLink.setAttribute(
            "aria-label",
            english ? `View ${title} at full size` : `${title} 원본 크기로 보기`
          );
        }
      }
    }

    steps.forEach((step, idx) => {
      step.addEventListener("click", () => activateStep(idx));
      step.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          activateStep(idx);
        }
      });
    });

    pills.forEach((pill, idx) => {
      pill.addEventListener("click", () => {
        activateStep(idx);
        if (window.innerWidth > 900 && steps[idx]) {
          steps[idx].scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "center"
          });
        }
      });
    });

    if ("IntersectionObserver" in window && steps.length) {
      const spotlightObserver = new IntersectionObserver(
        (entries) => {
          if (window.innerWidth <= 900) return;
          let bestEntry = null;
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              if (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio) {
                bestEntry = entry;
              }
            }
          });
          if (bestEntry) {
            const idx = steps.indexOf(bestEntry.target);
            if (idx !== -1 && idx !== activeIndex) {
              activateStep(idx);
            }
          }
        },
        { rootMargin: "-35% 0px -45% 0px", threshold: [0, 0.25, 0.5] }
      );

      steps.forEach((step) => spotlightObserver.observe(step));
    }

    syncSpotlightOnScroll = () => {
      if (window.innerWidth <= 900 || !steps.length) return;
      const targetY = (window.innerHeight || 900) * 0.42;
      let closestIdx = activeIndex;
      let minDist = Infinity;
      steps.forEach((step, idx) => {
        const rect = step.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - targetY);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });
      const firstRect = steps[0].getBoundingClientRect();
      const lastRect = steps[steps.length - 1].getBoundingClientRect();
      if (firstRect.top <= window.innerHeight && lastRect.bottom >= 0 && closestIdx !== activeIndex) {
        activateStep(closestIdx);
      }
    };

    activateStep(0);
  }

  /* ── Hero Above-the-Fold Live Screenshot Switcher ── */
  const heroSwitcher = document.querySelector("[data-hero-switcher]");
  if (heroSwitcher) {
    const heroImg = heroSwitcher.querySelector("[data-hero-img]");
    const heroImgLink = heroSwitcher.querySelector("[data-hero-img-link]");
    const heroMetaLink = heroSwitcher.querySelector("[data-hero-meta-link]");
    const heroTitle = heroSwitcher.querySelector("[data-hero-title]");
    const heroCaption = heroSwitcher.querySelector("[data-hero-caption]");
    const heroButtons = Array.from(heroSwitcher.querySelectorAll("[data-hero-tab]"));

    heroButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const src = btn.getAttribute("data-src") || "";
        const href = btn.getAttribute("data-href") || src;
        const alt = btn.getAttribute("data-alt") || "";
        const title = btn.getAttribute("data-title") || "";
        const caption = btn.getAttribute("data-caption") || "";

        heroButtons.forEach((other) => {
          const active = other === btn;
          other.classList.toggle("is-active", active);
          other.setAttribute("aria-pressed", String(active));
        });

        if (heroImg && src) {
          heroImg.setAttribute("src", src);
          if (alt) heroImg.setAttribute("alt", alt);
        }
        if (heroImgLink && href) heroImgLink.setAttribute("href", href);
        if (heroMetaLink && href) heroMetaLink.setAttribute("href", href);
        if (heroTitle && title) heroTitle.textContent = title;
        if (heroCaption && caption) heroCaption.textContent = caption;
      });
    });
  }

  /* ── rAF Scroll Loop: Progress Bar + Spotlight Sync ── */
  let scrollTicking = false;

  function updateScrollEffects() {
    scrollTicking = false;

    if (!prefersReducedMotion) {
      if (progressBar) {
        const doc = document.documentElement;
        const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
        const ratio = clamp(window.scrollY / scrollable, 0, 1);
        progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    }

    if (syncSpotlightOnScroll) {
      syncSpotlightOnScroll();
    }
  }

  function requestScrollUpdate() {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollEffects);
    }
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });
  updateScrollEffects();

  /* ── Closed Beta Live Account Registration Form (ID/PW + Quantum-Safe Server Session) ── */
  const form = document.getElementById("beta-apply-form");
  if (!form) return;

  const ENDPOINT = "https://calclens-closed-beta-auth-4qqegv7jra-du.a.run.app/api/v1/auth/register";
  const FALLBACK_ISSUE_URL = english
    ? "https://github.com/a123qsd/calclens-showcase/issues/new?title=%5BClosed+Beta%5D+Account+Access+Request&body=Preferred+ID%3A+%0AName%3A+%0AEmail%3A+%0AAffiliation%3A+%0ARequested+Edition+%28Standard+%2F+Research%29%3A+%0APurpose%3A+"
    : "https://github.com/a123qsd/calclens-showcase/issues/new?title=%5BClosed+Beta%5D+%EA%B3%84%EC%A0%95+%EC%8B%A0%EC%B2%AD&body=%ED%9D%AC%EB%A7%9D+%EC%95%84%EC%9D%B4%EB%94%94%3A+%0A%EC%9D%B4%EB%A6%84%3A+%0A%EC%9D%B4%EB%A9%94%EC%9D%BC%3A+%0A%EC%86%8C%EC%86%8D%3A+%0A%ED%9D%AC%EB%A7%9D+%EC%97%90%EB%94%94%EC%85%98+%28Standard+%2F+Research%29%3A+%0A%EC%82%AC%EC%9A%A9+%EB%AA%A9%EC%A0%81%3A+";

  const USERNAME_RE = /^[a-z0-9][a-z0-9._@-]{1,63}$/;
  const statusBox = document.getElementById("beta-form-status");
  const submitBtn = form.querySelector('button[type="submit"]');
  const defaultBtnLabel = submitBtn ? submitBtn.textContent : "";

  const copy = english
    ? {
        submitting: "Creating account...",
        validation: "Please complete all required fields with a valid ID, password (8+ chars), and email.",
        invalidUsername: "Account ID must be 2–64 characters using lowercase letters, numbers, or . _ @ - (starting with a letter or number).",
        shortPassword: "Password must be at least 8 characters long.",
        passwordMismatch: "Password and password confirmation do not match.",
        usernameTaken: "That account ID is already taken. Please choose a different ID.",
        successTitle: "CalcLens Closed Beta account created.",
        successBody: "Your account is now pending administrator license approval. Once your Standard or Research license is assigned, sign in directly inside CalcLens using your ID and password (with optional macOS Keychain auto-login).",
        idLabel: "Account ID",
        rateLimit: "Too many requests from this network right now. Please wait a minute and try again, or contact us via GitHub Issues.",
        badRequest: "Some input values could not be validated. Please check your ID, password length (8+), and email format.",
        serverError: "The Closed Beta account service is temporarily unavailable.",
        networkError: "Could not reach the Closed Beta account service. Check your network connection or use the GitHub Issue fallback.",
        fallbackLabel: "Open GitHub Issue fallback"
      }
    : {
        submitting: "계정을 생성하는 중...",
        validation: "아이디, 비밀번호(8자 이상), 이름, 이메일, 소속 및 사용 목적을 모두 입력해 주세요.",
        invalidUsername: "아이디는 영문 소문자·숫자로 시작하는 2~64자(영문 소문자, 숫자, . _ @ - 사용 가능)여야 합니다.",
        shortPassword: "비밀번호는 최소 8자 이상 입력해 주세요.",
        passwordMismatch: "비밀번호와 비밀번호 확인이 일치하지 않습니다.",
        usernameTaken: "이미 사용 중인 아이디입니다. 다른 아이디를 입력해 주세요.",
        successTitle: "CalcLens Closed Beta 계정이 생성되었습니다.",
        successBody: "관리자가 계정에 라이선스(Standard 또는 Research)를 부여하면, 별도 초대 코드 없이 CalcLens 앱에서 방금 만든 아이디·비밀번호로 바로 로그인할 수 있습니다.",
        idLabel: "생성된 계정 아이디",
        rateLimit: "요청이 잠시 몰렸습니다. 1분 정도 지난 뒤 다시 시도하거나 아래 GitHub Issues 대체 경로를 이용해 주세요.",
        badRequest: "입력값 형식을 확인해 주세요. 아이디 형식, 비밀번호 길이(8자 이상), 이메일 주소를 확인한 뒤 다시 시도해 주세요.",
        serverError: "Closed Beta 계정 서버가 일시적으로 응답하지 않습니다.",
        networkError: "Closed Beta 계정 서버에 연결하지 못했습니다. 네트워크 상태를 확인하거나 GitHub Issues 대체 경로를 이용해 주세요.",
        fallbackLabel: "GitHub Issues로 대체 문의하기"
      };

  function showStatus(kind, title, message, { appId = "", showFallback = false } = {}) {
    if (!statusBox) return;
    statusBox.className = "form-status is-visible " + (kind === "success" ? "is-success" : "is-error");
    statusBox.textContent = "";

    const strong = document.createElement("strong");
    strong.textContent = title;
    statusBox.appendChild(strong);

    if (message) {
      const p = document.createElement("p");
      p.style.marginTop = "6px";
      p.textContent = message;
      statusBox.appendChild(p);
    }

    if (appId) {
      const idWrap = document.createElement("div");
      idWrap.className = "app-id-pill";
      idWrap.textContent = `${copy.idLabel}: ${appId}`;
      statusBox.appendChild(idWrap);
    }

    if (showFallback) {
      const linkWrap = document.createElement("p");
      linkWrap.style.marginTop = "10px";
      const a = document.createElement("a");
      a.href = FALLBACK_ISSUE_URL;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = `${copy.fallbackLabel} ↗`;
      linkWrap.appendChild(a);
      statusBox.appendChild(linkWrap);
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const username = String(formData.get("username") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "");
    const passwordConfirm = String(formData.get("password_confirm") || "");
    const payload = {
      username,
      password,
      display_name: String(formData.get("display_name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      affiliation: String(formData.get("affiliation") || "").trim(),
      requested_edition: String(formData.get("requested_edition") || "public").trim(),
      purpose: String(formData.get("purpose") || "").trim()
    };

    if (!USERNAME_RE.test(payload.username)) {
      showStatus("error", copy.invalidUsername, "", { showFallback: false });
      return;
    }
    if (payload.password.length < 8) {
      showStatus("error", copy.shortPassword, "", { showFallback: false });
      return;
    }
    if (payload.password !== passwordConfirm) {
      showStatus("error", copy.passwordMismatch, "", { showFallback: false });
      return;
    }
    if (!payload.display_name || !payload.email || !payload.affiliation || !payload.purpose || !form.checkValidity()) {
      form.reportValidity();
      showStatus("error", copy.validation, "", { showFallback: false });
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = copy.submitting;
    }

    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (response.status === 201 || response.ok) {
        const createdUser = data && data.username ? String(data.username) : payload.username;
        const userId = data && data.user_id ? ` (${String(data.user_id)})` : "";
        showStatus("success", copy.successTitle, copy.successBody, { appId: `@${createdUser}${userId}` });
        form.reset();
        return;
      }

      if (response.status === 409) {
        showStatus("error", copy.usernameTaken, "", { showFallback: false });
        return;
      }

      if (response.status === 429) {
        showStatus("error", copy.rateLimit, "", { showFallback: true });
        return;
      }

      if (response.status === 400 || response.status === 422) {
        const errObj = data && typeof data.error === "object" ? data.error : null;
        const serverDetail = (errObj && errObj.message) || (data && (data.message || data.detail)) || "";
        showStatus("error", copy.badRequest, String(serverDetail), { showFallback: true });
        return;
      }

      showStatus("error", copy.serverError, `HTTP ${response.status}`, { showFallback: true });
    } catch {
      showStatus("error", copy.networkError, "", { showFallback: true });
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = defaultBtnLabel;
      }
    }
  });
})();
