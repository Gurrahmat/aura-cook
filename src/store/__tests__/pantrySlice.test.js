import pantryReducer, {
  addPantryItem,
  updatePantryItem,
  deletePantryItem,
  resetPantryToStaples,
  clearPantry
} from '../pantrySlice';

describe('pantrySlice reducer', () => {
  test('adds a pantry item and marks zero quantity as Out of Stock', () => {
    const startState = { items: [] };
    const next = pantryReducer(
      startState,
      addPantryItem({ name: 'Basil', quantity: 0, unit: 'bunch', category: 'Produce' })
    );
    expect(next.items).toHaveLength(1);
    expect(next.items[0].name).toBe('Basil');
    expect(next.items[0].status).toBe('Out of Stock');
  });

  test('updates an existing pantry item quantity and status', () => {
    const startState = {
      items: [{ id: 'p1', name: 'Garlic', quantity: 6, unit: 'cloves', status: 'In Stock' }]
    };
    const next = pantryReducer(
      startState,
      updatePantryItem({ id: 'p1', updatedFields: { quantity: 2, status: 'Low Stock' } })
    );
    expect(next.items[0].quantity).toBe(2);
    expect(next.items[0].status).toBe('Low Stock');
  });

  test('deletes, clears, and resets pantry items', () => {
    const startState = {
      items: [{ id: 'p1', name: 'Garlic', quantity: 6, unit: 'cloves', status: 'In Stock' }]
    };
    const deleted = pantryReducer(startState, deletePantryItem('p1'));
    expect(deleted.items).toHaveLength(0);

    const cleared = pantryReducer(startState, clearPantry());
    expect(cleared.items).toHaveLength(0);

    const reset = pantryReducer(cleared, resetPantryToStaples());
    expect(reset.items.length).toBeGreaterThan(0);
  });
});
