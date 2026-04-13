import { useState } from 'react';
import { Plus, Trash2, Pencil, Check, HardHat, Hammer, MapPin, Home, Briefcase, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

const LABEL_ICONS = { Home, Work: Briefcase, Site: MapPin, Other: MapPin };
const LABELS = ['Home', 'Work', 'Site', 'Other'];

function AddressForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || { label: 'Home', line: '', city: '', state: '', pincode: '' });
  const valid = form.line.trim() && form.city.trim() && form.pincode.trim().length === 6;
  return (
    <div className="space-y-3 rounded-xl border border-brand-200 bg-brand-50/40 p-4">
      <div className="grid grid-cols-4 gap-2">
        {LABELS.map((l) => (
          <button key={l} type="button" onClick={() => setForm({ ...form, label: l })}
            className={`rounded-lg border py-1.5 text-xs font-semibold transition ${form.label === l ? 'border-brand-500 bg-brand-500 text-white' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
          >{l}</button>
        ))}
      </div>
      <input type="text" value={form.line} onChange={(e) => setForm({ ...form, line: e.target.value })} placeholder="Street / Flat no. / Area" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
      <div className="grid grid-cols-2 gap-2">
        <input type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="City" className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
        <input type="text" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} placeholder="State" className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
      </div>
      <input type="text" inputMode="numeric" maxLength={6} value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, '') })} placeholder="Pincode (6 digits)" className="w-1/2 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
      <div className="flex gap-2">
        <button type="button" onClick={() => onSave(form)} disabled={!valid}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-500 py-2 text-xs font-semibold text-white disabled:opacity-40"
        ><Check className="h-3.5 w-3.5" /> Save Address</button>
        <button type="button" onClick={onCancel} className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-50"><X className="h-3.5 w-3.5" /></button>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { user, updateProfile, addAddress, editAddress, deleteAddress, setUserMode } = useAuth();
  const { t } = useLang();
  const [savedFlash, setSavedFlash] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  if (!user) return null;

  const flash = () => { setSavedFlash(true); setTimeout(() => setSavedFlash(false), 1800); };

  const handleNameChange = (e) => {
    updateProfile({ name: e.target.value });
    flash();
  };
  const handleEmailChange = (e) => {
    updateProfile({ email: e.target.value });
    flash();
  };

  const handleAddAddress = (addr) => {
    addAddress(addr);
    setShowAddForm(false);
  };
  const handleEditAddress = (id, addr) => {
    editAddress(id, addr);
    setEditingId(null);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t('myProfile')}</h1>
        {savedFlash && (
          <span className="flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
            <Check className="h-3.5 w-3.5" /> Auto-saved
          </span>
        )}
      </div>

      {/* User Mode Toggle */}
      <div className="mb-5 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-3 text-sm font-semibold text-gray-700">{t('userMode')}</h2>
        <div className="grid grid-cols-2 gap-3">
          {['homeowner', 'contractor'].map((m) => (
            <button key={m} onClick={() => setUserMode(m)}
              className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition ${user.mode === m ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
            >
              {m === 'homeowner' ? <HardHat className="h-7 w-7" /> : <Hammer className="h-7 w-7" />}
              <span className="text-sm font-semibold">{m === 'homeowner' ? t('homeOwner') : t('contractor')}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Personal Info — auto-saves on change */}
      <div className="mb-5 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-gray-700">{t('profile')}</h2>
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600">{t('fullName')}</label>
            <input type="text" value={user.name} onChange={handleNameChange} placeholder="Rajesh Kumar"
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600">{t('email')}</label>
            <input type="email" value={user.email} onChange={handleEmailChange} placeholder="rajesh@example.com"
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600">{t('phone')}</label>
            <input type="text" value={user.phone} disabled
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-500" />
          </div>
        </div>
      </div>

      {/* Delivery Addresses */}
      <div className="mb-5 rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-700">Delivery Addresses</h2>
          {!showAddForm && (
            <button onClick={() => setShowAddForm(true)}
              className="flex items-center gap-1 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-100"
            ><Plus className="h-3.5 w-3.5" /> Add New</button>
          )}
        </div>

        {showAddForm && (
          <div className="mb-4">
            <AddressForm onSave={handleAddAddress} onCancel={() => setShowAddForm(false)} />
          </div>
        )}

        {(user.addresses || []).length === 0 && !showAddForm ? (
          <p className="text-sm text-gray-400">No saved addresses. Add one to speed up checkout.</p>
        ) : (
          <div className="space-y-3">
            {(user.addresses || []).map((addr) => {
              const Icon = LABEL_ICONS[addr.label] || MapPin;
              if (editingId === addr.id) {
                return (
                  <div key={addr.id}>
                    <AddressForm initial={addr} onSave={(updated) => handleEditAddress(addr.id, updated)} onCancel={() => setEditingId(null)} />
                  </div>
                );
              }
              return (
                <div key={addr.id} className="flex items-start gap-3 rounded-xl border border-gray-200 p-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-500">{addr.label}</p>
                    <p className="mt-0.5 text-sm text-gray-800">{addr.line}</p>
                    <p className="text-xs text-gray-500">{addr.city}{addr.state ? `, ${addr.state}` : ''} — {addr.pincode}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button onClick={() => setEditingId(addr.id)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => deleteAddress(addr.id)} className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
