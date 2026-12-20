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

The [web demo](../meals.html) uses [CSS](../meals.css) and [JavaScript](../meals.js). It groups ingredients by ID, sums the quantities across selected recipes and subtracts sample stock once. Fully stocked ingredients move to a note. For partial coverage, the row shows the amount required, the amount on hand and the shortfall.

Soup and cabbage stew call for 250 g of bread together. With 150 g at home, the list shows 100 g. Deselecting the soup removes bread from the shopping list because the stew alone needs only 100 g. No live prices, credentials, Codex requests or cart changes are involved. The native Mac source is kept separately.

### Testing the recovery path

The recovery test makes the destination of the published copy unwritable. The first attempt updates the working inventory and fails to write the copy. After the destination is repaired, the retry must synchronize both files without deducting the same ingredients twice. Other tests cover repeated imports, the eight-hour soaking boundary, pack sizes and corrections to the remaining stock.
