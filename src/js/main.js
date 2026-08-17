var apiUrl = "https://nutriplan-api.vercel.app/api";
var usdaApiKey = "qaiyAKbsWcyv3jGTeFrlzmDDrm0AWXNyXVeRMh9w";
var foodLogKey = "nutriplan-food-log";
var productsOnScreen = [];
var activeGrade = "";

var links = document.querySelectorAll(".nav-link");

for (var i = 0; i < links.length; i++) {
  links[i].onclick = function (event) {
    event.preventDefault();

    if (this == links[0]) {
      showMealsPage();
    } else if (this == links[1]) {
      showProductsPage();
    } else {
      showFoodLogPage();
    }
  };
}

function hideAllPages() {
  document.getElementById("search-filters-section").style.display = "none";
  document.getElementById("meal-categories-section").style.display = "none";
  document.getElementById("all-recipes-section").style.display = "none";
  document.getElementById("meal-details").style.display = "none";
  document.getElementById("products-section").style.display = "none";
  document.getElementById("foodlog-section").style.display = "none";
}

function changeHeader(title, description) {
  document.querySelector("#header h1").textContent = title;
  document.querySelector("#header p").textContent = description;
}

function changeActiveLink(number) {
  for (var i = 0; i < links.length; i++) {
    links[i].style = "";
  }

  if (number != -1) {
    links[number].style = "background-color:#ecfdf5; color:#047857;";
  }
}

function showMealsPage() {
  hideAllPages();
  document.getElementById("search-filters-section").style.display = "block";
  document.getElementById("meal-categories-section").style.display = "block";
  document.getElementById("all-recipes-section").style.display = "block";
  changeHeader("Meals & Recipes", "Discover delicious and nutritious recipes tailored for you");
  changeActiveLink(0);
  closeSidebar();
}

function showProductsPage() {
  hideAllPages();
  document.getElementById("products-section").style.display = "block";
  changeHeader("Product Scanner", "Search packaged foods by name or barcode");
  changeActiveLink(1);
  closeSidebar();
  loadProductCategories();
}

function showFoodLogPage() {
  hideAllPages();
  document.getElementById("foodlog-section").style.display = "block";
  changeHeader("Food Log", "Track your daily nutrition and food intake");
  changeActiveLink(2);
  closeSidebar();
  drawFoodLog();
}

function closeSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebar-overlay").classList.remove("active");
}

document.getElementById("header-menu-btn").onclick = function () {
  document.getElementById("sidebar").classList.add("open");
  document.getElementById("sidebar-overlay").classList.add("active");
};

document.getElementById("sidebar-close-btn").onclick = closeSidebar;
document.getElementById("sidebar-overlay").onclick = closeSidebar;

function makeMealCard(meal) {
  var text = meal.instructions[0] || "No instructions available.";

  return "<div class='recipe-card bg-white rounded-xl overflow-hidden shadow-sm cursor-pointer' data-id='" + meal.id + "'>" +
    "<img class='w-full h-48 object-cover' src='" + meal.thumbnail + "' alt='" + meal.name + "'>" +
    "<div class='p-4'><h3 class='text-base font-bold text-gray-900 mb-1'>" + meal.name + "</h3><p class='text-xs text-gray-600 mb-2 line-clamp-2'>" + text + "</p><p class='text-xs text-gray-500'>" + meal.category + " · " + (meal.area || "Unknown") + "</p></div></div>";
}

function showMeals(result, title) {
  var grid = document.getElementById("recipes-grid");
  grid.innerHTML = "";
  document.querySelector("#all-recipes-section h2").textContent = title;
  document.getElementById("recipes-count").textContent = "Showing " + result.results.length + " recipes";

  if (result.results.length == 0) {
    grid.innerHTML = "<p>No recipes found</p>";
    return;
  }

  for (var i = 0; i < result.results.length; i++) {
    grid.innerHTML += makeMealCard(result.results[i]);
  }

  var cards = document.querySelectorAll("#recipes-grid .recipe-card");
  for (var j = 0; j < cards.length; j++) {
    cards[j].onclick = function () {
      openMealDetails(this.getAttribute("data-id"));
    };
  }
}

