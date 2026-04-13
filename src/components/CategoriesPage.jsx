import { useMemo } from 'react';
import {
  Zap, Hammer, ShieldCheck, Droplets, Lightbulb, Paintbrush,
  Settings2, Lock, DoorOpen, Pipette, Bath, ArrowRight,
} from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { useLang } from '../context/LangContext';
import { categories } from '../data/products';

const CAT_CONFIG = {
  'Power Tools':       { icon: Zap,         color: 'from-blue-500 to-blue-600',     light: 'bg-blue-50 text-blue-600',    desc: 'Drills, grinders, jigsaws & more' },
  'Hand Tools':        { icon: Hammer,       color: 'from-gray-600 to-gray-700',     light: 'bg-gray-100 text-gray-600',   desc: 'Hammers, pliers & screwdrivers' },
  'Safety':            { icon: ShieldCheck,  color: 'from-green-500 to-green-600',   light: 'bg-green-50 text-green-600',  desc: 'Helmets, gloves, eye protection' },
  'Plumbing':          { icon: Droplets,     color: 'from-cyan-500 to-cyan-600',     light: 'bg-cyan-50 text-cyan-600',    desc: 'Pipes, fittings & taps' },
  'Electrical':        { icon: Lightbulb,   color: 'from-yellow-400 to-yellow-500', light: 'bg-yellow-50 text-yellow-600', desc: 'Wires, switches & sockets' },
  'Paint & Finishing': { icon: Paintbrush,   color: 'from-purple-500 to-purple-600', light: 'bg-purple-50 text-purple-600', desc: 'Paints, rollers & brushes' },
  'Fasteners':         { icon: Settings2,    color: 'from-slate-500 to-slate-600',   light: 'bg-slate-50 text-slate-600',  desc: 'Nails, screws, bolts & rivets' },
  'Locks & Security':  { icon: Lock,         color: 'from-red-500 to-red-600',       light: 'bg-red-50 text-red-600',      desc: 'Padlocks, deadbolts & chains' },
  'Door & Cabinet':    { icon: DoorOpen,     color: 'from-amber-500 to-amber-600',   light: 'bg-amber-50 text-amber-600',  desc: 'Handles, hinges & knobs' },
  'Adhesives':         { icon: Pipette,      color: 'from-orange-500 to-orange-600', light: 'bg-orange-50 text-orange-600', desc: 'Fevicol, epoxy & sealants' },
  'Bathroom':          { icon: Bath,         color: 'from-sky-500 to-sky-600',       light: 'bg-sky-50 text-sky-600',      desc: 'Shower heads, taps & mirrors' },
};

export default function CategoriesPage({ onSelectCategory }) {
  const { inventory } = useInventory();
  const { t } = useLang();

  const countByCategory = useMemo(() => {
    const counts = {};
    inventory.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [inventory]);

  const catList = categories.filter((c) => c !== 'All');

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold text-gray-900">Browse Categories</h1>
        <p className="mt-2 text-sm text-gray-500">Find exactly what you need — {inventory.length} products across {catList.length} categories</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {catList.map((cat) => {
          const cfg = CAT_CONFIG[cat] || { icon: Settings2, color: 'from-gray-500 to-gray-600', light: 'bg-gray-50 text-gray-600', desc: '' };
          const Icon = cfg.icon;
          const count = countByCategory[cat] || 0;

          return (
            <button
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md active:scale-95"
            >
              {/* Gradient accent bar */}
              <div className={`absolute left-0 top-0 h-1 w-full bg-gradient-to-r ${cfg.color}`} />

              <div className={`mb-3 inline-flex rounded-xl p-3 ${cfg.light}`}>
                <Icon className="h-6 w-6" />
              </div>

              <h2 className="text-sm font-bold text-gray-900 group-hover:text-brand-700">{cat}</h2>
              <p className="mt-0.5 text-xs text-gray-500">{cfg.desc}</p>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-400">{count} product{count !== 1 ? 's' : ''}</span>
                <ArrowRight className="h-3.5 w-3.5 text-gray-300 transition group-hover:translate-x-0.5 group-hover:text-brand-500" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
