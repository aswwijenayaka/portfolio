/**
 * Sanduni Wijenayake — Editorial Minimalist QA Portfolio
 * Clean, understated interactions: light-first reading theme toggle,
 * domain project filters, native <dialog> QA notes sheet, and contact tools.
 */

const liveAnnouncer = document.getElementById("live-announcer");
const toastContainer = document.getElementById("toast-container");

function notify(message) {
  if (liveAnnouncer) {
    liveAnnouncer.textContent = "";
    window.setTimeout(() => {
      liveAnnouncer.textContent = message;
    }, 40);
  }

  if (toastContainer) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    toastContainer.appendChild(toast);
    window.setTimeout(() => {
      toast.remove();
    }, 3000);
  }
}

/* ==========================================================================
   1. READING THEME TOGGLE (Dark-First Editorial Canvas)
   ========================================================================== */
const schemeMeta = document.querySelector('meta[name="color-scheme"]');
const themeToggle = document.getElementById("theme-toggle");

themeToggle?.addEventListener("click", () => {
  const current = schemeMeta?.content === "light" ? "light" : "dark";
  const next = current === "dark" ? "light" : "dark";

  if (schemeMeta) {
    schemeMeta.content = next;
  }

  try {
    if (next === "dark") {
      localStorage.removeItem("editorial-scheme");
    } else {
      localStorage.setItem("editorial-scheme", "light");
    }
  } catch {}

  notify(next === "dark" ? "Dark editorial theme" : "Light paper theme");
});

window.addEventListener("storage", (event) => {
  if (event.key === "editorial-scheme" && schemeMeta) {
    schemeMeta.content = event.newValue === "light" ? "light" : "dark";
  }
});

/* ==========================================================================
   2. NATIVE <dialog> LIGHT DISMISS FALLBACK FOR SAFARI
   ========================================================================== */
if (typeof HTMLDialogElement !== "undefined") {
  for (const dialog of document.querySelectorAll("dialog")) {
    dialog.addEventListener("close", () => {
      dialog.returnValue = "";
    });
  }

  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && isOutside(e, dialog)) {
          dialog.close();
        }
      });
    }
  }
}

/* ==========================================================================
   3. KEY PROJECTS FILTER & QA VERIFICATION SHEET DIALOG
   ========================================================================== */
const PROJECT_SPECS = {
  "iot-system": {
    stack: "IoT Devices · Real-Time Monitoring",
    title: "Automated Data Storing System",
    overview:
      "Real-time monitoring system built to track a fish tank’s environmental conditions through IoT sensors and persist continuous telemetry logs.",
    scenarios: [
      "Boundary value checks on temperature and environmental alert thresholds.",
      "Graceful handling of delayed or dropped sensor readings without corrupting stored records.",
      "Chronological timestamp accuracy across continuous automated data storage cycles.",
    ],
  },
  "library-angular": {
    stack: "Angular · Web Application",
    title: "Library Book Ordering System",
    overview:
      "Web application built with Angular to streamline catalog discovery, book management, and ordering workflows for libraries.",
    scenarios: [
      "Form validation rules across book search, reservation inputs, and order quantities.",
      "Consistent stock and availability updates after placing or canceling book orders.",
      "Prevention of duplicate order submissions on rapid repeated clicks.",
    ],
  },
  "student-sql": {
    stack: "SQL Database · Academic Records",
    title: "Student Management System",
    overview:
      "Database-driven institutional system designed for managing student enrollments, profiles, and academic records.",
    scenarios: [
      "Relational integrity and foreign-key enforcement across student and enrollment tables.",
      "Unique student identifier validation and clear error messaging on duplicate entries.",
      "Accurate CRUD persistence and filtered cohort query results.",
    ],
  },
  "warehouse-app": {
    stack: "Enterprise Application · Inventory",
    title: "Warehouse Management System",
    overview:
      "Operational application for viewing, organizing, and updating item stock information across a warehouse.",
    scenarios: [
      "Zero and negative stock boundary guards when dispatching or adjusting item quantities.",
      "Accurate SKU search, category filtering, and low-inventory status indicators.",
      "Data consistency across sequential inbound and outbound stock updates.",
    ],
  },
  "hotel-java": {
    stack: "Java · Hospitality Web",
    title: "Hotel Website",
    overview:
      "Designed and developed a hospitality website showcasing rooms, guest facilities, and booking inquiry workflows.",
    scenarios: [
      "End-to-end guest navigation from accommodation browsing to inquiry submission.",
      "Input validation on guest contact details and requested reservation dates.",
      "Responsive layout consistency and link integrity across desktop and mobile browsers.",
    ],
  },
};

