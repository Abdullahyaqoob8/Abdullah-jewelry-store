'use client';

import React, { useEffect, useState } from 'react';
import AdminSidebar from '@/components/AdminSidebar';
import { ClipboardList, UserCheck, MessageSquare } from 'lucide-react';

interface IAudit {
  _id: string;
  username: string;
  email: string;
  update_status: string;
  registration_time: string;
}

interface IContactMessage {
  _id: string;
  name: string;
  city: string;
  email: string;
  message: string;
  dateReceived: string;
}

export default function AdminAudits() {
  const [audits, setAudits] = useState<IAudit[]>([]);
  const [messages, setMessages] = useState<IContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAudits = async () => {
    try {
      const res = await fetch('/api/admin/audits');
      const data = await res.json();
      if (res.ok) {
        setAudits(data.registrationAudits || []);
        setMessages(data.contactMessages || []);
      }
    } catch (e) {
      console.error('Error fetching audit logs', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAudits();
  }, []);

  return (
    <div className="min-h-screen flex bg-[#050507]">
      <AdminSidebar />
      <main className="flex-1 p-8 md:p-12 overflow-y-auto max-w-7xl">
        <div className="mb-10">
          <h1 className="text-3xl font-serif font-bold text-gold-gradient tracking-wide">
            Audit Logs &amp; Messages
          </h1>
          <p className="text-gray-500 text-sm mt-1">Review system database triggers, registration history, and messages</p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block h-8 w-8 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
            <p className="text-gray-500 mt-4 text-sm tracking-wider">Loading system logs...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* User Registration Audits (simulating MySQL trigger log) */}
            <div className="glass-gold rounded-xl overflow-hidden flex flex-col">
              <div className="p-5 border-b border-white/5 flex items-center space-x-2">
                <UserCheck className="h-5 w-5 text-gold" />
                <h3 className="text-base font-serif font-bold text-white tracking-wide">
                  Registration Triggers (Audit Log)
                </h3>
              </div>
              <div className="flex-1 overflow-y-auto max-h-[600px] p-5 space-y-4 divide-y divide-white/5">
                {audits.map((audit) => (
                  <div key={audit._id} className="pt-3 first:pt-0 space-y-1">
                    <div className="flex justify-between items-start">
                      <span className="font-semibold text-white">{audit.username}</span>
                      <span className="text-[10px] text-gray-500 font-mono">
                        {new Date(audit.registration_time).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 font-mono">{audit.email}</p>
                    <div className="flex items-center space-x-1.5 text-[11px] text-gold/80 bg-gold/5 px-2 py-0.5 rounded border border-gold/10 w-fit">
                      <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
                      <span>{audit.update_status}</span>
                    </div>
                  </div>
                ))}
                {audits.length === 0 && (
                  <p className="text-center py-10 text-xs text-gray-500">No registration audits logged yet.</p>
                )}
              </div>
            </div>

            {/* Customer Contact Messages */}
            <div className="glass-gold rounded-xl overflow-hidden flex flex-col">
              <div className="p-5 border-b border-white/5 flex items-center space-x-2">
                <MessageSquare className="h-5 w-5 text-gold" />
                <h3 className="text-base font-serif font-bold text-white tracking-wide">
                  Customer Submissions
                </h3>
              </div>
              <div className="flex-1 overflow-y-auto max-h-[600px] p-5 space-y-4 divide-y divide-white/5">
                {messages.map((msg) => (
                  <div key={msg._id} className="pt-3 first:pt-0 space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-semibold text-white">{msg.name}</span>
                        <span className="text-xs text-gray-500 ml-2">({msg.city})</span>
                      </div>
                      <span className="text-[10px] text-gray-500 font-mono">
                        {new Date(msg.dateReceived).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 font-mono">{msg.email}</p>
                    <div className="bg-black/30 border border-white/5 rounded p-3 text-xs text-gray-300 italic leading-relaxed">
                      &ldquo;{msg.message}&rdquo;
                    </div>
                  </div>
                ))}
                {messages.length === 0 && (
                  <p className="text-center py-10 text-xs text-gray-500">No contact submissions found.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
