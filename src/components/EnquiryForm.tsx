'use client';

import { useState } from 'react';
import { Send, CheckCircle, Phone, User, Mail, MessageSquare } from 'lucide-react';

interface EnquiryFormProps {
  societySlug: string;
  societyName: string;
}

export default function EnquiryForm({ societySlug, societyName }: EnquiryFormProps) {
  const [form, setForm] = useState({ name: '', phone: '', email: '', interestedIn: '2 BHK', budget: '50-75 Lakh', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.phone.trim()) {
      setError('Name and phone number are required');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, societySlug, societyName }),
      });
      if (!res.ok) throw new Error('Failed');
      setSubmitted(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-8">
        <CheckCircle className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-slate-900 mb-1">Thank You!</h3>
        <p className="text-sm text-slate-500">We&apos;ll get back to you shortly about {societyName}.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1">
            <User className="h-3 w-3" /> Name *
          </label>
          <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your name" className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1">
            <Phone className="h-3 w-3" /> Phone *
          </label>
          <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 98765 43210" className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
        </div>
      </div>
      <div>
        <label className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1">
          <Mail className="h-3 w-3" /> Email
        </label>
        <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="you@email.com" className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-medium text-slate-500 mb-1 block">Interested In</label>
          <select value={form.interestedIn} onChange={(e) => setForm({ ...form, interestedIn: e.target.value })}
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
            <option>1 BHK</option>
            <option>2 BHK</option>
            <option>3 BHK</option>
            <option>4 BHK</option>
            <option>Shop / Commercial</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 mb-1 block">Budget</label>
          <select value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })}
            className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
            <option>Under 30 Lakh</option>
            <option>30-50 Lakh</option>
            <option>50-75 Lakh</option>
            <option>75L - 1 Cr</option>
            <option>1 - 2 Cr</option>
            <option>2 Cr+</option>
          </select>
        </div>
      </div>
      <div>
        <label className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1">
          <MessageSquare className="h-3 w-3" /> Message
        </label>
        <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="I'm interested in buying/renting here..." rows={3}
          className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none" />
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <button type="submit" disabled={submitting}
        className="w-full flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50">
        <Send className="h-4 w-4" />
        {submitting ? 'Sending...' : 'Get Details & Best Price'}
      </button>
    </form>
  );
}