function loadMeals(url, title) {
  document.getElementById("recipes-grid").innerHTML = "<p>Loading recipes...</p>";

  fetch(url)
    .then(function (response) {
      if (!response.ok) {
        throw new Error(`Could not load meals: ${response.status}`);
      }
      return response.json();
    })
    .then(function (result) {
      showMeals(result, title);
    })
    .catch(function (error) {
      console.error("Request failed:", error);
      document.getElementById("recipes-grid").innerHTML = "<p>Could not load recipes.</p>";
    });
}

function loadStartMeals() {
  loadMeals(apiUrl + "/meals/search?q=chicken&page=1&limit=25", "All Recipes");
}

async function loadMealCategories() {
  try {
    var response = await fetch(apiUrl + "/meals/categories");

    if (!response.ok) {
      throw new Error(`Could not load meal categories: ${response.status}`);
    }

    var result = await response.json();
    var grid = document.getElementById("categories-grid");
    grid.innerHTML = "";

    for (var i = 0; i < result.results.length; i++) {
      grid.innerHTML += "<button class='category-card bg-white rounded-xl p-3 border border-gray-200 text-left' data-category='" + result.results[i].name + "'>" + result.results[i].name + "</button>";
    }

    var buttons = document.querySelectorAll("#categories-grid button");

    for (var j = 0; j < buttons.length; j++) {
      buttons[j].onclick = function () {
        var category = this.getAttribute("data-category");
        loadMeals(apiUrl + "/meals/filter?category=" + category + "&page=1&limit=25", category + " Recipes");
      };
    }
  } catch (error) {
    console.error("Request failed:", error);
  }
}

async function loadAreas() {
  try {
    var response = await fetch(apiUrl + "/meals/areas");

    if (!response.ok) {
      throw new Error(`Could not load meal areas: ${response.status}`);
    }

    var result = await response.json();
    var buttonsBox = document.querySelector("#search-filters-section .flex.items-center");
    buttonsBox.innerHTML = "<button class='area-filter-btn px-4 py-2 bg-emerald-600 text-white rounded-full text-sm' data-area=''>All Cuisines</button>";

    for (var i = 0; i < result.results.length; i++) {
      buttonsBox.innerHTML += "<button class='area-filter-btn px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm' data-area='" + result.results[i].name + "'>" + result.results[i].name + "</button>";
    }

    var buttons = document.querySelectorAll("#search-filters-section [data-area]");

    for (var j = 0; j < buttons.length; j++) {
      buttons[j].onclick = function () {
        var area = this.getAttribute("data-area");

        if (area == "") {
          loadStartMeals();
        } else {
          loadMeals(apiUrl + "/meals/filter?area=" + area + "&page=1&limit=25", area + " Recipes");
        }
      };
    }
  } catch (error) {
    console.error("Request failed:", error);
  }
}

document.getElementById("search-input").onkeydown = function (event) {
  if (event.key == "Enter") {
    var search = this.value;

    if (search == "") {
      loadStartMeals();
    } else {
      loadMeals(apiUrl + "/meals/search?q=" + search + "&page=1&limit=25", "Search Results");
    }
  }
};

document.getElementById("grid-view-btn").onclick = function () {
  document.getElementById("recipes-grid").className = "grid grid-cols-4 gap-5";
};

document.getElementById("list-view-btn").onclick = function () {
  document.getElementById("recipes-grid").className = "grid grid-cols-1 gap-5";
};

