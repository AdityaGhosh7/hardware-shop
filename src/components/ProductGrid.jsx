import ProductCard from './ProductCard';

export default function ProductGrid({ products, onSelectProduct }) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="mb-4 text-6xl">🔍</div>
        <h3 className="text-lg font-semibold text-gray-700">No products found</h3>
        <p className="mt-1 text-sm text-gray-500">
          Try a different search term or category.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} onSelect={onSelectProduct} />
      ))}
    </div>
  );
}
