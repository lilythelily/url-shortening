"use strict";

const form = document.querySelector("form");
const input = document.querySelector("input");
const resultContainer = document.querySelector(".url-container");
const errorMsg = document.querySelector("small");
const copyBtns = document.querySelectorAll(".small-square-btn");
const toast = document.querySelector(".toast-p");

// --- shorten url ---
async function shortenUrl(longUrl) {
  const apiUrl = `https://is.gd/create.php?format=json&url=${encodeURIComponent(
    longUrl.trim()
  )}`;

  try {
    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const data = await response.json();
    if (data.errorcode) {
      throw new Error(data.errormessage);
    }
    return data.shorturl;
  } catch (error) {
    show(errorMsg);
    errorMsg.textContent = "Please enter a valid link to shorten";
    console.error("Failed to shorten URL:", error.message);
    throw error;
  }
}

// --- display results ---

function show(item) {
  item.classList.remove("hide");
}

function hide(item) {
  item.classList.add("hide");
}

function toggleHide(item) {
  item.classList.toggle("hide");
}

function error() {
  show(errorMsg);
  input.classList.add("red");
  input.classList.add("error-placeholder");
}

function hideError() {
  hide(errorMsg);
  input.classList.remove("red");
  input.classList.remove("error-placeholder");
}

function renderResult(previousUrl, shortUrl, container = resultContainer) {
  const resultCard = document.createElement("div");
  resultCard.innerHTML = `
              <div class="url-item">
                  <p class="url-before"></p>
                  <div class="after-btn">
                  <p class="url-after"></p>
                  <button type="button" class="small-btn main-btn square-btn small-square-btn">Copy</button>
                  </div>
                </div>
          `;

  resultCard.querySelector(".url-before").textContent = previousUrl;
  resultCard.querySelector(".url-after").textContent = shortUrl;
  container.append(resultCard);
}

// --- form submit ---

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const previousUrl = input.value.trim();

  if (previousUrl == "") {
    error();
    return;
  } else {
    hideError();
  }

  try {
    const shortUrl = await shortenUrl(previousUrl);
    show(resultContainer);
    renderResult(previousUrl, shortUrl, resultContainer);
    input.value = "";

    const urlSet = { previousUrl, shortUrl };
    const parsedResults = JSON.parse(localStorage.getItem("urlResults"));
    const storedResults = Array.isArray(parsedResults) ? parsedResults : [];
    storedResults.push(urlSet);
    localStorage.setItem("urlResults", JSON.stringify(storedResults));
  } catch (error) {
    console.error("Failed:", error.message);
  }
});

// --- copy to clipboard ---

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (error) {
    console.error("failed to copy", error);
  }
}

let toastTimeoutId;

resultContainer.addEventListener("click", (e) => {
  const copyBtn = e.target.closest(".small-square-btn");
  if (!copyBtn) return;

  const targetText = copyBtn.previousElementSibling;
  if (!targetText) return;

  copyText(targetText.textContent);
  show(toast);
  toastTimeoutId = setTimeout(() => {
    hide(toast);
  }, 2000);
});

// --- Display stored results after refresh ---

window.addEventListener("load", () => {
  const parsedResults = JSON.parse(localStorage.getItem("urlResults"));
  const storedResults = Array.isArray(parsedResults) ? parsedResults : [];

  if (storedResults.length > 0) {
    show(resultContainer);
    storedResults.forEach(({ previousUrl, shortUrl }) => {
      renderResult(previousUrl, shortUrl, resultContainer);
    });
  }
});

// --- hamburger menu control ---

const hamburgerIcon = document.querySelector(".hamburger-icon");
const hamburgerPanel = document.querySelector(".hamburger-panel");

document.addEventListener("click", (e) => {
  if (e.target === hamburgerIcon) {
    show(hamburgerPanel);
  } else {
    hide(hamburgerPanel);
  }
});

// --- scroll to top ---

const footerLogo = document.querySelector(".footer-logo-btn");
const topLogo = document.querySelector(".top-logo");

document.addEventListener("click", (e) => {
  if (e.target === footerLogo || e.target === topLogo) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});
