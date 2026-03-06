import React from 'react';

const DashboardSummary = ({ dashboardData }) => {
  if (!dashboardData) return null;

  const summaryCards = [
    {
      title: 'Actividad Hoy',
      items: [
        { label: 'Visitas', value: dashboardData.visits_today || 0, icon: '👥', color: 'blue' },
        { label: 'Premios', value: dashboardData.rewards_redeemed_today || 0, icon: '🎁', color: 'orange' }
      ]
    },
    {
      title: 'Actividad del Mes',
      items: [
        { label: 'Visitas', value: dashboardData.visits_month || 0, icon: '📊', color: 'green' },
        { label: 'Premios', value: dashboardData.rewards_redeemed_month || 0, icon: '🏆', color: 'purple' }
      ]
    },
    {
      title: 'Clientes',
      items: [
        { label: 'Recientes', value: dashboardData.recent_customers?.length || 0, icon: '👤', color: 'blue' },
        { label: 'Nuevos', value: dashboardData.new_customers_month?.length || 0, icon: '🆕', color: 'green' }
      ]
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {summaryCards.map((card, index) => (
        <div key={index} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 hover:shadow-xl transition-shadow">
          <h3 className="text-lg font-bold text-slate-800 mb-4">{card.title}</h3>
          <div className="space-y-3">
            {card.items.map((item, itemIndex) => (
              <div key={itemIndex} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-xl">{item.icon}</span>
                  <span className="text-slate-600 font-medium">{item.label}</span>
                </div>
                <span className={`text-2xl font-bold ${
                  item.color === 'blue' ? 'text-blue-600' :
                  item.color === 'green' ? 'text-green-600' :
                  item.color === 'orange' ? 'text-orange-600' :
                  item.color === 'purple' ? 'text-purple-600' : 'text-slate-600'
                }`}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default DashboardSummary;