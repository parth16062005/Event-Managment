// === FILE: App.jsx ===
import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import LandingPage from './LandingPage';
import AdminDashboard from './AdminDashboard';

export default function App() {
  const currentPath = window.location.pathname;
  const [events, setEvents] = useState([]);

  const fetchEvents = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/events');
      if (response.ok) {
        const data = await response.json();
        const formattedData = data.map(e => ({ ...e, id: e._id }));
        setEvents(formattedData);
      }
    } catch (error) {
      console.error("Failed to load events from database:", error);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  return (
    // Permanently dark background for all routes
    <div className="min-h-screen bg-[#05050f] text-[#f0eeff] font-sans selection:bg-indigo-500/30">
      <AnimatePresence mode="wait">
        {currentPath === '/' && <LandingPage key="landing" />}
        {currentPath === '/admin' && (
          <AdminDashboard 
            key="admin" 
            events={events} 
            refreshEvents={fetchEvents}
          />
        )}
      </AnimatePresence>
    </div>
  );
}