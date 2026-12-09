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
  toggleHide(errorMsg);
  input.classList.add("red");
  input.classList.add("error-placeholder");
}

function hideError() {
  toggleHide(errorMsg);
  input.classList.remove("red");
  input.classList.remove("error-placeholder");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const previousUrl = input.value.trim();
  if (!previousUrl || previousUrl == "") {
    error();
    return;
  } else {
    hideError();
  }

  show(resultContainer);
  const resultCard = document.createElement("div");

  try {
    const shortUrl = await shortenUrl(previousUrl);
    resultCard.innerHTML = `
            <div class="url-item">
                <p class="url-before">${previousUrl}</p>
                <div class="after-btn">
                <p class="url-after">${shortUrl}</p>
                <button type="button" class="small-btn main-btn square-btn small-square-btn">Copy</button>
                </div>
              </div>
        `;
    resultContainer.append(resultCard);
    input.value = "";

    // --- copy to clipboard ---

    async function copyText(text) {
      try {
        await navigator.clipboard.writeText(text);
        console.log("copied");
      } catch (error) {
        console.error("failed to copy", error);
      }
    }

    resultContainer.addEventListener("click", (e) => {
      if (e.target && e.target.classList.contains("small-square-btn")) {
        const targetText = e.target.previousElementSibling.textContent;
        copyText(targetText);
        show(toast);
        setTimeout(() => {
          hide(toast);
        }, 2000);
      }
    });

    //   ---store data in local storage---

    const urlSet = { previousUrl, shortUrl };
    const parsedResults = JSON.parse(localStorage.getItem("urlResults"));
    const storedResults = Array.isArray(parsedResults) ? parsedResults : [];

    storedResults.push(urlSet);
    localStorage.setItem("urlResults", JSON.stringify(storedResults));
  } catch (error) {
    console.error("Failed:", error.message);
    return;
  }
});

// --- Display stored results after refresh ---

window.addEventListener("load", () => {
  const parsedResults = JSON.parse(localStorage.getItem("urlResults"));
  const storedResults = Array.isArray(parsedResults) ? parsedResults : [];

  if (storedResults.length > 0) {
    show(resultContainer);
    storedResults.forEach(({ previousUrl, shortUrl }) => {
      const resultCard = document.createElement("div");
      resultCard.innerHTML = `
                  <div class="url-item">
                      <p class="url-before">${previousUrl}</p>
                      <div class="after-btn">
                      <p class="url-after">${shortUrl}</p>
                      <button type="button" class="small-btn main-btn square-btn small-square-btn">Copy</button>
                      </div>
                    </div>
              `;
      resultContainer.append(resultCard);

      // --- copy to clipboard ---

      async function copyText(text) {
        try {
          await navigator.clipboard.writeText(text);
        } catch (error) {
          console.error("failed to copy", error);
        }
      }

      resultContainer.addEventListener("click", (e) => {
        if (e.target && e.target.classList.contains("small-square-btn")) {
          const targetText = e.target.previousElementSibling.textContent;
          copyText(targetText);
          show(toast);
          setTimeout(() => {
            hide(toast);
          }, 2000);
        }
      });
    });
  } else {
    console.error("error");
  }
});

// --- hamburger menu control ---

const hamburgerIcon = document.querySelector(".hamburger-icon");
const hamburgerPanel = document.querySelector(".hamburger-panel");

document.addEventListener("click", (e) => {
  if (e.target == hamburgerIcon) {
    show(hamburgerPanel);
  } else {
    hide(hamburgerPanel);
  }
});

// --- scroll to top ---

const footerLogo = document.querySelector(".footer-logo-btn");

footerLogo.addEventListener("click", (e) => {
  if (e.target == footerLogo) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});