const filterButtons = Array.from(document.querySelectorAll(".seg-btn"));
const projectRows = Array.from(document.querySelectorAll(".project-row"));

for (const btn of filterButtons) {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter || "all";
    for (const item of filterButtons) {
      const active = item === btn;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    }

    let count = 0;
    for (const row of projectRows) {
      const match = filter === "all" || row.dataset.category === filter;
      row.hidden = !match;
      if (match) count += 1;
    }

    notify(`Showing ${count} project${count === 1 ? "" : "s"}`);
  });
}

const projectDialog = document.getElementById("project-dialog");

for (const btn of document.querySelectorAll(".project-inspect-btn")) {
  btn.addEventListener("click", () => {
    const key = btn.dataset.project;
    const spec = key ? PROJECT_SPECS[key] : null;
    if (!spec || !projectDialog) return;

    document.getElementById("project-dialog-stack").textContent = spec.stack;
    document.getElementById("project-dialog-title").textContent = spec.title;
    document.getElementById("project-dialog-overview").textContent = spec.overview;

    const listEl = document.getElementById("project-dialog-scenarios");
    if (listEl) {
      listEl.innerHTML = "";
      for (const item of spec.scenarios) {
        const li = document.createElement("li");
        li.textContent = item;
        listEl.appendChild(li);
      }
    }

    projectDialog.showModal();
  });
}

/* ==========================================================================
   4. CLIPBOARD COPY, PRINT CV & CONTACT FORM
   ========================================================================== */
async function copyText(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    notify(message);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    notify(message);
  }
}

for (const btn of document.querySelectorAll(".copy-email-btn")) {
  btn.addEventListener("click", () => {
    const email = btn.dataset.email || "sanduniwidurangika@gmail.com";
    copyText(email, `Copied ${email}`);
  });
}

for (const link of document.querySelectorAll(".focus-form-link")) {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("sender-name");
    nameInput?.scrollIntoView({ behavior: "smooth", block: "center" });
    nameInput?.focus();
    notify("Write your message right here to send directly through the website");
  });
}

document.getElementById("print-cv-btn")?.addEventListener("click", () => {
  window.print();
});

const contactForm = document.getElementById("contact-form");
const formErrorMsg = document.getElementById("form-error-msg");
const formSuccessMsg = document.getElementById("form-success-msg");
const submitBtn = document.getElementById("contact-submit-btn");

function validateContactForm() {
  const nameEl = document.getElementById("sender-name");
  const emailEl = document.getElementById("sender-email");
  const msgEl = document.getElementById("sender-message");
  const websiteEl = document.getElementById("sender-website");

  const name = nameEl?.value.trim() || "";
  const email = emailEl?.value.trim() || "";
  const message = msgEl?.value.trim() || "";
  const website = websiteEl?.value || "";

  if (formSuccessMsg) {
    formSuccessMsg.hidden = true;
    formSuccessMsg.textContent = "";
  }

  if (!name || !email || !message) {
    if (formErrorMsg) {
      formErrorMsg.hidden = false;
      formErrorMsg.textContent = "Please fill in your name, email, and message.";
    }
    [nameEl, emailEl, msgEl].find((el) => !el?.value.trim())?.focus();
    return null;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    if (formErrorMsg) {
      formErrorMsg.hidden = false;
      formErrorMsg.textContent = "Please enter a valid email address.";
    }
    emailEl?.focus();
    return null;
  }

  if (formErrorMsg) {
    formErrorMsg.hidden = true;
    formErrorMsg.textContent = "";
  }

  return { name, email, message, website };
}

contactForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = validateContactForm();
  if (!data) return;

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";
  }

  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const payload = await res.json().catch(() => ({}));

    if (!res.ok || !payload.ok) {
      throw new Error(payload.error || "Could not send message. Please try again.");
    }

    contactForm.reset();
    if (formSuccessMsg) {
      formSuccessMsg.hidden = false;
      formSuccessMsg.textContent = "Message sent! Sanduni will receive it in her inbox shortly.";
    }
    notify("Message sent directly to Sanduni's inbox!");
  } catch (err) {
    if (formErrorMsg) {
      formErrorMsg.hidden = false;
      formErrorMsg.textContent =
        err instanceof Error ? err.message : "Could not send message right now.";
    }
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send Message";
    }
  }
});

document.getElementById("copy-message-btn")?.addEventListener("click", () => {
  const data = validateContactForm();
  if (!data) return;

  const text = `To: sanduniwidurangika@gmail.com\nFrom: ${data.name} (${data.email})\n\nHello Sanduni,\n\n${data.message}`;
  copyText(text, "Copied message & Sanduni's email");
});
