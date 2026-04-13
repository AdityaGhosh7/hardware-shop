import { Wrench } from 'lucide-react';

export default function Footer({ onNavigate }) {
  return (
    <footer className="mt-16 border-t bg-gray-900">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500">
              <Wrench className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-bold text-white">Mistri Ji</span>
          </div>

          <div className="flex items-center gap-5">
            <button
              onClick={() => onNavigate?.('support')}
              className="text-sm text-gray-400 transition hover:text-white"
            >
              Support
            </button>
            <button
              onClick={() => onNavigate?.('terms')}
              className="text-sm text-gray-400 transition hover:text-white"
            >
              Terms & Conditions
            </button>
          </div>

          <p className="text-sm text-gray-400">
            &copy; {new Date().getFullYear()} Mistri Ji. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
