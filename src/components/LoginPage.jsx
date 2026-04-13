import { useState } from 'react';
import { Phone, ArrowRight, ShieldCheck, Lock, HardHat, Hammer, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';

const ROLES = [
  {
    id: 'homeowner',
    icon: HardHat,
    color: 'border-brand-500 bg-brand-50 text-brand-700',
    inactive: 'border-gray-200 text-gray-500 hover:border-gray-300',
  },
  {
    id: 'contractor',
    icon: Hammer,
    color: 'border-brand-500 bg-brand-50 text-brand-700',
    inactive: 'border-gray-200 text-gray-500 hover:border-gray-300',
  },
  {
    id: 'admin',
    icon: Shield,
    color: 'border-red-500 bg-red-50 text-red-700',
    inactive: 'border-gray-200 text-gray-500 hover:border-gray-300',
  },
];

export default function LoginPage({ onSuccess }) {
  const { login, adminLogin } = useAuth();
  const { t } = useLang();

  const [role, setRole] = useState('homeowner');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('role');
  const [loading, setLoading] = useState(false);

  const [adminPin, setAdminPin] = useState('');
  const [adminError, setAdminError] = useState(false);

  const isAdmin = role === 'admin';

  const handleContinue = () => {
    if (isAdmin) {
      setStep('admin-pin');
    } else {
      setStep('phone');
    }
  };

  const handleSendOTP = (e) => {
    e.preventDefault();
    if (phone.length < 10) return;
    setLoading(true);
    setTimeout(() => { setStep('otp'); setLoading(false); }, 800);
  };

  const handleVerify = (e) => {
    e.preventDefault();
    if (otp.length < 4) return;
    setLoading(true);
    setTimeout(() => {
      login('+91 ' + phone, role);
      setLoading(false);
      onSuccess();
    }, 600);
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    setAdminError(false);
    setLoading(true);
    setTimeout(() => {
      const ok = adminLogin(adminPin);
      setLoading(false);
      if (ok) {
        onSuccess();
      } else {
        setAdminError(true);
      }
    }, 500);
  };

  const roleLabel = (id) => {
    if (id === 'homeowner') return t('homeOwner');
    if (id === 'contractor') return t('contractor');
    return 'Admin';
  };

  /* ── Role Selection Step ──────────────────────────────────────── */
  if (step === 'role') {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold text-gray-900">{t('loginTitle')}</h1>
            <p className="mt-1.5 text-sm text-gray-500">Choose how you'd like to use Mistri Ji</p>
          </div>

          <div className="mb-6 space-y-3">
            {ROLES.map(({ id, icon: Icon, color, inactive }) => (
              <button
                key={id}
                onClick={() => setRole(id)}
                className={`flex w-full items-center gap-4 rounded-xl border-2 p-4 text-left transition ${
                  role === id ? color : inactive
                }`}
              >
                <div className={`rounded-xl p-3 ${
                  role === id
                    ? id === 'admin' ? 'bg-red-100' : 'bg-brand-100'
                    : 'bg-gray-100'
                }`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <span className="text-sm font-bold">{roleLabel(id)}</span>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {id === 'homeowner' && 'Browse & buy for your home projects'}
                    {id === 'contractor' && 'Bulk orders & contractor pricing'}
                    {id === 'admin' && 'Manage inventory, pricing & stock'}
                  </p>
                </div>
                <div className={`h-5 w-5 shrink-0 rounded-full border-2 transition ${
                  role === id
                    ? id === 'admin'
                      ? 'border-red-500 bg-red-500 ring-2 ring-red-500/20'
                      : 'border-brand-500 bg-brand-500 ring-2 ring-brand-500/20'
                    : 'border-gray-300'
                }`}>
                  {role === id && (
                    <svg className="h-full w-full text-white" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
              </button>
            ))}
          </div>

          <button
            onClick={handleContinue}
            className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold text-white shadow-lg transition ${
              isAdmin
                ? 'bg-red-600 shadow-red-600/25 hover:bg-red-700'
                : 'bg-brand-500 shadow-brand-500/25 hover:bg-brand-600'
            }`}
          >
            Continue as {roleLabel(role)} <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  /* ── Admin PIN Step ───────────────────────────────────────────── */
  if (step === 'admin-pin') {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <button
            onClick={() => { setStep('role'); setAdminPin(''); setAdminError(false); }}
            className="mb-4 flex items-center gap-1 text-sm font-medium text-gray-400 hover:text-gray-600"
          >
            <ArrowRight className="h-3.5 w-3.5 rotate-180" /> Back
          </button>

          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100">
              <Lock className="h-7 w-7 text-red-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Login</h1>
            <p className="mt-1.5 text-sm text-gray-500">Enter the 4-digit admin PIN</p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div className="flex justify-center gap-3">
              {[0, 1, 2, 3].map((i) => (
                <input
                  key={i}
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  value={adminPin[i] || ''}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    const newPin = adminPin.split('');
                    newPin[i] = val;
                    setAdminPin(newPin.join(''));
                    setAdminError(false);
                    if (val && e.target.nextElementSibling) e.target.nextElementSibling.focus();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Backspace' && !adminPin[i] && e.target.previousElementSibling) e.target.previousElementSibling.focus();
                  }}
                  className={`h-14 w-14 rounded-xl border text-center text-2xl font-bold transition focus:outline-none focus:ring-2 ${
                    adminError
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-500/30'
                      : 'border-gray-300 focus:border-red-500 focus:ring-red-500/30'
                  }`}
                  autoFocus={i === 0}
                />
              ))}
            </div>

            {adminError && (
              <p className="rounded-lg bg-red-50 px-4 py-2.5 text-center text-sm font-medium text-red-600">
                Invalid PIN. Please try again.
              </p>
            )}

            <button
              type="submit"
              disabled={adminPin.length < 4 || loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-sm font-semibold text-white shadow-lg shadow-red-600/25 transition hover:bg-red-700 disabled:opacity-50"
            >
              {loading ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <><Lock className="h-4 w-4" /> Login as Admin</>}
            </button>

            <p className="text-center text-xs text-gray-400">
              Default PIN: 1234
            </p>
          </form>
        </div>
      </div>
    );
  }

  /* ── Phone / OTP Steps ────────────────────────────────────────── */
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <button
          onClick={() => { setStep('role'); setPhone(''); setOtp(''); }}
          className="mb-4 flex items-center gap-1 text-sm font-medium text-gray-400 hover:text-gray-600"
        >
          <ArrowRight className="h-3.5 w-3.5 rotate-180" /> Back
        </button>

        <div className="mb-2 flex justify-center">
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${
            role === 'contractor' ? 'bg-amber-100 text-amber-700' : 'bg-brand-100 text-brand-700'
          }`}>
            {roleLabel(role)}
          </span>
        </div>

        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100">
            <Phone className="h-7 w-7 text-brand-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{t('loginTitle')}</h1>
          <p className="mt-1.5 text-sm text-gray-500">{t('loginSubtitle')}</p>
        </div>

        {step === 'phone' ? (
          <form onSubmit={handleSendOTP} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">{t('phoneNumber')}</label>
              <div className="flex items-center gap-2">
                <span className="shrink-0 rounded-lg border border-gray-300 bg-gray-50 px-3 py-2.5 text-sm font-medium text-gray-600">+91</span>
                <input
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210"
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  autoFocus
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={phone.length < 10 || loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 disabled:opacity-50"
            >
              {loading ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <>{t('sendOTP')} <ArrowRight className="h-4 w-4" /></>}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="space-y-4">
            <p className="rounded-lg bg-green-50 px-4 py-2.5 text-center text-sm text-green-700">
              <ShieldCheck className="mr-1.5 inline h-4 w-4" />{t('otpSent')} +91 {phone}
            </p>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">{t('enterOTP')}</label>
              <div className="flex justify-center gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <input
                    key={i}
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    value={otp[i] || ''}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      const newOtp = otp.split('');
                      newOtp[i] = val;
                      setOtp(newOtp.join(''));
                      if (val && e.target.nextElementSibling) e.target.nextElementSibling.focus();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Backspace' && !otp[i] && e.target.previousElementSibling) e.target.previousElementSibling.focus();
                    }}
                    className="h-14 w-14 rounded-xl border border-gray-300 text-center text-2xl font-bold transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                    autoFocus={i === 0}
                  />
                ))}
              </div>
            </div>
            <button
              type="submit"
              disabled={otp.length < 4 || loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 disabled:opacity-50"
            >
              {loading ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <><ShieldCheck className="h-4 w-4" /> {t('verifyOTP')}</>}
            </button>
            <button type="button" onClick={() => { setStep('phone'); setOtp(''); }} className="w-full py-2 text-sm font-medium text-gray-500 hover:text-brand-600">{t('resendOTP')}</button>
          </form>
        )}
      </div>
    </div>
  );
}
