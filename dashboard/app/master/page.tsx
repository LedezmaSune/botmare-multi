'use client';

import React, { useEffect, useState } from 'react';

interface BotInstance {
    id: string;
    status: string;
    memory: number;
    cpu: number;
    port: number;
    tunnelUrl?: string;
}

interface User {
    username: string;
    role: string;
}

export default function MasterDashboard() {
    const [bots, setBots] = useState<BotInstance[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [apiKey, setApiKey] = useState<string>('');
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [activeTab, setActiveTab] = useState<'bots' | 'users'>('bots');
    const [showCredModal, setShowCredModal] = useState<string | null>(null);
    const [newCreds, setNewCreds] = useState({ user: '', pass: '' });

    const CONTROLLER_URL = typeof window !== 'undefined' ? `${window.location.origin}/api` : 'http://localhost:9000/api';

    useEffect(() => {
        const savedKey = localStorage.getItem('master_api_key');
        if (savedKey) {
            setApiKey(savedKey);
            checkAuth(savedKey);
        } else {
            setLoading(false);
        }
    }, []);

    const checkAuth = async (key: string) => {
        try {
            const res = await fetch(`${CONTROLLER_URL}/bots`, {
                headers: { 'x-api-key': key }
            });
            if (res.ok) {
                setIsAuthenticated(true);
                localStorage.setItem('master_api_key', key);
                fetchData(key);
            } else {
                localStorage.removeItem('master_api_key');
                setIsAuthenticated(false);
            }
        } catch (e) {
            setIsAuthenticated(false);
        } finally {
            setLoading(false);
        }
    };

    const fetchData = async (key: string) => {
        try {
            const [botRes, userRes] = await Promise.all([
                fetch(`${CONTROLLER_URL}/bots`, { headers: { 'x-api-key': key } }),
                fetch(`${CONTROLLER_URL}/users`, { headers: { 'x-api-key': key } })
            ]);
            const botData = await botRes.json();
            const userData = await userRes.json();
            if (botData.success) setBots(botData.bots);
            if (userData.success) setUsers(userData.users);
        } catch (err) {
            console.error(err);
        }
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        checkAuth(apiKey);
    };

    const handleAction = async (botId: string, action: string) => {
        await fetch(`${CONTROLLER_URL}/bots/${botId}/${action}`, {
            method: 'POST',
            headers: { 'x-api-key': apiKey }
        });
        fetchData(apiKey);
    };

    const updateCredentials = async () => {
        if (!showCredModal) return;
        const res = await fetch(`${CONTROLLER_URL}/bots/${showCredModal}/credentials`, {
            method: 'POST',
            headers: { 
                'x-api-key': apiKey,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username: newCreds.user, password: newCreds.pass })
        });
        if (res.ok) {
            alert('Credenciales actualizadas. El bot se está reiniciando.');
            setShowCredModal(null);
        }
    };

    if (loading) return <div className="p-20 text-center text-white">Cargando Sistema...</div>;

    if (!isAuthenticated) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-black">
                <form onSubmit={handleLogin} className="bg-zinc-900 p-10 rounded-3xl border border-zinc-800 shadow-2xl w-full max-w-md">
                    <h1 className="text-3xl font-black text-white mb-6 text-center">MASTER ACCESS</h1>
                    <input 
                        type="password" 
                        placeholder="Master API Key" 
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        className="w-full bg-black border border-zinc-700 p-4 rounded-xl text-white mb-4 focus:border-purple-500 outline-none transition-all"
                    />
                    <button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-pink-600 p-4 rounded-xl font-bold text-white hover:scale-[1.02] transition-transform">
                        ENTRAR AL SISTEMA
                    </button>
                </form>
            </div>
        );
    }

    return (
        <div className="p-10 min-h-screen bg-black text-white">
            <header className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
                <div>
                    <h1 className="text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
                        ADMIN PANEL
                    </h1>
                    <p className="text-zinc-500">Gestión de Instancias y Usuarios</p>
                </div>
                <div className="flex gap-2 bg-zinc-900 p-1 rounded-2xl border border-zinc-800">
                    <button 
                        onClick={() => setActiveTab('bots')}
                        className={`px-6 py-2 rounded-xl font-bold transition-all ${activeTab === 'bots' ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white'}`}
                    >
                        INSTANCIAS
                    </button>
                    <button 
                        onClick={() => setActiveTab('users')}
                        className={`px-6 py-2 rounded-xl font-bold transition-all ${activeTab === 'users' ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white'}`}
                    >
                        USUARIOS
                    </button>
                </div>
            </header>

            {activeTab === 'bots' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {bots.map(bot => (
                        <div key={bot.id} className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl hover:border-purple-500/50 transition-all flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start mb-6">
                                    <h2 className="text-xl font-bold uppercase">{bot.id}</h2>
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${bot.status === 'online' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                                        {bot.status}
                                    </span>
                                </div>
                                <div className="text-sm text-zinc-400 mb-6 space-y-2">
                                    <div className="flex justify-between"><span>Puerto:</span> <span className="text-white font-mono">{bot.port}</span></div>
                                    <div className="flex justify-between"><span>RAM:</span> <span className="text-white">{(bot.memory/1024/1024).toFixed(1)}MB</span></div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="grid grid-cols-2 gap-2">
                                    <button 
                                        onClick={() => handleAction(bot.id, bot.status === 'online' ? 'stop' : 'start')}
                                        className={`p-2 rounded-xl text-xs font-bold ${bot.status === 'online' ? 'bg-zinc-800 text-red-400' : 'bg-green-600 text-white'}`}
                                    >
                                        {bot.status === 'online' ? 'DETENER' : 'INICIAR'}
                                    </button>
                                    <button 
                                        onClick={() => setShowCredModal(bot.id)}
                                        className="p-2 rounded-xl text-xs font-bold bg-zinc-800 text-purple-400 border border-purple-500/20"
                                    >
                                        ACCESOS
                                    </button>
                                </div>
                                
                                {bot.tunnelUrl && (
                                    <a 
                                        href={bot.tunnelUrl} 
                                        target="_blank" 
                                        className="block text-center p-3 rounded-xl text-[10px] font-black bg-blue-600/20 text-blue-400 border border-blue-500/30 hover:bg-blue-600 hover:text-white transition-all uppercase"
                                    >
                                        🔗 LINK EXTERNO (TUNNEL)
                                    </a>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-zinc-800/50 text-zinc-500 text-xs font-black uppercase">
                            <tr>
                                <th className="p-4">Usuario</th>
                                <th className="p-4">Rol</th>
                                <th className="p-4 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u.username} className="border-t border-zinc-800 hover:bg-zinc-800/30">
                                    <td className="p-4 font-bold">{u.username}</td>
                                    <td className="p-4"><span className="px-2 py-1 bg-zinc-800 rounded-md text-[10px] font-bold text-zinc-400 uppercase">{u.role}</span></td>
                                    <td className="p-4 text-right">
                                        <button className="text-red-500 text-xs font-bold hover:underline">Eliminar</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal de Credenciales */}
            {showCredModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6 z-50">
                    <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl w-full max-w-sm shadow-2xl">
                        <h2 className="text-xl font-bold mb-6">Accesos: {showCredModal}</h2>
                        <input 
                            placeholder="Usuario del Bot" 
                            className="w-full bg-black border border-zinc-800 p-4 rounded-xl text-white mb-3 outline-none focus:border-purple-500"
                            value={newCreds.user}
                            onChange={e => setNewCreds({...newCreds, user: e.target.value})}
                        />
                        <input 
                            type="password" 
                            placeholder="Contraseña del Bot" 
                            className="w-full bg-black border border-zinc-800 p-4 rounded-xl text-white mb-6 outline-none focus:border-purple-500"
                            value={newCreds.pass}
                            onChange={e => setNewCreds({...newCreds, pass: e.target.value})}
                        />
                        <div className="flex gap-2">
                            <button onClick={() => setShowCredModal(null)} className="flex-1 p-4 bg-zinc-800 rounded-xl font-bold text-xs">CANCELAR</button>
                            <button onClick={updateCredentials} className="flex-1 p-4 bg-purple-600 rounded-xl font-bold text-xs text-white">GUARDAR</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
