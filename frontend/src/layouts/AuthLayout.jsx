import { Outlet } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

const AuthLayout = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-sky-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center bg-blue-950 text-sky-300 rounded-xl p-2.5 mb-3 shadow-sm">
            <Sparkles size={24} />
          </div>
          <h1 className="text-2xl font-bold text-blue-950">DockMind AI</h1>
          <p className="text-sm text-slate-600 mt-1">
            AI-Powered Document & Voice Knowledge Assistant
          </p>
        </div>
        <div className="bg-white border border-sky-100 rounded-2xl shadow-sm p-6 sm:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
