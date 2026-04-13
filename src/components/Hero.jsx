import { ArrowRight, Truck, Shield, Clock, LayoutGrid } from 'lucide-react';
import { useLang } from '../context/LangContext';

export default function Hero({ onBrowseCategories }) {
  const { t } = useLang();

  return (
    <section className="relative overflow-hidden bg-gray-900">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1581783898377-1c85bf937427?w=1400&h=600&fit=crop')] bg-cover bg-center opacity-20" />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="max-w-2xl">
          <span className="mb-4 inline-block rounded-full bg-brand-500/20 px-4 py-1.5 text-sm font-semibold text-brand-400">
            {t('heroBadge')}
          </span>
          <h2 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            {t('heroTitle1')}<br />
            <span className="text-brand-400">{t('heroTitle2')}</span>
          </h2>
          <p className="mt-4 max-w-lg text-lg text-gray-300">{t('heroSubtitle')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#products"
              className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600"
            >
              {t('shopNow')} <ArrowRight className="h-4 w-4" />
            </a>
            {onBrowseCategories && (
              <button
                onClick={onBrowseCategories}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-600 px-6 py-3 text-sm font-semibold text-gray-200 transition hover:border-gray-400 hover:text-white"
              >
                <LayoutGrid className="h-4 w-4" /> Browse Categories
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-gray-800 bg-gray-900/80 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-4 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-gray-300">
            <Truck className="h-5 w-5 shrink-0 text-brand-400" />
            <span className="text-sm font-medium">{t('freeShipping')}</span>
          </div>
          <div className="flex items-center gap-3 text-gray-300">
            <Shield className="h-5 w-5 shrink-0 text-brand-400" />
            <span className="text-sm font-medium">{t('lifetimeWarranty')}</span>
          </div>
          <div className="flex items-center gap-3 text-gray-300">
            <Clock className="h-5 w-5 shrink-0 text-brand-400" />
            <span className="text-sm font-medium">{t('sameDayPickup')}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
