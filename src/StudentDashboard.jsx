// === FILE: StudentDashboard.jsx ===
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar as CalendarIcon, MapPin, CheckCircle, Ticket, X } from 'lucide-react';
import { TopNav, EventCalendar } from './AdminDashboard';

export default function StudentDashboard({ events, onLogout }) {
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null); 
  
  // Expanded Form State
  const [formData, setFormData] = useState({ 
    name: '', studentId: '', email: '', phone: '', branch: '', year: '1st Year' 
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitRegistration = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Send data to the MongoDB backend
    try {
      const response = await fetch('http://localhost:5000/api/register-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: selectedEvent.id,
          eventTitle: selectedEvent.title,
          studentName: formData.name,
          studentId: formData.studentId,
          email: formData.email,
          phone: formData.phone,
          branch: formData.branch,
          year: formData.year
        })
      });

      if (response.ok) {
        // Success! Update UI
        setRegisteredEvents([...registeredEvents, selectedEvent.id]);
        setSelectedEvent(null); 
        setFormData({ name: '', studentId: '', email: '', phone: '', branch: '', year: '1st Year' });
        alert("Registration Successful! Data saved to MongoDB.");
      } else {
        alert("Something went wrong. Please try again.");
      }
    } catch (error) {
      console.error("Error connecting to backend:", error);
      alert("Failed to connect to server. Is Node.js running?");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-screen bg-slate-50 pb-20 relative">
      <TopNav role="Student" onLogout={onLogout} />
      
      <div className="max-w-7xl mx-auto px-6 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Left Column */}
        <div className="lg:col-span-1 space-y-8">
          <motion.div initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="bg-gradient-to-br from-fuchsia-600 to-rose-500 text-white p-8 rounded-[2rem] shadow-xl shadow-rose-200">
            <h3 className="font-bold opacity-80 uppercase tracking-widest text-xs mb-2">My Tickets</h3>
            <div className="text-6xl font-black">{registeredEvents.length}</div>
          </motion.div>
          <EventCalendar events={events} /> 
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2">
          <div className="mb-8">
            <h2 className="text-3xl font-black text-slate-900">Upcoming Events</h2>
            <p className="text-slate-500 font-medium mt-1">Discover and register for campus activities.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.length === 0 && <p className="col-span-2 text-slate-400 font-bold">No upcoming events right now. Check back later!</p>}
            <AnimatePresence>
              {events.map((event, index) => {
                const isRegistered = registeredEvents.includes(event.id);
                return (
                  <motion.div 
                    key={event.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1, transition: { delay: index * 0.1 } }}
                    className={`bg-white p-6 rounded-[2rem] border-2 transition-all ${isRegistered ? 'border-indigo-500 shadow-xl shadow-indigo-100' : 'border-slate-100 hover:border-indigo-200 shadow-sm'}`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest ${event.price === 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                        {event.price === 0 ? 'Free' : `₹${event.price}`}
                      </div>
                      {isRegistered && <CheckCircle className="text-indigo-600" size={24} />}
                    </div>
                    
                    <h3 className="text-2xl font-black text-slate-900 mb-4">{event.title}</h3>
                    
                    <div className="space-y-3 mb-6 bg-slate-50 p-4 rounded-xl">
                      <div className="flex items-center gap-3 text-slate-600 font-bold text-sm">
                        <CalendarIcon size={16} className="text-indigo-500"/> {event.date}
                      </div>
                      <div className="flex items-center gap-3 text-slate-600 font-bold text-sm">
                        <MapPin size={16} className="text-indigo-500"/> {event.location}
                      </div>
                    </div>

                    <motion.button 
                      whileHover={!isRegistered ? { scale: 1.02 } : {}} whileTap={!isRegistered ? { scale: 0.98 } : {}}
                      onClick={() => !isRegistered && setSelectedEvent(event)} disabled={isRegistered}
                      className={`w-full py-4 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-colors ${
                        isRegistered ? 'bg-indigo-50 text-indigo-600 cursor-not-allowed' : 'bg-slate-900 text-white shadow-lg shadow-slate-300 hover:bg-indigo-600'
                      }`}
                    >
                      {isRegistered ? 'Applied Successfully' : <><Ticket size={18}/> Apply Now</>}
                    </motion.button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* --- EXPANDED REGISTRATION MODAL --- */}
      <AnimatePresence>
        {selectedEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-2xl w-full max-w-lg relative my-8">
              <button onClick={() => setSelectedEvent(null)} className="absolute top-6 right-6 text-slate-400 hover:text-slate-900 bg-slate-100 p-2 rounded-full transition-colors"><X size={20} /></button>
              
              <div className="mb-6 mt-2">
                <div className="text-indigo-600 font-black text-xs tracking-widest uppercase mb-1">Apply For Event</div>
                <h2 className="text-2xl font-black text-slate-900 leading-tight">{selectedEvent.title}</h2>
              </div>
              
              <form onSubmit={submitRegistration} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-xs font-bold text-slate-500 ml-1">Full Name</label>
                    <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium mt-1" />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-xs font-bold text-slate-500 ml-1">Student ID</label>
                    <input type="text" required value={formData.studentId} onChange={e => setFormData({...formData, studentId: e.target.value})} className="w-full bg-slate-50 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium mt-1" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-xs font-bold text-slate-500 ml-1">University Email</label>
                    <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-slate-50 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium mt-1" />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-xs font-bold text-slate-500 ml-1">Phone Number</label>
                    <input type="tel" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-slate-50 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium mt-1" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-xs font-bold text-slate-500 ml-1">Branch/Major</label>
                    <input type="text" placeholder="e.g. Computer Science" required value={formData.branch} onChange={e => setFormData({...formData, branch: e.target.value})} className="w-full bg-slate-50 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium mt-1" />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="text-xs font-bold text-slate-500 ml-1">Year of Study</label>
                    <select value={formData.year} onChange={e => setFormData({...formData, year: e.target.value})} className="w-full bg-slate-50 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium mt-1">
                      <option>1st Year</option>
                      <option>2nd Year</option>
                      <option>3rd Year</option>
                      <option>4th Year</option>
                      <option>Masters</option>
                    </select>
                  </div>
                </div>

                <button type="submit" disabled={isSubmitting} className="w-full bg-indigo-600 text-white p-4 rounded-xl font-black shadow-lg hover:bg-indigo-700 mt-6 disabled:opacity-50 transition-colors">
                  {isSubmitting ? 'Processing...' : 'Confirm Registration'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}