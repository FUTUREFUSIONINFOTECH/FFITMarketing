import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BRAND_LOGO_URL } from '../data/media';

type PolicyKey = 'privacy' | 'terms' | 'shipping' | 'refund' | null;

const POLICY_COPY: Record<Exclude<PolicyKey, null>, { title: string; body: string[] }> = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      'FutureFusion Marketing collects only the contact, shipping, property feasibility, and verification details necessary to process EV product orders and commercial EV charging station enquiries.',
      'Uploaded site media, Aadhaar, PAN, GST, and business registration proofs are strictly used for authorized EV station site verification inside the Admin Console.',
      'Payment card and UPI credentials are processed exclusively through PCI-DSS compliant Indian payment gateways and are never stored on our servers.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    body: [
      'All product prices are displayed in Indian Rupees (INR) inclusive of applicable GST unless explicitly noted on commercial bulk quotations.',
      'Online orders are confirmed after server-side gateway payment verification. Cash on Delivery (COD) orders are subject to pin-code serviceability and a ₹75,000 cap.',
      'EV charging station investment estimates displayed on the calculator are indicative only and remain subject to physical site inspection, DISCOM electrical feasibility, and final commercial approval.',
    ],
  },
  shipping: {
    title: 'Shipping & Delivery Policy',
    body: [
      'AC wallboxes, portable EV chargers, cables, and switchgear panels dispatch within 24–48 business hours from our Chennai and Bengaluru fulfillment hubs.',
      'Free pan-India shipping applies on all orders above ₹15,000. Orders below ₹15,000 carry a flat ₹350 insured shipping charge.',
      'Commercial DC fast charging towers (30 kW – 360 kW) ship via specialized insured surface freight with crane-unloading coordination.',
    ],
  },
  refund: {
    title: 'Cancellation & Refund Policy',
    body: [
      'Orders may be cancelled prior to shipment directly from the My Account → My Orders section. Cancelled orders automatically restore warehouse stock.',
      'Prepaid order refunds are initiated to the original UPI, Card, or Bank account within 5–7 business days following gateway reconciliation.',
      'Return requests for transit-damaged or defective hardware must be raised within 7 days of delivery along with unboxing photographs.',
    ],
  },
};

export const CustomerFooter: React.FC = () => {
  const { cms, setCustomerView, navigateToCatalogWithCategory, setPortal } = useStore();
  const [policyModal, setPolicyModal] = useState<PolicyKey>(null);

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="no-print bg-[#0a1d42] text-slate-300 mt-16 border-t border-white/10">
      <div className="h-1 w-full ff-brand-accent-line" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <div className="inline-block bg-white px-3.5 py-2 rounded-lg shadow-sm">
            <img
              src={BRAND_LOGO_URL}
              alt="FutureFusion Marketing"
              referrerPolicy="no-referrer"
              className="h-9 w-auto object-contain"
            />
          </div>
          <p className="text-sm text-slate-300/90 leading-relaxed">
            Powering the Future of Electric Mobility. Certified AC &amp; DC EV charging equipment,
            installation switchgear, and commercial EV station partnerships across India.
          </p>
        
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
            EV Product Range
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-300/90">
            <li>
              <button
                type="button"
                onClick={() => navigateToCatalogWithCategory('cat-ac-chargers')}
                className="hover:text-emerald-300 transition-colors cursor-pointer"
              >
                AC Wallbox Chargers (3.3 – 22 kW)
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigateToCatalogWithCategory('cat-dc-chargers')}
                className="hover:text-emerald-300 transition-colors cursor-pointer"
              >
                DC Fast Chargers (30 – 360 kW)
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigateToCatalogWithCategory('cat-accessories')}
                className="hover:text-emerald-300 transition-colors cursor-pointer"
              >
                Type-2 Cables &amp; CCS2 Connectors
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigateToCatalogWithCategory('cat-installation')}
                className="hover:text-emerald-300 transition-colors cursor-pointer"
              >
                Distribution Panels &amp; Pedestals
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
            Platform &amp; Services
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-300/90">
            <li>
              <button
                type="button"
                onClick={() => {
                  setCustomerView('ev-stations');
                  scrollTop();
                }}
                className="hover:text-emerald-300 transition-colors cursor-pointer"
              >
                Install an EV Charging Station
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  setCustomerView('account');
                  scrollTop();
                }}
                className="hover:text-emerald-300 transition-colors cursor-pointer"
              >
                Track My Orders
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  setCustomerView('careers');
                  scrollTop();
                }}
                className="hover:text-emerald-300 transition-colors cursor-pointer"
              >
                Careers &amp; Marketing Vacancies
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  setCustomerView('contact');
                  scrollTop();
                }}
                className="hover:text-emerald-300 transition-colors cursor-pointer"
              >
                Contact &amp; Technical Support
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  setPortal('admin');
                  scrollTop();
                }}
                className="hover:text-emerald-300 transition-colors cursor-pointer"
              >
                Admin Operations Console
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
            Contact
          </h3>
          <div className="space-y-2.5 text-sm text-slate-300/90">
            <p className="font-mono text-xs text-white">{cms.contactPhone}</p>
            <p className="text-xs text-sky-200">{cms.contactEmail}</p>
            <p className="text-xs text-slate-400">{cms.businessHours}</p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} FutureFusion Marketing. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setPolicyModal('privacy')}
              className="hover:text-white cursor-pointer transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setPolicyModal('terms')}
              className="hover:text-white cursor-pointer transition-colors"
            >
              Terms &amp; Conditions
            </button>
            <button
              type="button"
              onClick={() => setPolicyModal('shipping')}
              className="hover:text-white cursor-pointer transition-colors"
            >
              Shipping Policy
            </button>
            <button
              type="button"
              onClick={() => setPolicyModal('refund')}
              className="hover:text-white cursor-pointer transition-colors"
            >
              Cancellation &amp; Refund
            </button>
          </div>
        </div>
      </div>

      {policyModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPolicyModal(null)}
        >
          <div
            className="bg-white text-slate-900 rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {POLICY_COPY[policyModal].title}
              </h3>
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
                aria-label="Close policy dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
              {POLICY_COPY[policyModal].body.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                className="px-4 py-2 text-xs font-semibold bg-[#0c2c6b] text-white rounded-lg hover:bg-[#1543a8] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
