"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Calendar, Clock, Send, MapPin, Phone } from "lucide-react";
import SocialIcon from "@/components/shared/SocialIcon";

interface ContactProps {
  email: string;
  phone: string;
  location: string;
  availability: string;
  bookingUrl: string;
  links: { id: string; label: string; url: string; description?: string }[];
}

const cardClass =
  "group flex items-center gap-4 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-brand-300 dark:hover:border-brand-600 hover:shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";
const inputClass =
  "w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-colors";
const labelClass = "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2";

/**
 * Static contact options. The form needs no backend: it composes a `mailto:` message in the
 * visitor's own mail client. To use a hosted form service (Netlify Forms, Formspree, …) later,
 * replace `handleSubmit` — nothing else on the site depends on it.
 */
export default function Contact({ email, phone, location, availability, bookingUrl, links }: ContactProps) {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = form.subject.trim() || `Enquiry from ${form.name}`;
    const body = `${form.message}\n\n— ${form.name} (${form.email})`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
  };

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((s) => ({ ...s, [key]: e.target.value }));

  return (
    <section id="contact" aria-labelledby="contact-heading" className="py-24 section-padding">
      <div className="section-container">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Left: contact options */}
          <motion.div initial={{ opacity: 0, x: -32 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }}>
            <p className="text-sm font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-widest mb-4">Connect</p>
            <h1 id="contact-heading" className="heading-lg text-slate-900 dark:text-white mb-4">
              Let&apos;s talk about your <span className="gradient-text">next challenge</span>
            </h1>
            <p className="body-lg mb-8">
              Whether you have an architecture challenge, want a second opinion on a technology decision, or are exploring a consulting engagement — I&apos;d love to hear from you.
            </p>

            <ul className="space-y-4 mb-8">
              {email && (
                <li>
                  <a href={`mailto:${email}`} className={cardClass}>
                    <span className="p-2.5 bg-brand-50 dark:bg-brand-950/50 rounded-lg text-brand-600 dark:text-brand-400">
                      <Mail className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Email</span>
                      <span className="block font-medium text-slate-900 dark:text-white text-sm group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">{email}</span>
                    </span>
                  </a>
                </li>
              )}
              {bookingUrl && (
                <li>
                  <a href={bookingUrl} target="_blank" rel="noopener noreferrer" className={cardClass}>
                    <span className="p-2.5 bg-accent-50 dark:bg-accent-950/50 rounded-lg text-accent-600 dark:text-accent-400">
                      <Calendar className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">Book a call</span>
                      <span className="block font-medium text-slate-900 dark:text-white text-sm group-hover:text-accent-600 dark:group-hover:text-accent-400 transition-colors">Schedule an intro call</span>
                    </span>
                  </a>
                </li>
              )}
              {links.map((l) => (
                <li key={l.id}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className={cardClass}>
                    <span className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-300">
                      <SocialIcon id={l.id} />
                    </span>
                    <span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">{l.label}</span>
                      <span className="block font-medium text-slate-900 dark:text-white text-sm group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                        {l.description ?? l.url}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4">
              {availability && (
                <p className="flex items-start gap-2">
                  <Clock className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{availability}</span>
                </p>
              )}
              {location && (
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{location}</span>
                </p>
              )}
              {phone && (
                <p className="flex items-start gap-2">
                  <Phone className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <a href={`tel:${phone.replace(/\s+/g, "")}`} className="hover:underline">
                    {phone}
                  </a>
                </p>
              )}
            </div>
          </motion.div>

          {/* Right: form */}
          {email && (
            <motion.div initial={{ opacity: 0, x: 32 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.55, delay: 0.1 }}>
              <form
                onSubmit={handleSubmit}
                aria-labelledby="contact-form-heading"
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm space-y-5"
              >
                <h2 id="contact-form-heading" className="font-semibold text-slate-900 dark:text-white mb-6">
                  Send a Message
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="contact-name" className={labelClass}>
                      Your name <span aria-hidden="true">*</span>
                    </label>
                    <input id="contact-name" name="name" type="text" required autoComplete="name" value={form.name} onChange={set("name")} placeholder="Jane Smith" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className={labelClass}>
                      Your email <span aria-hidden="true">*</span>
                    </label>
                    <input id="contact-email" name="email" type="email" required autoComplete="email" value={form.email} onChange={set("email")} placeholder="jane@company.com" className={inputClass} />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className={labelClass}>
                    Subject
                  </label>
                  <input id="contact-subject" name="subject" type="text" value={form.subject} onChange={set("subject")} placeholder="Architecture review" className={inputClass} />
                </div>

                <div>
                  <label htmlFor="contact-message" className={labelClass}>
                    Message <span aria-hidden="true">*</span>
                  </label>
                  <textarea id="contact-message" name="message" required rows={5} value={form.message} onChange={set("message")} placeholder="Tell me about your project or question…" className={`${inputClass} resize-none`} />
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl transition-all duration-200 shadow-sm hover:shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 active:scale-[0.98]"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  {submitted ? "Opening your email app…" : "Send Message"}
                </button>

                <p className="text-xs text-center text-slate-500 dark:text-slate-400">
                  This opens your email app with the message pre-filled. You can also write to {email} directly.
                </p>
              </form>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
