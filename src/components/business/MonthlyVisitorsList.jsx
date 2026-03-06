import React, { useState, useMemo } from 'react';

const MonthlyVisitorsList = ({ visitors = [], newCustomers = [], onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('recent');

  // Filter and sort recent visitors
  const filteredRecentVisitors = useMemo(() => {
    let filtered = visitors.filter(visitor => 
      visitor.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visitor.municipio?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Sort by most recent visits first
    return filtered.sort((a, b) => new Date(b.last_visit) - new Date(a.last_visit));
  }, [visitors, searchTerm]);

  // Filter and sort new customers
  const filteredNewCustomers = useMemo(() => {
    let filtered = newCustomers.filter(customer => 
      customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.municipio?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Sort by most recent first visits
    return filtered.sort((a, b) => new Date(b.first_visit_date) - new Date(a.first_visit_date));
  }, [newCustomers, searchTerm]);

  const currentList = activeTab === 'recent' ? filteredRecentVisitors : filteredNewCustomers;
  const totalCount = activeTab === 'recent' ? visitors.length : newCustomers.length;

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'Hoy';
    if (diffDays === 2) return 'Ayer';
    if (diffDays <= 7) return `Hace ${diffDays - 1} días`;
    
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit'
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-100">
      {/* Header */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-slate-800 flex items-center">
            <span className="mr-2">👥</span>
            Actividad de Clientes
          </h3>
          <button
            onClick={onRefresh}
            className="text-slate-500 hover:text-slate-700 p-2 rounded-lg hover:bg-slate-100 transition-colors"
            title="Actualizar lista"
          >
            <span className="text-lg">🔄</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex bg-slate-100 rounded-xl p-1 mb-4">
          <button
            onClick={() => setActiveTab('recent')}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all text-sm ${
              activeTab === 'recent'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Visitas Recientes ({visitors.length})
          </button>
          <button
            onClick={() => setActiveTab('new')}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all text-sm ${
              activeTab === 'new'
                ? 'bg-white text-green-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-800'
            }`}
          >
            Nuevos del Mes ({newCustomers.length})
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-slate-400">🔍</span>
          </div>
          <input
            type="text"
            placeholder="Buscar por nombre, teléfono o municipio..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>
      </div>

      {/* Visitors List */}
      <div className="max-h-96 overflow-y-auto">
        {currentList.length === 0 ? (
          <div className="p-8 text-center">
            {searchTerm ? (
              <div>
                <span className="text-4xl mb-4 block">🔍</span>
                <p className="text-slate-500 font-medium">No se encontraron clientes</p>
                <p className="text-slate-400 text-sm mt-1">Intenta con otro término de búsqueda</p>
              </div>
            ) : (
              <div>
                <span className="text-4xl mb-4 block">{activeTab === 'recent' ? '📅' : '🆕'}</span>
                <p className="text-slate-500 font-medium">
                  {activeTab === 'recent' ? 'No hay visitas recientes' : 'No hay clientes nuevos este mes'}
                </p>
                <p className="text-slate-400 text-sm mt-1">
                  {activeTab === 'recent' 
                    ? 'Las visitas recientes aparecerán aquí' 
                    : 'Los nuevos clientes del mes aparecerán aquí'
                  }
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {currentList.map((item, index) => {
              const isRecent = activeTab === 'recent';
              const displayDate = isRecent ? item.last_visit : item.first_visit_date;
              
              return (
                <div 
                  key={`${item.user_id}-${index}`}
                  className="p-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          isRecent 
                            ? 'bg-gradient-to-br from-blue-100 to-blue-200' 
                            : 'bg-gradient-to-br from-green-100 to-green-200'
                        }`}>
                          <span className={`font-semibold text-sm ${
                            isRecent ? 'text-blue-600' : 'text-green-600'
                          }`}>
                            {item.name?.charAt(0)?.toUpperCase() || '?'}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-semibold text-slate-800">{item.name || 'Cliente'}</h4>
                            {!isRecent && (
                              <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium">
                                NUEVO
                              </span>
                            )}
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-slate-600">
                            <span className="flex items-center">
                              <span className="mr-1">📍</span>
                              {item.municipio || 'No especificado'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right ml-4">
                      <p className="text-sm font-medium text-slate-700">
                        {formatDate(displayDate)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {isRecent ? 'Última visita' : 'Primera visita'}
                      </p>
                      <p className="text-xs text-slate-400">
                        {new Date(displayDate).toLocaleTimeString('es-ES', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer with count */}
      {currentList.length > 0 && (
        <div className="p-4 bg-slate-50 border-t border-slate-100 rounded-b-2xl">
          <p className="text-center text-sm text-slate-600">
            {searchTerm ? (
              <>Mostrando {currentList.length} de {totalCount} clientes</>
            ) : (
              <>{totalCount} {activeTab === 'recent' 
                ? (totalCount === 1 ? 'visita reciente' : 'visitas recientes')
                : (totalCount === 1 ? 'cliente nuevo' : 'clientes nuevos')
              }</>
            )}
          </p>
        </div>
      )}
    </div>
  );
};

export default MonthlyVisitorsList;