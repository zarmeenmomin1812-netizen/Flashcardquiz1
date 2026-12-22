
/* Default Flashcards */

const defaultCards = [
    {
        question: "What is HTML?",
        answer: "HTML stands for HyperText Markup Language. It provides the structure of a web page."
    },
    {
        question: "What is CSS?",
        answer: "CSS stands for Cascading Style Sheets. It controls the appearance and design of web pages."
    },
    {
        question: "What is JavaScript?",
        answer: "JavaScript is a programming language used to make websites interactive and dynamic."
    },
    {
        question: "What is GitHub?",
        answer: "GitHub is a platform used to store, manage and collaborate on coding projects."
    },
    {
        question: "What is VS Code?",
        answer: "Visual Studio Code is a source code editor used for writing and editing programs."
    }
];

/* Application State */

let cards = loadCards();
let currentIndex = 0;
let showingAnswer = false;
let editingIndex = null;

/* Get HTML Elements */

const $ = (id) => document.getElementById(id);

/* Load Cards */

function loadCards() {
    try {
        const savedCards = localStorage.getItem("flashcards");

        if (savedCards === null) {
            return [...defaultCards];
        }

        const parsed = JSON.parse(savedCards);

        if (!Array.isArray(parsed)) {
            return [...defaultCards];
        }

        return parsed.filter(card =>
            card &&
            typeof card.question === "string" &&
            typeof card.answer === "string"
        );

    } catch (error) {
        return [...defaultCards];
    }
}

/* Save Cards */

function saveCards() {
    try {
        localStorage.setItem("flashcards", JSON.stringify(cards));
    } catch (error) {
        alert("Unable to save cards in browser storage.");
    }
}

/* Display Flashcard */

function renderCard() {

    const total = cards.length;

    $("totalCards").textContent = total;

    $("currentCard").textContent =
        total ? currentIndex + 1 : 0;

    if (total === 0) {

        $("cardLabel").textContent = "NO FLASHCARDS";

        $("cardContent").textContent =
            "Add your first flashcard to start studying!";

        $("showAnswerBtn").disabled = true;
        $("prevBtn").disabled = true;
        $("nextBtn").disabled = true;
        $("editBtn").disabled = true;
        $("deleteBtn").disabled = true;

        $("progressBar").style.width = "0%";
        $("progressText").textContent = "0%";

    } else {

        const card = cards[currentIndex];

        $("cardLabel").textContent =
            showingAnswer ? "ANSWER" : "QUESTION";

        $("cardContent").textContent =
            showingAnswer ? card.answer : card.question;

        $("showAnswerBtn").disabled = false;

        $("prevBtn").disabled = currentIndex === 0;

        $("nextBtn").disabled =
            currentIndex === total - 1;

        $("editBtn").disabled = false;
        $("deleteBtn").disabled = false;

        const progress =
            ((currentIndex + 1) / total) * 100;

        $("progressBar").style.width = progress + "%";

        $("progressText").textContent =
            Math.round(progress) + "%";
    }

    $("showAnswerBtn").textContent =
        showingAnswer ? "Hide Answer" : "Show Answer";

    renderList();
}

/* Display Flashcard List */

function renderList() {

    const search = $("searchInput").value.toLowerCase();

    const list = $("cardList");

    list.innerHTML = "";

    let found = 0;

    cards.forEach((card, index) => {

        if (!card.question.toLowerCase().includes(search)) {
            return;
        }

        found++;

        const item = document.createElement("div");

        item.className = "card-item";

        if (index === currentIndex) {
            item.classList.add("active");
        }

        const title = document.createElement("strong");

        title.textContent = card.question;

        const number = document.createElement("p");

        number.textContent =
            "Flashcard " + (index + 1);

        item.append(title, number);

        item.addEventListener("click", () => {

            currentIndex = index;

            showingAnswer = false;

            renderCard();

        });

        list.appendChild(item);

    });

    if (found === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-message";

        empty.textContent =
            "No flashcards found.";

        list.appendChild(empty);

    }
}

/* Show / Hide Answer */

$("showAnswerBtn").addEventListener("click", () => {

    if (!cards.length) return;

    showingAnswer = !showingAnswer;

    renderCard();

});

/* Previous Card */

$("prevBtn").addEventListener("click", () => {

    if (currentIndex > 0) {

        currentIndex--;

        showingAnswer = false;

        renderCard();

    }

});

/* Next Card */

$("nextBtn").addEventListener("click", () => {

    if (currentIndex < cards.length - 1) {

        currentIndex++;

        showingAnswer = false;

        renderCard();

    }

});

/* Open Add Form */

function openAddForm() {

    editingIndex = null;

    $("formTitle").textContent =
        "Add New Flashcard";

    $("questionInput").value = "";

    $("answerInput").value = "";

    $("formSection").hidden = false;

    $("questionInput").focus();

}

/* Open Edit Form */

function openEditForm() {

    if (!cards.length) return;

    editingIndex = currentIndex;

    $("formTitle").textContent =
        "Edit Flashcard";

    $("questionInput").value =
        cards[currentIndex].question;

    $("answerInput").value =
        cards[currentIndex].answer;

    $("formSection").hidden = false;

    $("questionInput").focus();

}

/* Close Form */

function closeForm() {

    $("formSection").hidden = true;

    editingIndex = null;

}

/* Save Flashcard */

function saveFlashcard() {

    const question =
        $("questionInput").value.trim();

    const answer =
        $("answerInput").value.trim();

    if (!question || !answer) {

        alert("Please enter both question and answer.");

        return;

    }

    if (editingIndex === null) {

        cards.push({
            question: question,
            answer: answer
        });

        currentIndex = cards.length - 1;

    } else {

        cards[editingIndex] = {
            question: question,
            answer: answer
        };

    }

    showingAnswer = false;

    saveCards();

    closeForm();

    renderCard();

}

/* Delete Flashcard */

function deleteFlashcard() {

    if (!cards.length) return;

    const confirmed = confirm(
        "Are you sure you want to delete this flashcard?"
    );

    if (!confirmed) return;

    cards.splice(currentIndex, 1);

    currentIndex = Math.min(
        currentIndex,
        Math.max(0, cards.length - 1)
    );

    showingAnswer = false;

    saveCards();

    renderCard();

}

/* Button Events */

$("addBtn").addEventListener("click", openAddForm);

$("editBtn").addEventListener("click", openEditForm);

$("saveBtn").addEventListener("click", saveFlashcard);

$("cancelBtn").addEventListener("click", closeForm);

$("deleteBtn").addEventListener("click", deleteFlashcard);

/* Search Flashcards */

$("searchInput").addEventListener("input", renderList);

/* Start Application */

renderCard();
