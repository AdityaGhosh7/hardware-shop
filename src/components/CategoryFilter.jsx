import { categories } from '../data/products';

export default function CategoryFilter({ active, onChange }) {
  return (
    <div className="scrollbar-hide flex gap-2 overflow-x-auto pb-1">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
            active === cat
              ? 'bg-brand-500 text-white shadow-md shadow-brand-500/25'
              : 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50 hover:text-gray-900'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