async function openMealDetails(id) {
  hideAllPages();
  document.getElementById("meal-details").style.display = "block";
  changeHeader("Meal Details", "Review ingredients, preparation and nutrition");
  changeActiveLink(-1);
  document.getElementById("meal-details").innerHTML = "<p>Loading meal details...</p>";

  try {
    var response = await fetch(apiUrl + "/meals/" + id);

    if (!response.ok) {
      throw new Error(`Could not load meal details: ${response.status}`);
    }

    var result = await response.json();
    var meal = result.result;

    var ingredientStrings = [];
    for (var a = 0; a < meal.ingredients.length; a++) {
      ingredientStrings.push(meal.ingredients[a].measure + " " + meal.ingredients[a].ingredient);
    }

    var nutritionResponse = await fetch(apiUrl + "/nutrition/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": usdaApiKey
      },
      body: JSON.stringify({
        recipeName: meal.name,
        ingredients: ingredientStrings
      })
    });

    if (!nutritionResponse.ok) {
      throw new Error(`Could not analyze nutrition: ${nutritionResponse.status}`);
    }

    var nutritionResult = await nutritionResponse.json();
    var nutrition = nutritionResult.data.perServing;

    if (nutrition == null) {
      throw new Error("Nutrition data was not returned");
    }

    var ingredientsHtml = "";
    for (var i = 0; i < meal.ingredients.length; i++) {
      ingredientsHtml += "<p>" + meal.ingredients[i].measure + " " + meal.ingredients[i].ingredient + "</p>";
    }

    var instructionsHtml = "";
    for (var j = 0; j < meal.instructions.length; j++) {
      instructionsHtml += "<p>" + (j + 1) + ". " + meal.instructions[j] + "</p>";
    }

    var videoHtml = "<p>No preparation video is available for this recipe.</p>";

    if (meal.youtube != "") {
      var video = meal.youtube.replace("watch?v=", "embed/");
      videoHtml = "<iframe src='" + video + "' class='w-full aspect-video' frameborder='0' allowfullscreen></iframe>";
    }

    document.getElementById("meal-details").innerHTML = "<div class='max-w-7xl mx-auto'>" +
      "<button id='back-to-meals-btn' class='mb-6'>Back to Recipes</button>" +
      "<img src='" + meal.thumbnail + "' class='w-full h-80 object-cover rounded-2xl mb-4' alt='" + meal.name + "'>" +
      "<h1 class='text-3xl font-bold mb-2'>" + meal.name + "</h1>" +
      "<p class='text-gray-600 mb-6'>" + meal.category + " · " + (meal.area || "Unknown") + "</p>" +
      "<button id='log-meal-btn' class='px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold mb-8'>Log This Meal</button>" +
      "<div class='grid grid-cols-1 lg:grid-cols-3 gap-8'>" +
      "<div class='lg:col-span-2 space-y-8'>" +
      "<div class='bg-white rounded-2xl shadow-lg p-6'><h2 class='text-xl font-bold mb-4'>Ingredients</h2>" + ingredientsHtml + "</div>" +
      "<div class='bg-white rounded-2xl shadow-lg p-6'><h2 class='text-xl font-bold mb-4'>Instructions</h2>" + instructionsHtml + "</div>" +
      "<div class='bg-white rounded-2xl shadow-lg p-6'><h2 class='text-xl font-bold mb-4'>Video Tutorial</h2>" + videoHtml + "</div>" +
      "</div>" +
      "<div class='bg-white rounded-2xl shadow-lg p-6 h-fit'><h2 class='text-xl font-bold mb-4'>Nutrition Facts (per serving)</h2>" +
      "<p class='text-4xl font-bold text-emerald-600 mb-3'>" + nutrition.calories.toFixed(0) + " cal</p>" +
      "<p><b>Protein:</b> " + nutrition.protein.toFixed(1) + "g</p>" +
      "<p><b>Carbs:</b> " + nutrition.carbs.toFixed(1) + "g</p>" +
      "<p><b>Fat:</b> " + nutrition.fat.toFixed(1) + "g</p>" +
      "</div></div></div>";

    document.getElementById("back-to-meals-btn").onclick = showMealsPage;

    document.getElementById("log-meal-btn").onclick = function () {
      saveFoodItem({
        name: meal.name,
        image: meal.thumbnail,
        calories: nutrition.calories,
        protein: nutrition.protein,
        carbs: nutrition.carbs,
        fat: nutrition.fat
      }, "Meal");
    };
  } catch (error) {
    console.error("Request failed:", error);
    document.getElementById("meal-details").innerHTML = "<p>Could not load meal details.</p>";
  }
}

