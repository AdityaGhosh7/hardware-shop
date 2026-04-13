import { createContext, useContext, useReducer, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { getPrice } from '../data/products';

const CartContext = createContext(null);

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { product, resolvedPrice } = action;
      const existing = state.items.find((i) => i.id === product.id);
      if (existing) {
        return {
          ...state,
          items: state.items.map((i) =>
            i.id === product.id ? { ...i, qty: i.qty + 1, price: resolvedPrice } : i
          ),
        };
      }
      return {
        ...state,
        items: [...state.items, { ...product, price: resolvedPrice, qty: 1 }],
      };
    }
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter((i) => i.id !== action.id),
      };
    case 'UPDATE_QTY':
      if (action.qty < 1) {
        return {
          ...state,
          items: state.items.filter((i) => i.id !== action.id),
        };
      }
      return {
        ...state,
        items: state.items.map((i) =>
          i.id === action.id ? { ...i, qty: action.qty } : i
        ),
      };
    case 'CLEAR':
      return { ...state, items: [] };
    case 'TOGGLE_CART':
      return { ...state, isOpen: !state.isOpen };
    case 'SET_CART_OPEN':
      return { ...state, isOpen: action.isOpen };
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const mode = user?.mode || 'homeowner';

  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    isOpen: false,
  });

  const addItem = useCallback(
    (product) => {
      const { price } = getPrice(product, mode);
      dispatch({ type: 'ADD_ITEM', product, resolvedPrice: price });
    },
    [mode]
  );
  const removeItem = useCallback(
    (id) => dispatch({ type: 'REMOVE_ITEM', id }),
    []
  );
  const updateQty = useCallback(
    (id, qty) => dispatch({ type: 'UPDATE_QTY', id, qty }),
    []
  );
  const clearCart = useCallback(() => dispatch({ type: 'CLEAR' }), []);
  const toggleCart = useCallback(() => dispatch({ type: 'TOGGLE_CART' }), []);
  const setCartOpen = useCallback(
    (isOpen) => dispatch({ type: 'SET_CART_OPEN', isOpen }),
    []
  );

  const totalItems = state.items.reduce((sum, i) => sum + i.qty, 0);
  const totalPrice = state.items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        isOpen: state.isOpen,
        totalItems,
        totalPrice,
        addItem,
        removeItem,
        updateQty,
        clearCart,
        toggleCart,
        setCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
