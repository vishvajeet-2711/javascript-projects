const API_URL = "https://www.themealdb.com/api/json/v1/1";

const recipeContainer = document.getElementById("recipeContainer");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const randomBtn = document.getElementById("randomBtn");
const loading = document.getElementById("loading");
const emptyMessage = document.getElementById("emptyMessage");
const resultCount = document.getElementById("resultCount");
const sectionTitle = document.getElementById("sectionTitle");

let recipes = [];
let favorites = JSON.parse(localStorage.getItem("recipeFavorites")) || [];
let showFavoritesOnly = false;

// Fetch recipes from API
async function fetchRecipes(url) {
    loading.classList.remove("d-none");
    recipeContainer.innerHTML = "";
    emptyMessage.classList.add("d-none");

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const data = await response.json();

        recipes = data.meals || [];

        displayRecipes(recipes);

    } catch (error) {
        recipeContainer.innerHTML = `
            <div class="col-12 text-center text-danger">
                <h4>Unable to load recipes</h4>
                <p>Please check your internet connection and try again.</p>
            </div>
        `;
        resultCount.textContent = "API error";
    } finally {
        loading.classList.add("d-none");
    }
}

// Display recipe cards
function displayRecipes(meals) {
    recipeContainer.innerHTML = "";

    if (!meals || meals.length === 0) {
        emptyMessage.classList.remove("d-none");
        resultCount.textContent = "0 recipes found";
        return;
    }

    emptyMessage.classList.add("d-none");
    resultCount.textContent = `${meals.length} recipes found`;

    meals.forEach(meal => {
        const isFavorite = favorites.some(item => item.idMeal === meal.idMeal);

        const card = document.createElement("div");
        card.className = "col-sm-6 col-lg-4 col-xl-3";

        card.innerHTML = `
            <div class="recipe-card">
                <img
                    src="${meal.strMealThumb}"
                    class="recipe-image"
                    alt="${meal.strMeal}"
                    loading="lazy"
                >

                <div class="recipe-content">
                    <div class="d-flex justify-content-between align-items-start gap-2 mb-3">
                        <h5 class="recipe-title">${escapeHTML(meal.strMeal)}</h5>

                        <button
                            class="favorite-btn ${isFavorite ? "saved" : ""}"
                            data-favorite="${meal.idMeal}"
                            aria-label="Toggle favorite"
                        >
                            <i class="bi ${isFavorite ? "bi-heart-fill" : "bi-heart"}"></i>
                        </button>
                    </div>

                    <p class="text-secondary small mb-3">
                        <i class="bi bi-globe"></i>
                        ${escapeHTML(meal.strArea || "International")}
                        &nbsp; | &nbsp;
                        ${escapeHTML(meal.strCategory || "Recipe")}
                    </p>

                    <button class="view-btn" data-view="${meal.idMeal}">
                        View Recipe <i class="bi bi-arrow-right"></i>
                    </button>
                </div>
            </div>
        `;

        recipeContainer.appendChild(card);
    });
}

// Escape text returned by the API before inserting it into HTML.
function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Search recipes
function searchRecipes() {
    const query = searchInput.value.trim();

    if (!query) {
        alert("Please enter a recipe name!");
        return;
    }

    showFavoritesOnly = false;
    sectionTitle.textContent = `Search Results: ${query}`;

    fetchRecipes(`${API_URL}/search.php?s=${encodeURIComponent(query)}`);
}

// Filter by category
function filterCategory(category) {
    showFavoritesOnly = false;
    sectionTitle.textContent = category === "All" ? "Explore Recipes" : `${category} Recipes`;

    if (category === "All") {
        fetchRecipes(`${API_URL}/search.php?s=`);
    } else {
        fetchRecipes(`${API_URL}/filter.php?c=${encodeURIComponent(category)}`);
    }
}