function makeProductCard(product) {
  var grade = product.nutritionGrade || "unknown";
  var image = product.image || "https://placehold.co/500x400?text=Product";
  var n = product.nutrients;

  return "<div class='product-card bg-white rounded-xl overflow-hidden shadow-sm'>" +
    "<img class='w-full h-40 object-contain bg-gray-100' src='" + image + "' alt='" + product.name + "'>" +
    "<div class='p-4'>" +
    "<p class='text-xs text-emerald-600 font-semibold'>" + (product.brand || "") + "</p>" +
    "<h3 class='font-bold text-gray-900 mb-1'>" + product.name + "</h3>" +
    "<p class='text-xs text-gray-500 mb-2'>Nutri-Score " + grade.toUpperCase() + "</p>" +
    "<p class='text-xs text-gray-600 mb-3'>" + Number(n.calories).toFixed(0) + " kcal · P " + Number(n.protein).toFixed(1) + "g · C " + Number(n.carbs).toFixed(1) + "g · F " + Number(n.fat).toFixed(1) + "g</p>" +
    "<button class='log-product-btn w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold' data-code='" + product.barcode + "'>Log Product</button>" +
    "</div></div>";
}

function showProducts(result) {
  productsOnScreen = result;
  var grid = document.getElementById("products-grid");
  grid.innerHTML = "";
  document.getElementById("products-count").textContent = "Showing " + result.length + " products";

  if (result.length == 0) {
    grid.innerHTML = "<p>No products found</p>";
    return;
  }

  for (var i = 0; i < result.length; i++) {
    if (activeGrade == "" || result[i].nutritionGrade == activeGrade) {
      grid.innerHTML += makeProductCard(result[i]);
    }
  }

  var buttons = document.querySelectorAll(".log-product-btn");

  for (var j = 0; j < buttons.length; j++) {
    buttons[j].onclick = function () {
      var barcode = this.getAttribute("data-code");

      for (var k = 0; k < productsOnScreen.length; k++) {
        if (productsOnScreen[k].barcode == barcode) {
          saveFoodItem({
            name: productsOnScreen[k].name,
            image: productsOnScreen[k].image,
            calories: productsOnScreen[k].nutrients.calories,
            protein: productsOnScreen[k].nutrients.protein,
            carbs: productsOnScreen[k].nutrients.carbs,
            fat: productsOnScreen[k].nutrients.fat
          }, "Product");
        }
      }
    };
  }
}

