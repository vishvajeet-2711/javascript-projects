
let notes = JSON.parse(localStorage.getItem("noteflow_notes")) || [];

let currentFilter = "all";
let editingId = null;

const modalElement = document.getElementById("noteModal");
const noteModal = new bootstrap.Modal(modalElement);

// SAVE DATA
function saveToStorage() {
    localStorage.setItem("noteflow_notes", JSON.stringify(notes));
}

// OPEN EDITOR
function openEditor(id = null) {
    editingId = id;

    document.getElementById("noteTitle").value = "";
    document.getElementById("noteContent").value = "";
    document.getElementById("noteCategory").value = "Personal";

    document.getElementById("modalTitle").textContent =
        id ? "Edit Note" : "Create New Note";

    if (id !== null) {
        const note = notes.find(item => item.id === id);

        if (!note) return;

        document.getElementById("noteTitle").value = note.title;
        document.getElementById("noteContent").value = note.content;
        document.getElementById("noteCategory").value = note.category;
    }

    updateCounter();
    noteModal.show();
}

// SAVE NOTE
function saveNote() {
    const title = document.getElementById("noteTitle").value.trim();
    const content = document.getElementById("noteContent").value.trim();
    const category = document.getElementById("noteCategory").value;

    if (!title || !content) {
        alert("Please enter note title and content!");
        return;
    }

    if (editingId !== null) {
        notes = notes.map(note => {
            if (note.id === editingId) {
                return {
                    ...note,
                    title,
                    content,
                    category,
                    updatedAt: Date.now()
                };
            }
            return note;
        });
    } else {
        notes.unshift({
            id: Date.now(),
            title,
            content,
            category,
            pinned: false,
            favorite: false,
            createdAt: Date.now(),
            updatedAt: Date.now()
        });
    }

    saveToStorage();
    noteModal.hide();
    renderNotes();
}

// DELETE NOTE
function deleteNote(id) {
    if (!confirm("Are you sure you want to delete this note?")) {
        return;
    }

    notes = notes.filter(note => note.id !== id);

    saveToStorage();
    renderNotes();
}

// PIN NOTE
function togglePin(id) {
    notes = notes.map(note =>
        note.id === id
            ? { ...note, pinned: !note.pinned }
            : note
    );

    saveToStorage();
    renderNotes();
}

// FAVORITE NOTE
function toggleFavorite(id) {
    notes = notes.map(note =>
        note.id === id
            ? { ...note, favorite: !note.favorite }
            : note
    );

    saveToStorage();
    renderNotes();
}

// FILTER NOTES
function filterNotes(filter, element) {
    currentFilter = filter;

    document.querySelectorAll(".nav-link").forEach(button => {
        button.classList.remove("active");
    });

    element.classList.add("active");

    const titles = {
        all: "All Notes",
        pinned: "Pinned Notes",
        favorite: "Favorite Notes",
        Personal: "Personal Notes",
        Work: "Work Notes",
        Study: "Study Notes",
        Ideas: "Ideas"
    };

    document.getElementById("pageTitle").textContent =
        titles[filter] || "All Notes";

    renderNotes();
}

// SAFE HTML TEXT
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// RENDER NOTES
function renderNotes() {
    const container = document.getElementById("notesContainer");
    const search = document.getElementById("searchInput").value.toLowerCase();
    const sort = document.getElementById("sortSelect").value;

    let filteredNotes = notes.filter(note => {
        const searchMatch =
            note.title.toLowerCase().includes(search) ||
            note.content.toLowerCase().includes(search);

        let filterMatch = false;

        if (currentFilter === "all") {
            filterMatch = true;
        } else if (currentFilter === "pinned") {
            filterMatch = note.pinned;
        } else if (currentFilter === "favorite") {
            filterMatch = note.favorite;
        } else {
            filterMatch = note.category === currentFilter;
        }

        return searchMatch && filterMatch;
    });

    // SORT
    filteredNotes.sort((a, b) => {
        if (a.pinned !== b.pinned) {
            return Number(b.pinned) - Number(a.pinned);
        }

        if (sort === "newest") {
            return b.updatedAt - a.updatedAt;
        }

        if (sort === "oldest") {
            return a.createdAt - b.createdAt;
        }

        return a.title.localeCompare(b.title);
    });

    // STATISTICS
    document.getElementById("totalNotes").textContent = notes.length;
    document.getElementById("allCount").textContent = notes.length;

    document.getElementById("pinnedNotes").textContent =
        notes.filter(note => note.pinned).length;

    document.getElementById("favoriteNotes").textContent =
        notes.filter(note => note.favorite).length;

    // EMPTY STATE
    document.getElementById("emptyState").style.display =
        filteredNotes.length === 0 ? "block" : "none";

    // DISPLAY NOTES
    container.innerHTML = filteredNotes.map(note => `
        <article class="note-card">

            <div class="note-top">

                <span class="note-category">
                    ${escapeHTML(note.category)}
                </span>

                <div class="note-actions">

                    <button onclick="togglePin(${note.id})"
                        title="Pin Note">
                        <i class="bi bi-pin${note.pinned ? '-fill' : '-angle'}"></i>
                    </button>

                    <button onclick="toggleFavorite(${note.id})"
                        title="Favorite">
                        <i class="bi bi-heart${note.favorite ? '-fill' : ''}"
                            style="${note.favorite ? 'color:#f45b83' : ''}">
                        </i>
                    </button>

                </div>

            </div>

            <h4>${escapeHTML(note.title)}</h4>

            <p class="note-description">
                ${escapeHTML(note.content)}
            </p>

            <div class="note-footer">

                <span>
                    ${new Date(note.updatedAt).toLocaleDateString()}
                </span>

                <div class="note-actions">

                    <button onclick="openEditor(${note.id})"
                        title="Edit Note">
                        <i class="bi bi-pencil-square"></i>
                    </button>

                    <button onclick="deleteNote(${note.id})"
                        title="Delete Note">
                        <i class="bi bi-trash3"></i>
                    </button>

                </div>

            </div>

        </article>
    `).join("");
}

// SEARCH
document.getElementById("searchInput").addEventListener("input", renderNotes);

// SORT
document.getElementById("sortSelect").addEventListener("change", renderNotes);

// WORD AND CHARACTER COUNTER
function updateCounter() {
    const content = document.getElementById("noteContent").value;

    const words = content.trim()
        ? content.trim().split(/\s+/).length
        : 0;

    document.getElementById("wordCount").textContent =
        words + " words";

    document.getElementById("charCount").textContent =
        content.length + " characters";
}

document.getElementById("noteContent").addEventListener("input", updateCounter);

// DARK MODE
function toggleTheme() {
    document.body.classList.toggle("dark");

    const theme = document.body.classList.contains("dark")
        ? "dark"
        : "light";

    localStorage.setItem("noteflow_theme", theme);
}

// LOAD SAVED THEME
if (localStorage.getItem("noteflow_theme") === "dark") {
    document.body.classList.add("dark");
}

// INITIALIZE APP
renderNotes();
