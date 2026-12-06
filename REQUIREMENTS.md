# Meal Organizer — Requirements

> Fill in each section below. Delete or ignore any section that does not apply.
> Last updated: _(date)_

## 1. Overview

_What is Meal Organizer in one or two sentences?_
Record the recipes and theirs category (breakfast, lunch, dinners, others). Generate schedule for multiple weeks with different critera.

## 2. Goals & Success Criteria

| Goal | How we'll know it's achieved |
| ---- | ---------------------------- |
|  Recipe Management   |   Successfully create, save,update,delete recipes                           |
|  Users login using google authentication   |   Successfully login using Google authenticator                           |
|  User profile management   |   Update user profile data |
|  Ingredient management   |  CRUD, Control stocks |
|  Meal management   |  CRUD, ingredient and quantity management |
|  Week schedule generating   |  Generate and save schedule |


## 3. Target Users

- **Persona:** _e.g. busy home cook_
- **Main pain point:** _e.g. deciding what to cook each week_
- **Context of use:** _desktop / mobile / both_

## 4. Core Features

Mark priority: **M** (must have), **S** (should have), **C** (could have).
- [ ] **M** — Create / edit / delete ingredients
- [ ] **M** — Create / edit / delete recipes
- [ ] **M** — Tag each recipe with one or more meal types (breakfast, lunch, dinner)
- [ ] **M** — Special "Outside meal" recipe for meals eaten out
- [ ] **M** — Plan meals for the week (breakfast, lunch, dinner)
- [ ] **M** — Move meals by drag and drop and remove meals from the schedule
- [ ] **M** — Generate schedules for a chosen date range using criteria
- [ ] **M** — Generate a shopping list from next week's meal plan minus current stock
- [ ] **M** — Filter recipes by tags, diet, prep time
- [ ] **S** — Track pantry / what's already at home
- [ ] **S** — Print the weekly schedule and the shopping list
- [ ] **C** — User management



## 5. Data Model (draft)

**Ingredient**

- `id`
- `name`
- `category`
- `unit`
- `stock` / `lowAt` (low-stock threshold)
- `note`

**Recipe**

- `id`
- `name`
- `mealTypes[]` (breakfast | lunch | dinner)
- `isOutside` (true for the special outside-meal recipe)
- `ingredients[]` (name, quantity, unit, processing method, processing minutes, note)
- `steps[]`
- `prepTime` / `cookTime`
- `servings`
- `tags[]`

**Meal Plan Entry**

- `id`
- `date`
- `mealType` (breakfast | lunch | dinner | snack)
- `recipeId`

**Shopping List Item**

- `id`
- `name`
- `quantity` / `unit`
- `checked`
- `source` (auto from schedule | manual)

## 6. Screens / Pages

| Screen (route) | Purpose | Key actions |
| -------------- | ------- | ----------- |
| Dashboard (`/`) | Weekly overview and quick status | See recipe/ingredient/meal counts, this week's dinners, low stock, shopping progress |
| Meal schedule (`/schedule`) | Multi-week plan grid (breakfast, lunch, dinner) | Switch weeks, choose generation criteria, assign or swap meals |
| Recipes (`/recipes`) | Recipe library grouped by category | Search, filter by category, create / edit / delete recipes |
| Ingredients (`/ingredients`) | Pantry inventory and stock control | CRUD ingredients, adjust stock, spot low / out-of-stock items |
| Shopping list (`/shopping-list`) | Auto-generated list from the meal plan | Check items off, add / remove items, clear checked |
| Profile (`/profile`) | Account and household preferences | Update profile, set household size / diet / units, connect Google |
| Login (`/login`) | Google sign-in | Continue with Google, continue as guest |

## 7. Non-Functional Requirements

- **Platform:** web app (Vite + React)
- **Data persistence:** JSON file database (`server/data/db.json`) via an Express REST API (lowdb); swap for MySQL for production hosting
- **Responsive:** yes
- **Online support** : deployed to a Linux server (single Node service, systemd + GitHub Actions workflow)
- **CI/CD** : yes — `.github/workflows/deploy.yml` builds and deploys on push to main/master
- **Performance:** \_\_\_
- **Browser support:** \_\_\_

## 8. Out of Scope

- _List what this version will NOT do._

## 9. Milestones

- [ ] **v0.1** — project setup, layout shell, routing
- [ ] **v0.2** — recipe CRUD
- [ ] **v0.3** — User 
- [ ] **v1.0** — weekly meal planning + shopping list

## 10. Open Questions

1.
2.
