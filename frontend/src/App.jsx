import React from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import CourseHub from './pages/CourseHub';
import { LayoutDashboard, BookOpen } from 'lucide-react';

function NavLink({ to, icon: Icon, children }) {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link 
      to={to} 
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
    >
      <Icon size={20} />
      {children}
    </Link>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-800">
        <aside className="w-64 bg-white border-r border-slate-200 shadow-sm flex flex-col z-10">
          <div className="h-16 flex items-center px-6 border-b border-indigo-100">
             <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center mr-3">
                 <span className="text-white font-bold text-lg">E</span>
             </div>
            <h1 className="text-xl font-bold text-slate-800">Metrics</h1>
          </div>
          <nav className="flex-1 px-4 py-6 space-y-2">
            <NavLink to="/" icon={LayoutDashboard}>Student Directory</NavLink>
            <NavLink to="/courses" icon={BookOpen}>Course Management</NavLink>
          </nav>
        </aside>
        <main className="flex-1 overflow-y-auto relative">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/courses" element={<CourseHub />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
