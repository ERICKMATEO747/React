// Get business icon based on category
export const getBusinessIcon = (category) => {
  const icons = {
    'Restaurante': '🍽️',
    'Cafetería': '☕',
    'Ropa': '👕',
    'Librería': '📚',
    'Gimnasio': '💪',
    'Heladería': '🍦',
    'Farmacia': '💊',
    'Deportes': '⚽'
  };
  return icons[category] || '🏪';
};

// Generate stamp bar for visits
export const generateStampBar = (visitCount, maxStamps = 5) => {
  return Array.from({ length: maxStamps }, (_, index) => (
    <div
      key={index}
      className={`w-3 h-3 rounded-full transition-all duration-300 ${
        index < visitCount 
          ? 'bg-gradient-to-r from-gold-400 to-accent-500 shadow-sm' 
          : 'bg-slate-200 border border-slate-300'
      }`}
    />
  ));
};

// Normalize text by removing accents and converting to lowercase
export const normalizeText = (text) => {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove accents
    .replace(/[^a-z0-9\s]/g, '') // Remove special characters except spaces
    .replace(/\s+/g, ' ') // Normalize spaces
    .trim();
};

// Fuzzy search function with accent and case insensitive matching
export const fuzzyMatch = (text, search) => {
  if (!search || !text) return true;
  
  const normalizedText = normalizeText(text);
  const normalizedSearch = normalizeText(search);
  
  // Direct substring match
  if (normalizedText.includes(normalizedSearch)) {
    return true;
  }
  
  // Word-based partial matching
  const searchWords = normalizedSearch.split(' ').filter(word => word.length > 0);
  const textWords = normalizedText.split(' ');
  
  return searchWords.every(searchWord => 
    textWords.some(textWord => 
      textWord.includes(searchWord) || searchWord.includes(textWord)
    )
  );
};