# Meal planner · Є що їсти

[Українською](README.md) · [Portfolio](../README.md#meal-planner) · [Try the demo](https://perebendya.github.io/ai-automation-portfolio/meals.html?lang=en)

I built a Mac app to plan meals for two. If tomorrow’s soup calls for dried chickpeas, I want a reminder tonight. Once I cook, I want to know how many servings I can reheat and what ingredients are still in my pantry. The app tracks those separately.

## How the parts fit together

| Component | Responsibility |
| --- | --- |
| RecipeApp and KitchenView | Own the observable stores, refresh data and connect SwiftUI screens. |
| RecipeLibrary | Merges bundled recipes, project updates and local edits. A separate lock file and revision check protect catalogue writes. |
| ProjectMenuSource and DrinkPairings | Parse the menu and pairing tables and match dishes to recipe cards. |
| MealPlanner | Imports the menu, reconciles identifiers, tracks manual edits, servings and preparation, and persists the pending pantry queue. |
| Calendar and Today | Move meals between dates, show available servings and surface tasks for tomorrow. |
| Meal editor and PantryDeduction | Accept either usage or remaining stock, normalize units and match pantry rows. |
| CookingTimer and KyivDaylight | Persist timer deadlines in UserDefaults and calculate local daylight for Kyiv. |

### Data and import

A Python importer builds the initial JSON catalogue. A separate script stages updated recipes, menu and pantry files and replaces only changed files in Application Support. SwiftUI reads local files and bundled defaults. Updating the menu does not require rebuilding the app.

- `План.json` holds meals, deleted menu IDs and pending deductions. `Бібліотека.json` stores the local recipe library.
- `Project/ProjectMenu.md`, `Project/ProjectRecipes.json` and `Project/Pantry.md` carry the updated menu, catalogue and inventory.

When a meal moves manually, it stops following the original schedule. Importing the same menu again retains existing identities. A record of deleted IDs keeps removed meals from resurfacing. For the chickpea soup recipe, the readiness rule checks the recipe ID and soaking instruction and changes state eight hours after soaking starts.

### Recovery after a partial write

When a meal first becomes cooked with confirmed ingredients, the planner saves both the meal and a snapshot of those ingredients in the same plan file. PantryCooking writes a UUID marker alongside the updated amounts. A retry after an interruption recognizes that marker and skips the deduction. The queue clears after processing. Each file is replaced atomically, but the files can temporarily disagree.

In the personal setup, the working inventory and the app’s published copy are separate files. If units cannot be reconciled, the row is marked “Уточнити” for review. A missing match is skipped. An exact zero removes the row. Eating a leftover serving does not consume the raw ingredients again.

### Codex and the Silpo MCP integration

I use Codex to plan meals around two people’s preferences, time and kitchen equipment. In the personal workflow, Codex has access to local files and the external Silpo MCP server. The Swift app handles local state. The grocery integration runs in the agent session, outside the app and this repository.

1. Resolve the active cart with `silpo_get_my_shopping_cart` and read its contents and delivery context with `silpo_get_shopping_cart_by_id`.
2. Combine shared ingredients, reconcile units and account for stock at home and items already in the cart.
3. Search with `silpo_find_products_batch` and check product details with `silpo_get_product_details`. Compare available pack sizes, prices and promotions.
4. Use `silpo_add_cart_products` for new items and `silpo_update_cart_products` for existing quantities. Read the cart again to verify the result.
5. I review and place the order. Only received quantities count as home inventory.

### What runs in the browser

The [web demo](https://perebendya.github.io/ai-automation-portfolio/meals.html?lang=en#menu) pauses after planning so you can review the week before shopping. [JavaScript](../meals.js) simulates the steps with short timers. You can skip the pauses, and reduced motion skips them automatically.

“Try the demo” opens a full-window dialog. On a phone you can switch days, and long cart and pantry lists are paginated. Escape dismisses the dish picker first, then returns you to the case study.

`previewPhotos()` picks three distinct dishes from the selected week. Choosing fish without meat puts a tuna dish first. Captions and photos share recipe IDs with the calendar. Preview images are AI-generated. The Mac screenshots use a sample month and a shortened apple cake recipe.

1. `week()` maps four dietary choices, three goals and two cooking schedules to 24 different weekly menus. Each day has breakfast, lunch and dinner. Quick meals use canned chickpeas. With batch cooking, Tuesday dinner doubles as Wednesday lunch. The calorie deficit option shows lighter meal ideas without estimating individual energy needs.
2. Each entry in `meals` has two localized names and ingredient quantities for two people. Select any of the 21 meals to see three alternatives with photos. `alternatives()` takes the meal type, diet, goal and cooking time into account. By default a swap changes one meal. When dinner and the next day’s lunch share a batch, you can change both at once. `undoStack` keeps the previous plan for each swap. For the revised menu, `basket()` sums quantities by ingredient ID across the week and subtracts `pantry` stock once if enabled.
3. For each shortfall, it compares pack combinations from `shelf` and picks the cheapest sufficient set. Ties favour less surplus. The default plan needs 840 g of yogurt. A 900 g tub costs ₴109, while three 300 g tubs cost ₴132.
4. Optional favourites only go into the cart when discounted. Select pesto and chocolate to see just the pesto added. Savings use the regular prices of the actual packs selected.
5. The [cart mockup](../meals.html) shows packs, prices and the total. “Place order” starts an animated delivery from the store to the kitchen. `newKitchen()` multiplies pack size by pack count and records the full delivery. For example, buying 900 g of yogurt and using 840 g leaves 60 g in the pantry.
6. The calendar fills with the same week the visitor approved. Monday lunch cooks automatically as an example. Select another meal and press “Cook” to try it. `ingredients()` uses existing stock first and takes the rest from the delivery. Each cooked meal keeps its original breakdown even as other meals use up stock.
7. When dinner and the next day’s lunch share a batch, `cookBatch()` deducts four servings once and marks both calendar entries ready. Opening a cooked meal again shows its ingredients without deducting them twice. The Pantry tab shows starting stock, deliveries, usage and remaining quantities.

Changes stay on the open page. Replaying the delivery rebuilds stock from the initial pantry and the selected cart. The demo uses sample data, makes no calls to Codex, MCP or Silpo, and never writes to the Mac app. The native source is kept separately.

### Testing the recovery path

The recovery test makes the destination of the published copy unwritable. The first attempt updates the working inventory and fails to write the copy. After the destination is repaired, the retry must synchronize both files without deducting the same ingredients twice. Other tests cover repeated imports, the eight-hour soaking boundary, pack sizes and corrections to the remaining stock.
