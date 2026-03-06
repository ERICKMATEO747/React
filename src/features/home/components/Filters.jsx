import React from 'react';

const Filters = ({ 
  filters, 
  setFilters, 
  showMunicipalityDropdown, 
  setShowMunicipalityDropdown,
  municipalitySearch,
  setMunicipalitySearch,
  filteredMunicipalities,
  allBusinesses,
  showCategoryDropdown,
  setShowCategoryDropdown,
  categorySearch,
  setCategorySearch
}) => {
  // Get business count per municipality
  const getBusinessCount = (municipio) => {
    return allBusinesses.filter(business => 
      (business.municipality || business.municipio) === municipio
    ).length;
  };

  // Get business count per category
  const getCategoryCount = (category) => {
    return allBusinesses.filter(business => business.category === category).length;
  };

  // Get unique categories
  const categories = [...new Set(allBusinesses.map(b => b.category))].filter(Boolean);
  
  // Filter categories based on search
  const filteredCategories = categories.filter(category =>
    category.toLowerCase().includes(categorySearch.toLowerCase())
  );

  return (
    <div className="mb-6 flex space-x-3 overflow-x-auto pb-2">
      {/* Municipality Filter */}
      <div className="relative flex-shrink-0">
        <button
          onClick={() => setShowMunicipalityDropdown(!showMunicipalityDropdown)}
          className={`flex items-center space-x-2 rounded-full px-4 py-3 shadow-md border transition-all ${
            filters.location 
              ? 'bg-gradient-to-r from-[#111a3b] to-[#1a2347] text-white border-[#111a3b] shadow-lg' 
              : 'bg-white text-slate-700 border-slate-100 hover:shadow-lg'
          }`}
        >
          <svg className={`w-4 h-4 ${filters.location ? 'text-white' : 'text-slate-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          </svg>
          <span className="text-sm font-medium">
            {filters.location || 'Todos los municipios'}
          </span>
          <svg className={`w-4 h-4 transition-transform ${showMunicipalityDropdown ? 'rotate-180' : ''} ${
            filters.location ? 'text-white' : 'text-slate-400'
          }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        

      </div>
      
      {/* Category Filter */}
      <div className="relative flex-shrink-0">
        <button
          onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
          className={`flex items-center space-x-2 rounded-full px-4 py-3 shadow-md border transition-all ${
            filters.type 
              ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white border-purple-500 shadow-lg' 
              : 'bg-white text-slate-700 border-slate-100 hover:shadow-lg'
          }`}
        >
          <svg className={`w-4 h-4 ${filters.type ? 'text-white' : 'text-slate-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          <span className="text-sm font-medium">
            {filters.type || 'Todas las categorías'}
          </span>
          <svg className={`w-4 h-4 transition-transform ${showCategoryDropdown ? 'rotate-180' : ''} ${
            filters.type ? 'text-white' : 'text-slate-400'
          }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        

      </div>
    </div>
  );
};

export default Filters;