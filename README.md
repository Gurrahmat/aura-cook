# AuraCook – Ambient Kitchen Companion

Cook and Enjoy with us! AuraCook is an ambient kitchen assistant featuring step-by-step interactive recipe guidance, simultaneous countdown timers, and an intelligent digital pantry inventory system.

---

## 🍳 Redux Toolkit Global State Management (Viva Reference)

### 1. What is Redux Toolkit (RTK)?
**Redux Toolkit (RTK)** is the official, opinionated, and modern toolset for efficient Redux development. It simplifies standard Redux by:
- Eliminating boilerplate code (no manual action types, action creators, or switch-case reducers).
- Providing `configureStore()` to set up the store with sensible defaults (including redux-thunk and Redux DevTools Extension).
- Providing `createSlice()` to generate action creators and action types automatically.
- Integrating **Immer** under the hood, allowing safe mutable-style code (e.g. `state.items.push()`) while producing immutable state updates.

---

### 2. Why Redux was added to AuraCook
In AuraCook, the **Digital Pantry** is the core domain data that must be shared across disparate parts of the application:
1. **Pantry Page**: User adds, edits, deletes, and restores pantry ingredients.
2. **Navbar**: Displays a live badge with the total pantry ingredients count.
3. **Recipes Library**: Computes the "% Pantry Match" and powers the "Can Make Now" filter (>= 70% match) based on in-stock ingredients.
4. **Recipe Detail Modal**: Compares recipe ingredients against pantry stock, displaying green "In Stock" or red "Missing" tags.
5. **Cooking Mode**: Displays an interactive ingredient checklist for each cooking step, marking ingredients as available or unavailable.

Without Redux, passing pantry data and callbacks through deep component trees leads to prop drilling and hard-to-maintain context updates. Redux Toolkit provides a **single source of truth** with predictable unidirectional data flow.

---

### 3. What the Redux Store Contains
Located at [`src/store/store.js`](src/store/store.js):
- **Store configuration**:
  ```javascript
  export const store = configureStore({
    reducer: {
      pantry: pantryReducer,
    },
  });
  ```
- **State shape**:
  ```javascript
  {
    pantry: {
      items: [
        { id: "p1", name: "Garlic", quantity: 6, unit: "cloves", category: "Produce", expiryDate: "2026-09-01", status: "In Stock" },
        ...
      ]
    }
  }
  ```
- **Automatic persistence**: The store subscribes to changes and persists the current pantry items to browser `localStorage` (`auracook_pantry_react`) on every update.

---

### 4. What `pantrySlice` Does
Located at [`src/store/pantrySlice.js`](src/store/pantrySlice.js):
- Initializes state from `localStorage` (or falls back to `DEFAULT_PANTRY`).
- Defines reducers for all pantry inventory mutations.
- Automatically creates and exports action creators.
- Exports reusable selectors for reading state:
  - `selectPantryItems`: Returns the entire list of ingredients.
  - `selectPantryCount`: Returns total number of pantry items (used in Navbar).
  - `selectInStockCount`: Returns count of items with status other than "Out of Stock".

---

### 5. What Each Reducer / Action Does

| Action Creator | Payload | Description |
| :--- | :--- | :--- |
| `addPantryItem(item)` | Object `{ name, quantity, unit, category, expiryDate, status }` | Sanitizes quantity, determines stock status, generates unique ID (`p_...`), and appends the item to `state.items`. |
| `updatePantryItem({ id, updatedFields })` | Object with `id` and `updatedFields` | Finds the item by ID and merges updated fields (quantity, status, expiry, etc.). |
| `deletePantryItem(id)` | String (Item ID) | Filters out the item with the matching ID from `state.items`. |
| `resetPantryToStaples()` | None | Resets `state.items` back to the default kitchen staple ingredients list (`DEFAULT_PANTRY`). |
| `clearPantry()` | None | Empties all items from `state.items`. |

---

### 6. Where `useDispatch()` is Used
`useDispatch()` delivers actions to the Redux store:
- **`src/pages/PantryPage.jsx`**:
  - `dispatch(addPantryItem(newItem))` on form submission for new ingredients.
  - `dispatch(updatePantryItem({ id, updatedFields }))` on saving edited ingredient details.
  - `dispatch(deletePantryItem(item.id))` when clicking the trash/delete icon.
  - `dispatch(resetPantryToStaples())` when clicking "Populate Common Staples".
- **`src/context/KitchenContext.jsx`**:
  - Acts as a backward-compatible adapter dispatching Redux actions for any context consumers.

---

### 7. Where `useSelector()` is Used
`useSelector()` extracts pieces of state from the Redux store and subscribes the component to updates:
- **`src/pages/PantryPage.jsx`**:
  - `const pantry = useSelector(selectPantryItems)` to render the inventory table and compute recipe recommendations.
- **`src/components/Navbar.jsx`**:
  - `const pantryCount = useSelector(selectPantryCount)` to render the live count badge on the "Pantry" tab.
- **`src/pages/CookingPage.jsx`**:
  - `const pantry = useSelector(selectPantryItems)` to check whether step ingredients are in stock or missing.
- **`src/components/RecipeDetailModal.jsx`**:
  - `const pantry = useSelector(selectPantryItems)` to tag required ingredients as "In Stock" or "Missing".
- **`src/pages/RecipesPage.jsx` & `src/components/RecipeCard.jsx`**:
  - `const pantry = useSelector(selectPantryItems)` to dynamically recalculate recipe match percentage badges and support the "Can Make Now" filter.

---

### 8. Why Certain State Remains Local (`useState`)
Not all state belongs in Redux. In AuraCook, we follow the best practice **"Keep local state local"**:
- **Form Inputs (`formName`, `formQty`, `formUnit`, `formCat`, `formExpiry`, `formStatus`)**: Transient user keystrokes in `PantryPage.jsx`. Other components do not need to know what the user is typing before they click Submit.
- **Modal Visibility (`showModal`, `editItem`, `showCompletionModal`, `selectedRecipeModal`)**: Ephemeral UI toggles strictly local to individual screens.
- **Search & Filter Inputs (`search`, `category`, `difficulty`, `onlyPantryMatch`)**: Local view filter criteria on `RecipesPage.jsx` and `PantryPage.jsx`.
- **Active Step Navigation (`currentStepIdx`)**: Belongs only to the active `CookingPage.jsx` session.

---

### 9. Viva Demonstration Flow: Step-by-Step

When demonstrating Redux Toolkit during your viva, walk through this live data flow:

```
[ User Interaction ]
      │  Click "Add Ingredient" or "Delete" in PantryPage
      ▼
[ Component: PantryPage.jsx ]
      │  Calls dispatch(addPantryItem({ name, quantity, ... }))
      ▼
[ Redux Action ]
      │  { type: "pantry/addPantryItem", payload: { ... } }
      ▼
[ Reducer: pantrySlice.js ]
      │  addPantryItem reducer receives state & action.payload;
      │  pushes new item into state.items using Immer.
      ▼
[ Redux Store: store.js ]
      │  Central store updates state.pantry.items;
      │  store.subscribe() automatically saves updated array to localStorage.
      ▼
[ Selector: useSelector() ]
      │  Components subscribed to state.pantry.items / selectPantryCount
      │  (Navbar, PantryPage, CookingPage, RecipeDetailModal, RecipeCard)
      │  detect state change.
      ▼
[ UI Update ]
      │  - Navbar pantry badge incremented immediately.
      │  - Pantry table renders new row.
      │  - Recipe match percentages and "Can Make Now" badges update in real time.
```

---

## 🛠️ Getting Started

### Installation
```bash
npm install
```

### Run Locally
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```
