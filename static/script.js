
const generateBtn = document.getElementById("generate-btn");
const copyBtn = document.getElementById("copy-btn");
const clearBtn = document.getElementById("clear-btn");

const quoteText = document.getElementById("current-quote");
const quoteAuthor = document.getElementById("current-author");

const historyList = document.getElementById("history-list");
const searchInput = document.getElementById("search-input");
const emptyMessage = document.getElementById("empty-message");

const loader = document.getElementById("loader");
const notification = document.getElementById("notification");

let currentFilter = "all";


// Show notification
function showNotification(message, type = "success") {
    notification.textContent = message;
    notification.className = `notification ${type} show`;

    setTimeout(() => {
        notification.classList.remove("show");
    }, 2500);
}


// Copy quote to clipboard
async function copyText(quote, author) {
    const text = `"${quote}" — ${author}`;

    try {
        await navigator.clipboard.writeText(text);
        showNotification("Quote copied successfully!");
    } catch (error) {
        showNotification("Unable to copy quote.", "error");
    }
}


// Generate a new quote
generateBtn.addEventListener("click", async () => {

    generateBtn.disabled = true;
    loader.classList.remove("hidden");

    try {
        const response = await fetch("/api/generate", {
            method: "POST"
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to generate quote.");
        }

        const quote = data.quote;

        quoteText.textContent = quote.quote;
        quoteAuthor.textContent = `— ${quote.author}`;

        addQuoteToHistory(quote);

        showNotification("New quote generated!");

        applyFilters();

    } catch (error) {
        showNotification(error.message, "error");

    } finally {
        loader.classList.add("hidden");
        generateBtn.disabled = false;
    }
});


// Add newly generated quote to history
function addQuoteToHistory(quote) {

    const card = document.createElement("div");

    card.className = "history-card";

    card.dataset.id = quote._id;
    card.dataset.quote = quote.quote;
    card.dataset.author = quote.author;
    card.dataset.favorite = "false";
    card.dataset.created = quote.created_at;

    const content = document.createElement("div");
    content.className = "history-content";

    const text = document.createElement("p");
    text.className = "history-quote";
    text.textContent = quote.quote;

    const author = document.createElement("span");
    author.className = "history-author";
    author.textContent = `— ${quote.author}`;

    const date = document.createElement("small");
    date.className = "history-date";
    date.textContent = new Date(quote.created_at).toLocaleString();

    content.append(text, author, date);

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const favorite = document.createElement("button");
    favorite.className = "favorite-btn";
    favorite.textContent = "♡";

    const copy = document.createElement("button");
    copy.className = "card-copy-btn";
    copy.textContent = "📋";

    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.textContent = "🗑️";

    actions.append(favorite, copy, remove);

    card.append(content, actions);

    historyList.prepend(card);
}


// Copy current quote
copyBtn.addEventListener("click", () => {
    copyText(
        quoteText.textContent,
        quoteAuthor.textContent.replace("— ", "")
    );
});


// Handle history card buttons
historyList.addEventListener("click", async (event) => {

    const card = event.target.closest(".history-card");

    if (!card) return;

    const id = card.dataset.id;

    // Favorite button
    if (event.target.closest(".favorite-btn")) {

        try {
            const response = await fetch(`/api/favorite/${id}`, {
                method: "POST"
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message);
            }

            card.dataset.favorite = String(data.is_favorite);

            card.querySelector(".favorite-btn").textContent =
                data.is_favorite ? "❤️" : "♡";

            showNotification(
                data.is_favorite
                    ? "Added to favorites!"
                    : "Removed from favorites!"
            );

            applyFilters();

        } catch (error) {
            showNotification("Unable to update favorite.", "error");
        }
    }


    // Copy individual quote
    if (event.target.closest(".card-copy-btn")) {

        copyText(
            card.dataset.quote,
            card.dataset.author
        );
    }


    // Delete individual quote
    if (event.target.closest(".delete-btn")) {

        if (!confirm("Do you want to delete this quote?")) {
            return;
        }

        try {
            const response = await fetch(`/api/delete/${id}`, {
                method: "DELETE"
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message);
            }

            card.remove();

            applyFilters();

            showNotification("Quote deleted!");

        } catch (error) {
            showNotification("Unable to delete quote.", "error");
        }
    }

});


// Search and filter history
function applyFilters() {

    const search = searchInput.value.toLowerCase().trim();

    const cards = Array.from(
        historyList.querySelectorAll(".history-card")
    );

    let visibleCount = 0;

    cards.forEach((card, index) => {

        const quote = card.dataset.quote.toLowerCase();
        const author = card.dataset.author.toLowerCase();

        const matchesSearch =
            quote.includes(search) || author.includes(search);

        const isFavorite = card.dataset.favorite === "true";

        let matchesFilter = true;

        if (currentFilter === "favorites") {
            matchesFilter = isFavorite;
        }

        if (currentFilter === "recent") {
            matchesFilter = index < 5;
        }

        const visible = matchesSearch && matchesFilter;

        card.classList.toggle("hidden", !visible);

        if (visible) visibleCount++;
    });

    emptyMessage.classList.toggle("hidden", visibleCount !== 0);
}


// Search input
searchInput.addEventListener("input", applyFilters);


// Filter buttons
document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelector(".filter-btn.active")
            ?.classList.remove("active");

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        applyFilters();
    });

});


// Clear all history
clearBtn.addEventListener("click", async () => {

    const cards = historyList.querySelectorAll(".history-card");

    if (cards.length === 0) {
        showNotification("History is already empty.", "error");
        return;
    }

    if (!confirm("Are you sure you want to clear all history?")) {
        return;
    }

    try {
        const response = await fetch("/api/clear", {
            method: "DELETE"
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message);
        }

        historyList.innerHTML = "";

        quoteText.textContent =
            "Your daily dose of inspiration starts here.";

        quoteAuthor.textContent = "— Quote Generator";

        applyFilters();

        showNotification("All history cleared!");

    } catch (error) {
        showNotification("Unable to clear history.", "error");
    }

});