// Show recipe details
async function showRecipeDetails(id) {
    try {
        const response = await fetch(
            `${API_URL}/lookup.php?i=${encodeURIComponent(id)}`
        );

        if (!response.ok) throw new Error("Could not load recipe details");

        const data = await response.json();
        const meal = data.meals?.[0];

        if (!meal) throw new Error("Recipe not found");

        document.getElementById("modalTitle").textContent = meal.strMeal;

        let ingredientsHTML = "";

        for (let i = 1; i <= 20; i++) {
            const ingredient = meal[`strIngredient${i}`];
            const measure = meal[`strMeasure${i}`];

            if (ingredient && ingredient.trim()) {
                ingredientsHTML += `
                    <li>
                        ${escapeHTML(measure || "")}
                        ${escapeHTML(ingredient)}
                    </li>
                `;
            }
        }

        const instructions = (meal.strInstructions || "")
            .split(/\r\n|\n|\r/)
            .filter(line => line.trim());

        const instructionsHTML = instructions.length
            ? `<ol>${instructions.map(line => `<li class="mb-2">${escapeHTML(line)}</li>`).join("")}</ol>`
            : `<p>No instructions available.</p>`;

        document.getElementById("modalBody").innerHTML = `
            <img src="${meal.strMealThumb}"
                 class="modal-recipe-image mb-4"
                 alt="${escapeHTML(meal.strMeal)}">

            <div class="d-flex flex-wrap gap-2 mb-3">
                <span class="badge bg-warning text-dark">${escapeHTML(meal.strCategory || "Recipe")}</span>
                <span class="badge bg-secondary">${escapeHTML(meal.strArea || "International")}</span>
            </div>

            <h5 class="fw-bold mt-3">Ingredients</h5>
            <ul class="ingredient-list">${ingredientsHTML}</ul>

            <h5 class="fw-bold mt-4">Instructions</h5>
            ${instructionsHTML}

            ${meal.strYoutube ? `
                <a href="${meal.strYoutube}"
                   target="_blank"
                   rel="noopener noreferrer"
                   class="btn btn-danger mt-3">
                    <i class="bi bi-youtube"></i> Watch Video
                </a>
            ` : ""}
        `;

        const modal = new bootstrap.Modal(document.getElementById("recipeModal"));
        modal.show();

    } catch (error) {
        alert("Unable to load recipe details. Please try again.");
    }
}

// Add or remove favorite
function toggleFavorite(id) {
    const existing = favorites.find(item => item.idMeal === id);

    if (existing) {
        favorites = favorites.filter(item => item.idMeal !== id);
    } else {
        const meal = recipes.find(item => item.idMeal === id);

        if (meal) {
            favorites.push(meal);
        } else {
            // Category results may be refreshed; fetch the selected recipe.
            fetch(`${API_URL}/lookup.php?i=${encodeURIComponent(id)}`)
                .then(response => response.json())
                .then(data => {
                    const mealDetails = data.meals?.[0];

                    if (mealDetails && !favorites.some(item => item.idMeal === id)) {
                        favorites.push(mealDetails);
                        saveFavorites();

                        if (showFavoritesOnly) {
                            displayRecipes(favorites);
                        } else {
                            displayRecipes(recipes);
                        }
                    }
                })
                .catch(() => alert("Could not save this favorite."));
            return;
        }
    }

    saveFavorites();

    if (showFavoritesOnly) {
        displayRecipes(favorites);
    } else {
        displayRecipes(recipes);
    }
}

// Save favorites in LocalStorage
function saveFavorites() {
    localStorage.setItem("recipeFavorites", JSON.stringify(favorites));
}

// Show favorites
function showFavorites() {
    showFavoritesOnly = true;
    sectionTitle.textContent = "My Favorite Recipes";
    displayRecipes(favorites);
}

// Random recipe
async function randomRecipe() {
    try {
        loading.classList.remove("d-none");

        const response = await fetch(`${API_URL}/random.php`);
        if (!response.ok) throw new Error("Request failed");

        const data = await response.json();
        const meal = data.meals?.[0];

        if (meal) {
            await showRecipeDetails(meal.idMeal);
        }
    } catch (error) {
        alert("Unable to get a random recipe.");
    } finally {
        loading.classList.add("d-none");
    }
}

// Event listeners
searchBtn.addEventListener("click", searchRecipes);

searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") searchRecipes();
});

randomBtn.addEventListener("click", randomRecipe);

document.getElementById("showFavoritesBtn")
    .addEventListener("click", showFavorites);

document.getElementById("categoryButtons")
    .addEventListener("click", event => {
        const button = event.target.closest("[data-category]");
        if (!button) return;

        document.querySelectorAll(".category-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");
        filterCategory(button.dataset.category);
    });

recipeContainer.addEventListener("click", event => {
    const favoriteButton = event.target.closest("[data-favorite]");
    const viewButton = event.target.closest("[data-view]");

    if (favoriteButton) {
        toggleFavorite(favoriteButton.dataset.favorite);
    }

    if (viewButton) {
        showRecipeDetails(viewButton.dataset.view);
    }
});

// Initial recipes
fetchRecipes(`${API_URL}/search.php?s=`);