/* =========================================================
   Twin Cities Animal Rescue - Touchstone 4 JavaScript
   Includes:
   1. Two arrays of objects (programsData & validationRules)
   2. Modular functions for interactivity, storage & validation
   3. Interactive Program Matcher & Saver (services.html)
   4. Custom JS Form Validation + Dual localStorage Pre-Fill (contact.html)
   ========================================================= */

// Array 1: Program objects for interactive matching & saving on services.html
const programsData = [
  {
    id: "volunteer",
    title: "Shelter & Event Volunteer",
    schedule: "Flexible 2-hour shifts (Weekdays or Weekends)",
    commitment: "2+ shifts per month",
    description: "Walk dogs, socialize cats, greet visitors at weekend adoption events, or help transport rescued pets to vet visits."
  },
  {
    id: "foster",
    title: "Home Foster Caregiver",
    schedule: "2 to 6 weeks per foster placement",
    commitment: "Temporary home care (100% of supplies & vet care covered)",
    description: "Provide a quiet, loving temporary home for puppies, kittens, or recovering adult pets until they are ready for adoption."
  },
  {
    id: "adoption",
    title: "Forever Home Adopter",
    schedule: "Meet-and-greet appointments Tuesday–Sunday",
    commitment: "Lifelong companion care",
    description: "Connect with an adoption coordinator to meet dogs, cats, and small animals matched to your home and lifestyle."
  }
];

// Array 2: Field validation rule objects for contact.html
const validationRules = [
  {
    fieldId: "full-name",
    errorId: "error-full-name",
    validate: (val) => val.trim().length >= 2,
    message: "Please enter your full name (at least 2 characters)."
  },
  {
    fieldId: "email-address",
    errorId: "error-email-address",
    validate: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()),
    message: "Please enter a valid email address (for example, name@example.com)."
  },
  {
    fieldId: "interest-type",
    errorId: "error-interest-type",
    validate: (val) => val.trim() !== "",
    message: "Please select whether you are interested in volunteering, fostering, or adopting."
  },
  {
    fieldId: "availability",
    errorId: "error-availability",
    validate: (val) => val.trim().length >= 3,
    message: "Please enter your general availability (at least 3 characters)."
  },
  {
    fieldId: "pet-experience",
    errorId: "error-pet-experience",
    validate: (val) => val.trim().length >= 10,
    message: "Please share at least 10 characters describing your experience with pets."
  }
];

// Storage keys
const STORAGE_KEY_PROGRAM = "tcar_selected_program";
const STORAGE_KEY_APPLICANT = "tcar_applicant_profile";

// Function 1: Initialize interactive program matcher on services.html
function initProgramExplorer() {
  const buttons = document.querySelectorAll(".program-btn");
  const detailsBox = document.getElementById("program-details");
  const savedBanner = document.getElementById("saved-program-banner");

  if (!buttons.length || !detailsBox) return;

  // Load previously saved program on page open
  const savedId = localStorage.getItem(STORAGE_KEY_PROGRAM);
  if (savedId) {
    renderProgramDetails(savedId, detailsBox, savedBanner, true);
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selectedId = btn.getAttribute("data-program");
      localStorage.setItem(STORAGE_KEY_PROGRAM, selectedId);
      renderProgramDetails(selectedId, detailsBox, savedBanner, false);
    });
  });
}

// Function 2: Dynamically update DOM with selected program object
function renderProgramDetails(programId, detailsBox, savedBanner, isRestored) {
  const match = programsData.find((item) => item.id === programId);
  if (!match) return;

  detailsBox.innerHTML = `
    <h3>${match.title}</h3>
    <p><strong>Schedule:</strong> ${match.schedule}</p>
    <p><strong>Commitment:</strong> ${match.commitment}</p>
    <p>${match.description}</p>
    <p><a href="contact.html">Continue to Interest Form with "${match.title}" Selected &rarr;</a></p>
  `;

  if (savedBanner) {
    savedBanner.textContent = isRestored
      ? `Welcome back! Your saved program interest is: ${match.title}.`
      : `Saved! "${match.title}" has been saved to your browser for your application.`;
  }
}

// Function 3: Pre-fill contact.html form using saved localStorage data
function loadSavedFormData() {
  const form = document.getElementById("interest-form");
  const statusBanner = document.getElementById("storage-status-banner");
  if (!form) return;

  const savedProgram = localStorage.getItem(STORAGE_KEY_PROGRAM);
  const savedProfileRaw = localStorage.getItem(STORAGE_KEY_APPLICANT);
  const restoredItems = [];

  if (savedProgram) {
    const interestSelect = document.getElementById("interest-type");
    if (interestSelect) {
      interestSelect.value = savedProgram;
      restoredItems.push(`Interest Type (${savedProgram})`);
    }
  }

  if (savedProfileRaw) {
    const profile = JSON.parse(savedProfileRaw);
    const nameInput = document.getElementById("full-name");
    const emailInput = document.getElementById("email-address");
    if (nameInput && profile.fullName) {
      nameInput.value = profile.fullName;
      restoredItems.push(`Full Name (${profile.fullName})`);
    }
    if (emailInput && profile.emailAddress) {
      emailInput.value = profile.emailAddress;
      restoredItems.push(`Email (${profile.emailAddress})`);
    }
  }

  if (statusBanner && restoredItems.length > 0) {
    statusBanner.textContent = `Restored from browser storage: ${restoredItems.join(", ")}.`;
  }
}

// Function 4: Validate a single field and display inline error message
function validateSingleField(rule) {
  const inputEl = document.getElementById(rule.fieldId);
  const errorEl = document.getElementById(rule.errorId);
  if (!inputEl || !errorEl) return true;

  const isValid = rule.validate(inputEl.value);
  if (!isValid) {
    errorEl.textContent = rule.message;
    inputEl.classList.add("input-invalid");
    return false;
  } else {
    errorEl.textContent = "";
    inputEl.classList.remove("input-invalid");
    return true;
  }
}

// Function 5: Attach form submission and live validation handlers on contact.html
function initContactFormValidation() {
  const form = document.getElementById("interest-form");
  const formFeedback = document.getElementById("form-submit-feedback");
  if (!form) return;

  // Clear or update error as user edits each field without losing input
  validationRules.forEach((rule) => {
    const inputEl = document.getElementById(rule.fieldId);
    if (inputEl) {
      inputEl.addEventListener("input", () => validateSingleField(rule));
      inputEl.addEventListener("change", () => validateSingleField(rule));
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let allValid = true;

    validationRules.forEach((rule) => {
      const fieldValid = validateSingleField(rule);
      if (!fieldValid) {
        allValid = false;
      }
    });

    if (!allValid) {
      if (formFeedback) {
        formFeedback.textContent = "Please fix the highlighted errors above before submitting.";
        formFeedback.className = "feedback-error";
      }
      return;
    }

    // Save applicant profile and selected program to localStorage on valid submit
    const fullName = document.getElementById("full-name").value.trim();
    const emailAddress = document.getElementById("email-address").value.trim();
    const interestType = document.getElementById("interest-type").value;

    localStorage.setItem(STORAGE_KEY_PROGRAM, interestType);
    localStorage.setItem(
      STORAGE_KEY_APPLICANT,
      JSON.stringify({ fullName, emailAddress })
    );

    if (formFeedback) {
      formFeedback.textContent = `Thank you, ${fullName}! Your ${interestType} inquiry has been validated and saved to your browser.`;
      formFeedback.className = "feedback-success";
    }
  });
}

// Run initializers once DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  initProgramExplorer();
  loadSavedFormData();
  initContactFormValidation();
});
