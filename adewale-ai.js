(function () {
  "use strict";

  // Guard against accidental double-loading of the widget script
  if (window.__ADEWALE_AI_COMPLETE_LOADED__) return;
  window.__ADEWALE_AI_COMPLETE_LOADED__ = true;

  // Foundation knowledge base, contacts, and referral targets
  const YFF_INFO = {
    orgName: "Youth Future Forward Leadership and Development Foundation",
    shortName: "YFF Foundation",
    rcNumber: "10045778",
    legalStatus: "Incorporated Trustees under CAMA 2020",
    chairman: "Olusola Olaniran Olanrewaju",
    trustee: "Opeyemi Olaide Olanrewaju",
    location: "Osun State, Nigeria",
    website: "https://youthfutureforwards.org",
    phoneDisplay: "+234 (0) 706 302 4325",
    phoneLink: "tel:+2347063024325",
    emailMain: "info@youthfutureforwards.org",
    emailGmail: "osunfutureforward@gmail.com",
    bank: "Wema Bank",
    accountNumber: "0128601899",
    referrals: {
      programmes: { label: "Explore Programmes", hash: "#programmes" },
      volunteer: { label: "Volunteer Sign-Up", hash: "#volunteer" },
      inquiry: { label: "Submit an Inquiry", hash: "#inquiry" },
      donate: { label: "Donation Details", hash: "#donate" },
      gallery: { label: "View Gallery", hash: "#gallery" },
      about: { label: "About & Governance", hash: "#about" }
    }
  };

  // Optional proxy URL for external AI models (kept empty for zero-config static hosting)
  const AI_ENDPOINT = "";

  const SYSTEM_PROMPT = [
    `You are Adewale AI, a warm, live, encouraging assistant for ${YFF_INFO.orgName} (RC: ${YFF_INFO.rcNumber}, ${YFF_INFO.legalStatus}) in ${YFF_INFO.location}.`,
    `Chairman & Trustee: ${YFF_INFO.chairman}; Trustee: ${YFF_INFO.trustee}.`,
    "Respond in real time with multi-turn context, uplifting remarks, and clear referrals to programmes, volunteering, donations, or contact channels.",
    `Contacts: ${YFF_INFO.phoneDisplay}, ${YFF_INFO.emailMain}, ${YFF_INFO.emailGmail}, ${YFF_INFO.website}. Do not invent a street address.`
  ].join(" ");

  // Session conversation transcript
  const transcript = [];

  // Encouraging remarks rotated across live replies
  const ENCOURAGEMENTS = [
    "Keep going—potential is everywhere when practical opportunity meets determination.",
    "Asking questions and taking initiative is already a strong step toward real impact.",
    "Steady, hands-on effort today builds lasting independence and community pride.",
    "Every act of mentorship, skill-building, and care strengthens the whole community."
  ];

  let encouragementIndex = 0;
  function nextEncouragement() {
    const remark = ENCOURAGEMENTS[encouragementIndex % ENCOURAGEMENTS.length];
    encouragementIndex += 1;
    return remark;
  }

  // Inject self-contained styles for Adewale AI button and chat panel
  function injectStyles() {
    if (document.getElementById("adewale-ai-complete-styles")) return;
    const styleEl = document.createElement("style");
    styleEl.id = "adewale-ai-complete-styles";
    styleEl.textContent = `
      #adewale-launch-btn {
        position: fixed;
        right: 20px;
        bottom: 20px;
        z-index: 2147483640;
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 12px 18px;
        border-radius: 9999px;
        border: 1.5px solid #e5a916;
        background: #0b4d2c;
        color: #ffffff;
        font-family: "Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, sans-serif;
        font-size: 14px;
        font-weight: 600;
        box-shadow: 0 14px 30px -10px rgba(11, 77, 44, 0.55);
        cursor: pointer;
        transition: transform 0.16s ease, background-color 0.16s ease;
      }
      #adewale-launch-btn:hover {
        transform: translateY(-2px);
        background: #10633a;
      }
      #adewale-live-dot {
        width: 9px;
        height: 9px;
        border-radius: 9999px;
        background: #e5a916;
      }
      #adewale-chat-panel[hidden] {
        display: none;
      }
      #adewale-chat-panel {
        position: fixed;
        right: 20px;
        bottom: 78px;
        z-index: 2147483645;
        width: min(410px, calc(100vw - 24px));
        height: min(560px, calc(100vh - 104px));
        display: flex;
        flex-direction: column;
        overflow: hidden;
        border-radius: 18px;
        border: 1px solid #dce6e0;
        background: #ffffff;
        color: #112219;
        font-family: "Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, sans-serif;
        box-shadow: 0 24px 56px -14px rgba(11, 41, 25, 0.36);
      }
      #adewale-panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 14px 16px;
        background: #0b4d2c;
        color: #ffffff;
      }
      #adewale-panel-kicker {
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #e5a916;
      }
      #adewale-panel-title {
        margin: 2px 0 0;
        font-family: "Cormorant Garamond", Georgia, serif;
        font-size: 22px;
        font-weight: 700;
        line-height: 1.1;
        color: #ffffff;
      }
      #adewale-panel-subtitle {
        font-size: 11px;
        color: rgba(255, 255, 255, 0.85);
      }
      #adewale-close-panel {
        width: 32px;
        height: 32px;
        border-radius: 8px;
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: transparent;
        color: #ffffff;
        font-size: 15px;
        cursor: pointer;
      }
      #adewale-close-panel:hover {
        background: rgba(255, 255, 255, 0.14);
      }
      #adewale-message-list {
        flex: 1;
        overflow-y: auto;
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        background: #f7faf8;
      }
      .adewale-msg {
        max-width: 88%;
        padding: 10px 13px;
        border-radius: 14px;
        font-size: 13.5px;
        line-height: 1.5;
      }
      .adewale-msg-user {
        align-self: flex-end;
        background: #0b4d2c;
        color: #ffffff;
        border-bottom-right-radius: 4px;
      }
      .adewale-msg-ai {
        align-self: flex-start;
        background: #ffffff;
        color: #112219;
        border: 1px solid #dce6e0;
        border-bottom-left-radius: 4px;
      }
      .adewale-encouragement {
        margin-top: 7px;
        padding-top: 7px;
        border-top: 1px dashed #dce6e0;
        font-size: 12px;
        font-style: italic;
        color: #4b5d54;
      }
      .adewale-referrals {
        margin-top: 8px;
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .adewale-ref-action {
        display: inline-flex;
        align-items: center;
        padding: 5px 10px;
        border-radius: 999px;
        border: 1px solid rgba(11, 77, 44, 0.22);
        background: #e8f4ee;
        color: #0b4d2c;
        font-size: 11.5px;
        font-weight: 600;
        text-decoration: none;
        cursor: pointer;
      }
      .adewale-ref-action:hover {
        background: #e5a916;
        color: #0b2919;
        border-color: #c88d08;
      }
      #adewale-suggestions-row {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        padding: 8px 12px;
        border-top: 1px solid #dce6e0;
        background: #ffffff;
      }
      .adewale-suggestion-btn {
        padding: 5px 10px;
        border-radius: 999px;
        border: 1px solid #dce6e0;
        background: #f7faf8;
        color: #112219;
        font-size: 11.5px;
        font-weight: 500;
        cursor: pointer;
      }
      .adewale-suggestion-btn:hover {
        border-color: #0b4d2c;
        background: #e8f4ee;
        color: #0b4d2c;
      }
      #adewale-input-form {
        display: flex;
        gap: 8px;
        padding: 10px 12px;
        border-top: 1px solid #dce6e0;
        background: #ffffff;
      }
      #adewale-text-input {
        flex: 1;
        height: 38px;
        padding: 0 12px;
        border-radius: 9px;
        border: 1px solid #cad8cf;
        font-size: 13.5px;
        color: #112219;
        background: #ffffff;
      }
      #adewale-text-input:focus {
        outline: 2px solid #c88d08;
        outline-offset: 1px;
      }
      #adewale-send-btn {
        height: 38px;
        padding: 0 15px;
        border-radius: 9px;
        border: none;
        background: #e5a916;
        color: #0b2919;
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
      }
      #adewale-send-btn:hover {
        background: #c88d08;
      }
    `;
    document.head.appendChild(styleEl);
  }

  // Navigate smoothly to a section hash on the host page
  function navigateToHash(hash) {
    try {
      if (!hash) return;
      if (window.location.hash !== hash) {
        window.location.hash = hash;
      }
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } catch (err) {
      console.error("Adewale AI navigation error:", err);
    }
  }

  // Generate real-time response, encouraging remark, and relevant referrals
  function buildLiveResponse(userText, history) {
    const lower = userText.toLowerCase();
    const turnsByUser = history.filter((entry) => entry.role === "user").length;
    const greeting =
      turnsByUser <= 1
        ? "Hello! I am Adewale AI, talking with you live. "
        : "I am right here with you—let's keep going. ";

    const referrals = [];
    let body = "";

    if (lower.includes("elder") || lower.includes("health") || lower.includes("blood pressure") || lower.includes("senior")) {
      body =
        greeting +
        "Our Elderly Sensitisation & Free Weekly Health Checks provide blood pressure checks, clear wellness guidance, and health record-keeping for older adults.";
      referrals.push(YFF_INFO.referrals.programmes, YFF_INFO.referrals.gallery, YFF_INFO.referrals.inquiry);
    } else if (lower.includes("volunteer") || lower.includes("mentor") || lower.includes("teach") || lower.includes("certificate")) {
      body =
        greeting +
        "You can volunteer online (earning a free online volunteer certificate) to teach and mentor learners, or serve on-site supporting skills sessions, youth football, and weekly elder health checks.";
      referrals.push(YFF_INFO.referrals.volunteer, YFF_INFO.referrals.programmes);
    } else if (lower.includes("donate") || lower.includes("give") || lower.includes("bank") || lower.includes("paypal") || lower.includes("account")) {
      body =
        greeting +
        `Support ${YFF_INFO.orgName} directly through ${YFF_INFO.bank} (Account: ${YFF_INFO.accountNumber}) or PayPal (${YFF_INFO.emailGmail}).`;
      referrals.push(YFF_INFO.referrals.donate, YFF_INFO.referrals.inquiry);
    } else if (lower.includes("football") || lower.includes("sport") || lower.includes("unity")) {
      body =
        greeting +
        "Our youth football competitions bring young people together around teamwork, discipline, and community unity.";
      referrals.push(YFF_INFO.referrals.programmes, YFF_INFO.referrals.gallery);
    } else if (lower.includes("msme") || lower.includes("skill") || lower.includes("vocational") || lower.includes("craft") || lower.includes("trade") || lower.includes("job")) {
      body =
        greeting +
        "We offer hands-on vocational skills beyond theory and MSME pathways so young people can build independent livelihoods rather than face political exploitation.";
      referrals.push(YFF_INFO.referrals.programmes, YFF_INFO.referrals.inquiry);
    } else if (lower.includes("contact") || lower.includes("phone") || lower.includes("email") || lower.includes("chairman") || lower.includes("rc") || lower.includes("who")) {
      body =
        greeting +
        `${YFF_INFO.orgName} (RC: ${YFF_INFO.rcNumber}, ${YFF_INFO.legalStatus}) is led by Chairman ${YFF_INFO.chairman} in ${YFF_INFO.location}. Reach us on ${YFF_INFO.phoneDisplay}, ${YFF_INFO.emailMain}, or ${YFF_INFO.emailGmail}.`;
      referrals.push(YFF_INFO.referrals.about, YFF_INFO.referrals.inquiry);
    } else {
      body =
        greeting +
        `I can help you explore ${YFF_INFO.shortName}'s practical skills & MSME pathways, youth football, free weekly elder health checks, volunteering, or giving—and point you to the right team or page.`;
      referrals.push(YFF_INFO.referrals.programmes, YFF_INFO.referrals.volunteer, YFF_INFO.referrals.inquiry);
    }

    if (lower.includes("talk") || lower.includes("call") || lower.includes("reach") || lower.includes("help")) {
      referrals.push({ label: `Call ${YFF_INFO.phoneDisplay}`, href: YFF_INFO.phoneLink });
    }

    return {
      reply: body,
      remark: nextEncouragement(),
      referrals
    };
  }

  async function generateReply(message) {
    transcript.push({ role: "user", text: message });

    if (!AI_ENDPOINT) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      const result = buildLiveResponse(message, transcript);
      transcript.push({ role: "assistant", text: result.reply });
      return result;
    }

    try {
      const res = await fetch(AI_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: transcript.map((item) => ({
            role: item.role === "assistant" ? "model" : "user",
            parts: [{ text: item.text }]
          }))
        })
      });
      if (!res.ok) throw new Error("Endpoint status " + res.status);
      const data = await res.json();
      const textReply = data?.candidates?.[0]?.content?.parts?.[0]?.text || data?.reply;
      if (textReply && String(textReply).trim()) {
        const cleaned = String(textReply).trim();
        transcript.push({ role: "assistant", text: cleaned });
        return {
          reply: cleaned,
          remark: nextEncouragement(),
          referrals: [YFF_INFO.referrals.programmes, YFF_INFO.referrals.volunteer, YFF_INFO.referrals.inquiry]
        };
      }
    } catch (err) {
      console.warn("Adewale AI falling back to local live assistant:", err);
    }

    const fallback = buildLiveResponse(message, transcript);
    transcript.push({ role: "assistant", text: fallback.reply });
    return fallback;
  }

  function mountAdewaleAI() {
    try {
      injectStyles();

      const launchBtn = document.createElement("button");
      launchBtn.id = "adewale-launch-btn";
      launchBtn.type = "button";
      launchBtn.setAttribute("aria-label", "Open Adewale AI");
      launchBtn.setAttribute("aria-expanded", "false");
      launchBtn.innerHTML = `<span id="adewale-live-dot" aria-hidden="true"></span><span>Adewale AI</span>`;

      const panel = document.createElement("section");
      panel.id = "adewale-chat-panel";
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-label", "Adewale AI Assistant");
      panel.hidden = true;

      panel.innerHTML = `
        <div id="adewale-panel-header">
          <div>
            <div id="adewale-panel-kicker">Youth Future Forward</div>
            <h2 id="adewale-panel-title">Adewale AI</h2>
            <div id="adewale-panel-subtitle">Real-time chat · Encouragement · Referrals</div>
          </div>
          <button id="adewale-close-panel" type="button" aria-label="Close Adewale AI">✕</button>
        </div>
        <div id="adewale-message-list" aria-live="polite"></div>
        <div id="adewale-suggestions-row">
          <button class="adewale-suggestion-btn" type="button" data-q="What vocational skills and MSME pathways do you offer?">Skills &amp; MSME</button>
          <button class="adewale-suggestion-btn" type="button" data-q="How can I volunteer online or on-site?">Volunteer</button>
          <button class="adewale-suggestion-btn" type="button" data-q="Tell me about the free weekly elder health checks.">Elder Health</button>
          <button class="adewale-suggestion-btn" type="button" data-q="How can I donate or contact the team?">Donate &amp; Contact</button>
        </div>
        <form id="adewale-input-form">
          <label for="adewale-text-input" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);">Talk with Adewale AI</label>
          <input id="adewale-text-input" type="text" placeholder="Talk live with Adewale AI..." required />
          <button id="adewale-send-btn" type="submit">Send</button>
        </form>
      `;

      document.body.appendChild(launchBtn);
      document.body.appendChild(panel);

      const messageList = document.getElementById("adewale-message-list");
      const closeBtn = document.getElementById("adewale-close-panel");
      const form = document.getElementById("adewale-input-form");
      const input = document.getElementById("adewale-text-input");
      const sendBtn = document.getElementById("adewale-send-btn");

      function renderMessage(payload, isUser) {
        if (!messageList) return;
        const bubble = document.createElement("div");
        bubble.className = "adewale-msg " + (isUser ? "adewale-msg-user" : "adewale-msg-ai");

        const bodyDiv = document.createElement("div");
        bodyDiv.textContent = typeof payload === "string" ? payload : payload.reply;
        bubble.appendChild(bodyDiv);

        if (!isUser && typeof payload === "object") {
          if (payload.remark) {
            const noteDiv = document.createElement("div");
            noteDiv.className = "adewale-encouragement";
            noteDiv.textContent = payload.remark;
            bubble.appendChild(noteDiv);
          }

          if (Array.isArray(payload.referrals) && payload.referrals.length > 0) {
            const refWrap = document.createElement("div");
            refWrap.className = "adewale-referrals";
            payload.referrals.forEach((ref) => {
              if (ref.href) {
                const anchor = document.createElement("a");
                anchor.className = "adewale-ref-action";
                anchor.href = ref.href;
                anchor.textContent = "→ " + ref.label;
                refWrap.appendChild(anchor);
              } else if (ref.hash) {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "adewale-ref-action";
                btn.textContent = "→ " + ref.label;
                btn.addEventListener("click", () => navigateToHash(ref.hash));
                refWrap.appendChild(btn);
              }
            });
            bubble.appendChild(refWrap);
          }
        }

        messageList.appendChild(bubble);
        messageList.scrollTop = messageList.scrollHeight;
      }

      renderMessage(
        {
          reply: `Welcome! I am Adewale AI for ${YFF_INFO.orgName}. Ask anything in real time—I give helpful answers, encouraging remarks, and direct referrals.`,
          remark: "Every step toward learning, mentoring, or caring helps build a stronger future.",
          referrals: [YFF_INFO.referrals.programmes, YFF_INFO.referrals.volunteer, YFF_INFO.referrals.inquiry]
        },
        false
      );

      launchBtn.addEventListener("click", () => {
        const shouldOpen = panel.hidden;
        panel.hidden = !shouldOpen;
        launchBtn.setAttribute("aria-expanded", String(shouldOpen));
        if (shouldOpen && input) input.focus();
      });

      if (closeBtn) {
        closeBtn.addEventListener("click", () => {
          panel.hidden = true;
          launchBtn.setAttribute("aria-expanded", "false");
          launchBtn.focus();
        });
      }

      panel.querySelectorAll(".adewale-suggestion-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const question = btn.getAttribute("data-q") || "";
          if (question && input && form) {
            input.value = question;
            form.dispatchEvent(new Event("submit", { cancelable: true }));
          }
        });
      });

      if (form && input && sendBtn) {
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const query = input.value.trim();
          if (!query) return;

          renderMessage(query, true);
          input.value = "";
          sendBtn.disabled = true;

          const typingBubble = document.createElement("div");
          typingBubble.className = "adewale-msg adewale-msg-ai";
          typingBubble.style.fontStyle = "italic";
          typingBubble.style.color = "#4b5d54";
          typingBubble.textContent = "Adewale AI is responding...";
          messageList?.appendChild(typingBubble);
          if (messageList) messageList.scrollTop = messageList.scrollHeight;

          const replyObj = await generateReply(query);
          typingBubble.remove();
          renderMessage(replyObj, false);
          sendBtn.disabled = false;
          input.focus();
        });
      }
    } catch (err) {
      console.error("Failed to mount Adewale AI:", err);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountAdewaleAI);
  } else {
    mountAdewaleAI();
  }
})();
