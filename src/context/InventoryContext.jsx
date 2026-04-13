import { createContext, useContext, useState, useCallback } from 'react';
import { products as initialProducts } from '../data/products';

const InventoryContext = createContext(null);

export function InventoryProvider({ children }) {
  const [inventory, setInventory] = useState(initialProducts);

  const updateProduct = useCallback((id, updates) => {
    setInventory((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  }, []);

  const addProduct = useCallback((product) => {
    setInventory((prev) => {
      const maxId = prev.reduce((max, p) => Math.max(max, p.id), 0);
      return [
        ...prev,
        {
          id: maxId + 1,
          rating: 0,
          reviews: 0,
          badge: null,
          originalPrice: null,
          contractorPrice: null,
          contractorOriginalPrice: null,
          inStock: true,
          images: [],
          description: '',
          ...product,
          image: product.images?.[0] || product.image || '',
        },
      ];
    });
  }, []);

  const deleteProduct = useCallback((id) => {
    setInventory((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const updatePrice = useCallback((id, price, originalPrice) => {
    setInventory((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, price, originalPrice: originalPrice ?? p.originalPrice } : p
      )
    );
  }, []);

  const toggleStock = useCallback((id) => {
    setInventory((prev) =>
      prev.map((p) => (p.id === id ? { ...p, inStock: !p.inStock } : p))
    );
  }, []);

  const updateDiscount = useCallback((id, originalPrice) => {
    setInventory((prev) =>
      prev.map((p) => (p.id === id ? { ...p, originalPrice } : p))
    );
  }, []);

  const updateBadge = useCallback((id, badge) => {
    setInventory((prev) =>
      prev.map((p) => (p.id === id ? { ...p, badge: badge || null } : p))
    );
  }, []);

  const addImage = useCallback((id, url) => {
    setInventory((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const images = [...(p.images || []), url];
        return { ...p, images, image: p.image || url };
      })
    );
  }, []);

  const removeImage = useCallback((id, index) => {
    setInventory((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const images = (p.images || []).filter((_, i) => i !== index);
        const removedWasThumbnail = p.image === p.images?.[index];
        return {
          ...p,
          images,
          image: removedWasThumbnail ? images[0] || '' : p.image,
        };
      })
    );
  }, []);

  const setThumbnail = useCallback((id, url) => {
    setInventory((prev) =>
      prev.map((p) => (p.id === id ? { ...p, image: url } : p))
    );
  }, []);

  return (
    <InventoryContext.Provider
      value={{
        inventory,
        updateProduct,
        addProduct,
        deleteProduct,
        updatePrice,
        toggleStock,
        updateDiscount,
        updateBadge,
        addImage,
        removeImage,
        setThumbnail,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error('useInventory must be used within InventoryProvider');
  return ctx;
}
