import { ChevronRight, FileText } from 'lucide-react';

const SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    body: `By accessing or using the Mistri Ji platform ("App"), you agree to be bound by these Terms and Conditions. If you do not agree, please do not use the App. These terms apply to all users — Home Owners, Contractors, and Admins.`,
  },
  {
    title: '2. User Accounts',
    body: `You must provide a valid Indian mobile number to register. Your account is personal and non-transferable. You are responsible for all activity under your account. Report any unauthorised access immediately to support@mistriji.in.`,
  },
  {
    title: '3. Contractor vs Home Owner',
    body: `Contractor accounts unlock bulk pricing and contractor-specific discounts. A minimum order value of ₹1,000 (before shipping) applies to all contractor purchases. Contractor pricing is intended for trade professionals and cannot be used for personal retail purchases.`,
  },
  {
    title: '4. Product Listings & Pricing',
    body: `All prices are displayed in Indian Rupees (INR) and include applicable taxes unless stated otherwise. Prices may vary between Home Owner and Contractor modes. Mistri Ji reserves the right to change prices, add or remove products at any time without prior notice.`,
  },
  {
    title: '5. Orders & Payments',
    body: `Orders are confirmed upon placement. Accepted payment methods include UPI, Net Banking, Credit/Debit Cards, and Cash on Delivery (COD). For COD, payment is due at the time of delivery. Failed or disputed payments must be resolved within 7 days.`,
  },
  {
    title: '6. Delivery',
    body: `Delivery timelines are estimates and may vary depending on your location and stock availability. Mistri Ji is not liable for delays caused by third-party logistics partners or circumstances beyond our control. Free shipping applies on orders above ₹2,000.`,
  },
  {
    title: '7. Returns & Refunds',
    body: `Products may be returned within 7 days of delivery if unused and in original packaging. Damaged, defective, or wrong items qualify for free replacement. Refunds are processed within 5–7 business days after return verification. Raise a request via the Support page.`,
  },
  {
    title: '8. Prohibited Use',
    body: `You agree not to: (a) use the App for any unlawful purpose; (b) attempt to access admin features without authorisation; (c) reverse engineer or copy any part of the App; (d) submit fraudulent orders or support tickets.`,
  },
  {
    title: '9. Intellectual Property',
    body: `All content on the Mistri Ji App — including product images, text, logos, and design — is the property of Mistri Ji or its licensors and is protected under applicable intellectual property laws.`,
  },
  {
    title: '10. Privacy Policy',
    body: `We collect your mobile number, name, and address solely for order fulfilment and account management. We do not sell your data to third parties. Your data is stored securely and can be deleted on request by contacting support@mistriji.in.`,
  },
  {
    title: '11. Limitation of Liability',
    body: `Mistri Ji is not liable for any indirect, incidental, or consequential damages arising from the use of our products or services. Our maximum liability in any case is limited to the value of the order in question.`,
  },
  {
    title: '12. Governing Law',
    body: `These terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts of Delhi, India.`,
  },
  {
    title: '13. Changes to Terms',
    body: `Mistri Ji reserves the right to update these Terms and Conditions at any time. Continued use of the App after changes are posted constitutes acceptance of the new terms. Last updated: April 2026.`,
  },
];

export default function TermsPage({ onNavigate }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <button onClick={() => onNavigate('home')} className="mb-4 flex items-center gap-1 text-sm font-medium text-gray-400 hover:text-brand-600">
        <ChevronRight className="h-4 w-4 rotate-180" /> Back
      </button>

      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100">
          <FileText className="h-6 w-6 text-gray-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Terms & Conditions</h1>
          <p className="text-sm text-gray-500">Mistri Ji — Hardware & Supplies | Last updated April 2026</p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="divide-y">
          {SECTIONS.map((s, i) => (
            <div key={i} className="px-5 py-5">
              <h2 className="mb-2 text-sm font-bold text-gray-900">{s.title}</h2>
              <p className="text-sm leading-relaxed text-gray-600">{s.body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-gray-100 bg-gray-50 p-4 text-center">
        <p className="text-xs text-gray-500">
          By using the Mistri Ji app you confirm that you have read, understood, and agreed to these Terms and Conditions.
        </p>
        <p className="mt-2 text-xs text-gray-400">
          Questions? Write to us at <span className="font-medium text-brand-600">legal@mistriji.in</span>
        </p>
      </div>
    </div>
  );
}
