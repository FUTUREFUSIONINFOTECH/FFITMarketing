import React, { useState } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const ContactPage: React.FC = () => {
  const { cms, currentCustomer, submitProductOrContactEnquiry } = useStore();
  const [form, setForm] = useState({
    name: currentCustomer?.fullName || '',
    mobile: currentCustomer?.mobile || '',
    email: currentCustomer?.email || '',
    type: 'General Contact' as 'General Contact' | 'Product Enquiry' | 'Order Support',
    message: '',
  });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitProductOrContactEnquiry(form);
    setSent(true);
    setForm({ ...form, message: '' });
  };

  return (
    <div className="bg-[#f7f9fc] min-h-full">
      <div className="bg-white border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0d9488]">
            Support &amp; Sales Desk
          </p>
          <h1 className="text-3xl font-bold text-slate-900 mt-1.5 tracking-tight">
            Contact &amp; Customer Support
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl leading-relaxed">
            Reach our EV product specialists, order dispatch desk, or commercial charging station
            engineering team across India.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-6">
          {/* Dark Navy Corporate HQ Card */}
          <div className="rounded-2xl bg-[#0a1d42] text-white p-7 space-y-5 shadow-[0_20px_40px_-20px_rgba(10,29,66,0.45)]">
            <h2 className="text-base font-bold tracking-tight">FutureFusion Marketing HQ</h2>
            <div className="space-y-4 text-sm text-slate-200">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-1" />
                <span className="leading-relaxed">{cms.officeAddress}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-sky-400 shrink-0" />
                <span className="font-mono text-white">{cms.contactPhone}</span>
              </div>
              <div className="flex items-center gap-3">
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-mono text-white">WhatsApp: {cms.contactWhatsapp}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-sky-400 shrink-0" />
                <span>{cms.contactEmail}</span>
              </div>
              <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="text-xs text-slate-300">{cms.businessHours}</span>
              </div>
            </div>
          </div>

          <div className="ff-card p-6 space-y-2">
            <h3 className="text-sm font-bold text-slate-900">{cms.aboutHeadline}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{cms.aboutText}</p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 ff-card overflow-hidden"
        >
          <div className="h-1 ff-brand-accent-line" />
          <div className="p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Send a Support or Sales Enquiry</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Our team typically responds within 2–4 business hours.
              </p>
            </div>
            {sent && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900">
                Your message has been logged with FutureFusion Marketing support.
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">Mobile *</label>
                <input
                  type="tel"
                  required
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">Enquiry Type</label>
                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      type: e.target.value as 'General Contact' | 'Product Enquiry' | 'Order Support',
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white"
                >
                  <option value="General Contact">General Contact</option>
                  <option value="Product Enquiry">Product Specification / Bulk Order</option>
                  <option value="Order Support">Order Delivery / Return Support</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">Message *</label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Include your order ID, charger model, or site city for faster assistance..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 bg-slate-50 rounded-xl focus:bg-white"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold ff-brand-gradient text-white rounded-xl hover:opacity-95 shadow-sm cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Submit Message</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
