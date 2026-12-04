(() => {
  const english = document.documentElement.lang === "en";
  const historyPage = english ? "history-en.html" : "history.html";
  const guidePage = english ? "guide-en.html" : "guide.html";
  const historyIds = /^(?:history-(?:macos|windows)|history-tab-(?:macos|windows)|(?:macos|windows)-v[0-9-]+|download-notes)$/;
  const guideIds = new Set([
    "project",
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

  const form = document.getElementById("beta-apply-form");
  if (!form) return;

  const ENDPOINT = "https://calclens-closed-beta-auth-4qqegv7jra-du.a.run.app/api/v1/applications";
  const FALLBACK_ISSUE_URL = english
    ? "https://github.com/a123qsd/calclens-showcase/issues/new?title=%5BClosed+Beta%5D+Access+Request&body=Name%3A+%0AEmail%3A+%0AAffiliation%3A+%0ARequested+Edition+%28Standard+%2F+Research%29%3A+%0APurpose%3A+"
    : "https://github.com/a123qsd/calclens-showcase/issues/new?title=%5BClosed+Beta%5D+%EC%8B%A0%EC%B2%AD&body=%EC%9D%B4%EB%A6%84%3A+%0A%EC%9D%B4%EB%A9%94%EC%9D%BC%3A+%0A%EC%86%8C%EC%86%8D%3A+%0A%ED%9D%AC%EB%A7%9D+%EC%97%90%EB%94%94%EC%85%98+%28Standard+%2F+Research%29%3A+%0A%EC%82%AC%EC%9A%A9+%EB%AA%A9%EC%A0%81%3A+";

  const statusBox = document.getElementById("beta-form-status");
  const submitBtn = form.querySelector('button[type="submit"]');
  const defaultBtnLabel = submitBtn ? submitBtn.textContent : "";

  const copy = english
    ? {
        submitting: "Submitting application...",
        validation: "Please complete all required fields with a valid email address.",
        successTitle: "Application received.",
        successBody: "Your Closed Beta request is now pending review. Keep your application ID below for reference. Once approved, your personal activation code and private download instructions will be sent to your email.",
        idLabel: "Application ID",
        rateLimit: "Too many requests from this network right now. Please wait a minute and try again, or submit via GitHub Issues.",
        badRequest: "Some input values could not be validated. Please check your email format and field lengths.",
        serverError: "The Closed Beta application service is temporarily unavailable.",
        networkError: "Could not reach the Closed Beta application service. Check your network connection or use the GitHub Issue fallback.",
        fallbackLabel: "Open GitHub Issue fallback"
      }
    : {
        submitting: "신청서를 전송하는 중...",
        validation: "이름, 올바른 이메일 주소, 소속 및 사용 목적을 모두 입력해 주세요.",
        successTitle: "Closed Beta 신청이 정상적으로 접수되었습니다.",
        successBody: "검토 후 승인되면 입력하신 이메일로 개인 활성화 코드와 비공개 다운로드 안내를 전달합니다. 아래 신청 번호를 보관해 주세요.",
        idLabel: "신청 번호",
        rateLimit: "요청이 잠시 몰렸습니다. 1분 정도 지난 뒤 다시 시도하거나 아래 GitHub Issues 대체 경로를 이용해 주세요.",
        badRequest: "입력값 형식을 확인해 주세요. 올바른 이메일 주소와 필수 항목 길이를 확인한 뒤 다시 시도해 주세요.",
        serverError: "Closed Beta 신청 서버가 일시적으로 응답하지 않습니다.",
        networkError: "Closed Beta 신청 서버에 연결하지 못했습니다. 네트워크 상태를 확인하거나 GitHub Issues 대체 경로를 이용해 주세요.",
        fallbackLabel: "GitHub Issues로 대체 신청하기"
      };

  function showStatus(kind, title, message, { appId = "", showFallback = false } = {}) {
    if (!statusBox) return;
    statusBox.className = "form-status is-visible " + (kind === "success" ? "is-success" : "is-error");
    statusBox.textContent = "";

    const strong = document.createElement("strong");
    strong.textContent = title;
    statusBox.appendChild(strong);

    const p = document.createElement("p");
    p.style.marginTop = "6px";
    p.textContent = message;
    statusBox.appendChild(p);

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
    const payload = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      affiliation: String(formData.get("affiliation") || "").trim(),
      requested_edition: String(formData.get("requested_edition") || "public").trim(),
      purpose: String(formData.get("purpose") || "").trim()
    };

    if (!payload.name || !payload.email || !payload.affiliation || !payload.purpose || !form.checkValidity()) {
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
        const appId = data && data.application_id ? String(data.application_id) : "PENDING";
        showStatus("success", copy.successTitle, copy.successBody, { appId });
        form.reset();
        return;
      }

      if (response.status === 429) {
        showStatus("error", copy.rateLimit, "", { showFallback: true });
        return;
      }

      if (response.status === 400 || response.status === 422) {
        const serverDetail = data && (data.message || data.detail || data.error)
          ? String(data.message || data.detail || data.error)
          : "";
        showStatus("error", copy.badRequest, serverDetail, { showFallback: true });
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
