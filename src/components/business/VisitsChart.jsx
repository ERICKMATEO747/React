import React from 'react';

const VisitsChart = ({ data }) => {
  if (!data || Object.keys(data).length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
        <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
          <span className="mr-2">📊</span>
          Visitas por Día
        </h3>
        <div className="text-center py-12">
          <span className="text-6xl mb-4 block">📈</span>
          <p className="text-slate-500 font-medium">No hay datos disponibles</p>
          <p className="text-slate-400 text-sm mt-1">Las estadísticas aparecerán cuando haya visitas registradas</p>
        </div>
      </div>
    );
  }

  const entries = Object.entries(data).slice(-7); // Últimos 7 días
  const maxValue = Math.max(...entries.map(([, value]) => value));
  const chartHeight = 200;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 hover:shadow-xl transition-shadow duration-300">
      <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
        <span className="mr-2">📊</span>
        Visitas por Día (Últimos 7 días)
      </h3>
      
      <div className="relative">
        <div className="flex items-end justify-between h-48 mb-4">
          {entries.map(([date, visits], index) => {
            const height = maxValue > 0 ? (visits / maxValue) * chartHeight : 0;
            const dateObj = new Date(date);
            const dayName = dateObj.toLocaleDateString('es-ES', { weekday: 'short' });
            
            return (
              <div key={date} className="flex flex-col items-center flex-1 mx-1">
                <div className="relative group">
                  <div
                    className="bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-xl transition-all duration-500 hover:from-blue-600 hover:to-blue-500 min-h-[4px] w-10 shadow-lg hover:shadow-xl transform hover:scale-105"
                    style={{ 
                      height: `${height}px`,
                      animationDelay: `${index * 100}ms`
                    }}
                  />
                  {/* Enhanced Tooltip */}
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-3 px-3 py-2 bg-slate-800 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 whitespace-nowrap shadow-xl">
                    <div className="font-semibold">{visits} visitas</div>
                    <div className="text-xs text-slate-300">{dateObj.toLocaleDateString('es-ES')}</div>
                    {/* Arrow */}
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-800"></div>
                  </div>
                </div>
                <div className="mt-3 text-xs text-slate-600 text-center">
                  <div className="font-semibold text-slate-700">{dayName}</div>
                  <div className="text-slate-400 mt-1">
                    {dateObj.getDate()}/{dateObj.getMonth() + 1}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Enhanced Y-axis labels */}
        <div className="absolute left-0 top-0 h-48 flex flex-col justify-between text-xs text-slate-400 -ml-10">
          <span className="bg-white px-1 font-medium">{maxValue}</span>
          <span className="bg-white px-1 font-medium">{Math.floor(maxValue / 2)}</span>
          <span className="bg-white px-1 font-medium">0</span>
        </div>
        
        {/* Grid lines */}
        <div className="absolute inset-0 h-48">
          <div className="h-full flex flex-col justify-between">
            <div className="border-t border-slate-100"></div>
            <div className="border-t border-slate-100"></div>
            <div className="border-t border-slate-200"></div>
          </div>
        </div>
      </div>
      
      {/* Enhanced Legend */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
        <div className="flex items-center space-x-4">
          <div className="flex items-center">
            <div className="w-4 h-4 bg-gradient-to-t from-blue-500 to-blue-400 rounded-full mr-2 shadow-sm"></div>
            <span className="text-sm font-medium text-slate-700">Visitas diarias</span>
          </div>
        </div>
        <div className="text-sm text-slate-500">
          Total: {entries.reduce((sum, [, visits]) => sum + visits, 0)} visitas
        </div>
      </div>
    </div>
  );
};

export default VisitsChart;