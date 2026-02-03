import React, { useState, useEffect, useCallback } from 'react';
import { OzonCredentials, OzonPosting } from './types';
import { fetchOrders } from './services/ozonService';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Settings from './components/Settings';
import { Menu } from 'lucide-react';

const App: React.FC = () => {
  const [credentials, setCredentials] = useState<OzonCredentials | null>(null);
  const [currentView, setCurrentView] = useState<'dashboard' | 'settings'>('dashboard');
  const [orders, setOrders] = useState<OzonPosting[]>([]);
  const [loading, setLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Initial load checks localStorage
  useEffect(() => {
    const savedCreds = localStorage.getItem('ozon_creds');
    if (savedCreds) {
      setCredentials(JSON.parse(savedCreds));
    } else {
      setCurrentView('settings');
    }
  }, []);

  const loadData = useCallback(async (creds: OzonCredentials) => {
    setLoading(true);
    try {
      const data = await fetchOrders(creds);
      setOrders(data);
    } catch (error) {
      console.error("Failed to load orders", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch data when credentials change or are loaded
  useEffect(() => {
    if (credentials && currentView === 'dashboard') {
      loadData(credentials);
    }
  }, [credentials, currentView, loadData]);

  const handleSaveSettings = (creds: OzonCredentials) => {
    setCredentials(creds);
    localStorage.setItem('ozon_creds', JSON.stringify(creds));
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('ozon_creds');
    setCredentials(null);
    setOrders([]);
    setCurrentView('settings');
  };

  // If no credentials and trying to view dashboard, force settings
  if (!credentials && currentView === 'dashboard') {
     // Intentionally just render the settings view wrapper or logic here
     // But strictly, we can just switch the render output below
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full bg-white border-b border-slate-200 z-30 px-4 py-3 flex items-center justify-between shadow-sm">
        <span className="font-bold text-slate-800">Ozon助手</span>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 bg-slate-100 rounded-md">
           <Menu size={20} className="text-slate-600"/>
        </button>
      </div>

      {/* Sidebar (Desktop + Mobile) */}
      <div className={`md:block ${mobileMenuOpen ? 'block' : 'hidden'} fixed inset-0 z-40 md:static md:z-0 bg-slate-900/50 md:bg-transparent`}>
         <div className="md:hidden absolute right-4 top-4 text-white" onClick={() => setMobileMenuOpen(false)}>X</div>
         <Sidebar 
            currentView={currentView} 
            onChangeView={(view) => {
                setCurrentView(view);
                setMobileMenuOpen(false);
            }} 
            onLogout={handleLogout} 
         />
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 mt-14 md:mt-0 transition-all">
        {/* Dynamic Header based on View */}
        <header className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800">
                {currentView === 'dashboard' ? '销售概览' : '配置中心'}
            </h1>
            <p className="text-slate-500 mt-1">
                {currentView === 'dashboard' ? `欢迎回来，今日数据已更新` : '管理您的 API 密钥和通知设置'}
            </p>
        </header>

        {!credentials && currentView === 'dashboard' ? (
           <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl shadow-sm border border-slate-200">
             <h2 className="text-xl font-semibold text-slate-800 mb-2">尚未配置 API</h2>
             <p className="text-slate-500 mb-6">请先配置 Ozon Client ID 和 API Key 以查看数据。</p>
             <button 
               onClick={() => setCurrentView('settings')}
               className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
             >
               去配置
             </button>
           </div>
        ) : (
            currentView === 'dashboard' ? (
                <Dashboard orders={orders} loading={loading} />
            ) : (
                <Settings 
                    onSave={handleSaveSettings} 
                    initialCreds={credentials || { clientId: '', apiKey: '' }} 
                />
            )
        )}
      </main>
    </div>
  );
};

export default App;