async function getProducts(url) {
  document.getElementById("products-grid").innerHTML = "<p>Loading products...</p>";

  try {
    var response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Could not load products: ${response.status}`);
    }

    var result = await response.json();
    showProducts(result.results);
  } catch (error) {
    console.error("Request failed:", error);
    document.getElementById("products-grid").innerHTML = "<p>Could not load products.</p>";
  }
}

document.getElementById("search-product-btn").onclick = function () {
  var search = document.getElementById("product-search-input").value;

  if (search != "") {
    getProducts(apiUrl + "/products/search?q=" + search + "&page=1&limit=24");
  }
};

document.getElementById("product-search-input").onkeydown = function (event) {
  if (event.key == "Enter") {
    document.getElementById("search-product-btn").click();
  }
};

document.getElementById("lookup-barcode-btn").onclick = async function () {
  var barcode = document.getElementById("barcode-input").value;

  if (barcode == "") {
    return;
  }

  try {
    var response = await fetch(apiUrl + "/products/barcode/" + barcode);

    if (!response.ok) {
      throw new Error(`Could not find product: ${response.status}`);
    }

    var result = await response.json();
    showProducts([result.result]);
  } catch (error) {
    console.error("Request failed:", error);
    document.getElementById("products-grid").innerHTML = "<p>Could not find product.</p>";
  }
};

document.getElementById("barcode-input").onkeydown = function (event) {
  if (event.key == "Enter") {
    document.getElementById("lookup-barcode-btn").click();
  }
};

async function loadProductCategories() {
  if (document.getElementById("product-categories").getAttribute("data-loaded") == "yes") {
    return;
  }

  try {
    var response = await fetch(apiUrl + "/products/categories");

    if (!response.ok) {
      throw new Error(`Could not load product categories: ${response.status}`);
    }

    var result = await response.json();
    var box = document.getElementById("product-categories");
    box.innerHTML = "";

    for (var i = 0; i < result.results.length; i++) {
      box.innerHTML += "<button class='product-category-btn px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg text-sm' data-category='" + result.results[i].id + "'>" + result.results[i].name + "</button>";
    }

    box.setAttribute("data-loaded", "yes");

    var buttons = document.querySelectorAll(".product-category-btn");

    for (var j = 0; j < buttons.length; j++) {
      buttons[j].onclick = function () {
        var category = this.getAttribute("data-category");
        getProducts(apiUrl + "/products/category/" + category);
      };
    }
  } catch (error) {
    console.error("Request failed:", error);
  }
}

var gradeButtons = document.querySelectorAll(".nutri-score-filter");

for (var i = 0; i < gradeButtons.length; i++) {
  gradeButtons[i].onclick = function () {
    activeGrade = this.getAttribute("data-grade");
    showProducts(productsOnScreen);
  };
}

function getToday() {
  var date = new Date();
  var month = date.getMonth() + 1;
  var day = date.getDate();

  if (month < 10) month = "0" + month;
  if (day < 10) day = "0" + day;

  return date.getFullYear() + "-" + month + "-" + day;
}

function getSavedFood() {
  var saved = localStorage.getItem(foodLogKey);

  if (saved == null) {
    return [];
  }

  return JSON.parse(saved);
}

function saveFoodItem(food, type) {
  var saved = getSavedFood();

  saved.push({
    name: food.name,
    image: food.image || "https://placehold.co/500x400?text=Food",
    type: type,
    calories: Number(food.calories) || 0,
    protein: Number(food.protein) || 0,
    carbs: Number(food.carbs) || 0,
    fat: Number(food.fat) || 0,
    date: getToday()
  });

  localStorage.setItem(foodLogKey, JSON.stringify(saved));
  alert(food.name + " was added to your food log.");
}

function drawFoodLog() {
  var saved = getSavedFood();
  var todayItems = [];
  var calories = 0;
  var protein = 0;
  var carbs = 0;
  var fat = 0;

  for (var i = 0; i < saved.length; i++) {
    if (saved[i].date == getToday()) {
      todayItems.push(saved[i]);
      calories += Number(saved[i].calories) || 0;
      protein += Number(saved[i].protein) || 0;
      carbs += Number(saved[i].carbs) || 0;
      fat += Number(saved[i].fat) || 0;
    }
  }

  document.getElementById("foodlog-date").textContent = new Date().toDateString();

  var numbers = [calories, protein, carbs, fat];
  var goals = [2000, 50, 250, 65];
  var units = ["kcal", "g", "g", "g"];
  var summaryCards = document.querySelectorAll("#foodlog-today-section > .grid > div");

  for (var j = 0; j < summaryCards.length; j++) {
    var spans = summaryCards[j].getElementsByTagName("span");

    if (spans.length > 1) {
      spans[1].textContent = numbers[j] + " / " + goals[j] + " " + units[j];
    }

    var divs = summaryCards[j].getElementsByTagName("div");

    if (divs.length > 0) {
      divs[divs.length - 1].style.width = Math.min(100, numbers[j] * 100 / goals[j]) + "%";
    }
  }

  document.querySelector("#foodlog-today-section h4").textContent = "Logged Items (" + todayItems.length + ")";
  document.getElementById("clear-foodlog").style.display = todayItems.length == 0 ? "none" : "block";

  var itemsBox = document.getElementById("logged-items-list");
  itemsBox.innerHTML = "";

  if (todayItems.length == 0) {
    itemsBox.innerHTML = "<p>No food logged today</p>";
  } else {
    for (var k = 0; k < todayItems.length; k++) {
      itemsBox.innerHTML += "<div class='flex items-center gap-3 p-3 bg-gray-50 rounded-xl'><img src='" + todayItems[k].image + "' class='w-12 h-12 rounded-lg object-cover'><div class='flex-1'><p class='font-semibold'>" + todayItems[k].name + "</p><p class='text-xs text-gray-500'>" + todayItems[k].type + " · " + todayItems[k].calories + " kcal · P " + todayItems[k].protein + "g · C " + todayItems[k].carbs + "g · F " + todayItems[k].fat + "g</p></div><button class='remove-food-btn text-red-500 p-2' data-number='" + k + "'>Remove</button></div>";
    }
  }

  var removeButtons = document.querySelectorAll(".remove-food-btn");

  for (var m = 0; m < removeButtons.length; m++) {
    removeButtons[m].onclick = function () {
      removeFoodItem(this.getAttribute("data-number"));
    };
  }

  drawWeek(saved);
}

function removeFoodItem(number) {
  var saved = getSavedFood();
  var todayNumber = 0;

  for (var i = 0; i < saved.length; i++) {
    if (saved[i].date == getToday()) {
      if (todayNumber == number) {
        saved.splice(i, 1);
        break;
      }
      todayNumber++;
    }
  }

  localStorage.setItem(foodLogKey, JSON.stringify(saved));
  drawFoodLog();
}

function drawWeek(saved) {
  var box = document.getElementById("weekly-chart");
  var today = new Date();
  var days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  box.className = "grid grid-cols-7 gap-2 bg-gray-50 rounded-xl p-4";
  box.innerHTML = "";

  for (var i = 6; i >= 0; i--) {
    var date = new Date(today);
    date.setDate(today.getDate() - i);

    var month = date.getMonth() + 1;
    var day = date.getDate();

    if (month < 10) month = "0" + month;
    if (day < 10) day = "0" + day;

    var thisDate = date.getFullYear() + "-" + month + "-" + day;
    var total = 0;

    for (var j = 0; j < saved.length; j++) {
      if (saved[j].date == thisDate) {
        total += Number(saved[j].calories) || 0;
      }
    }

    box.innerHTML += "<div class='text-center rounded-xl p-3'><p class='text-xs text-gray-500'>" + days[date.getDay()] + "</p><p class='font-semibold'>" + date.getDate() + "</p><p class='text-sm font-bold text-indigo-600 mt-2'>" + total.toFixed(0) + "</p></div>";
  }
}

document.getElementById("clear-foodlog").onclick = function () {
  var saved = getSavedFood();
  var newSaved = [];

  for (var i = 0; i < saved.length; i++) {
    if (saved[i].date != getToday()) {
      newSaved.push(saved[i]);
    }
  }

  localStorage.setItem(foodLogKey, JSON.stringify(newSaved));
  drawFoodLog();
};

var quickButtons = document.querySelectorAll(".quick-log-btn");

if (quickButtons.length > 0) {
  quickButtons[0].onclick = showMealsPage;
  quickButtons[1].onclick = showProductsPage;
}

async function startApp() {
  showMealsPage();
  await loadMealCategories();
  await loadAreas();
  loadStartMeals();
  document.getElementById("app-loading-overlay").style.display = "none";
}

startApp();