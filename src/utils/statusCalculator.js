export const calculateStatus = (endDate) => {
  const today = new Date();
  const end = new Date(endDate);
  const daysLeft = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
  
  if (daysLeft < 0) return 'red';
  if (daysLeft >= 0 && daysLeft <= 15) return 'red';
  if (daysLeft >= 16 && daysLeft <= 30) return 'yellow';
  if (daysLeft >= 31 && daysLeft <= 60) return 'green';
  return 'gray';
};

export const getStatusColor = (status) => {
  const colors = {
    red: 'bg-red-100 text-red-800 border-red-300',
    yellow: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    green: 'bg-green-100 text-green-800 border-green-300',
    gray: 'bg-gray-100 text-gray-800 border-gray-300',
  };
  return colors[status] || colors.gray;
};

export const getStatusEmoji = (status) => {
  const emojis = {
    red: '🔴',
    yellow: '🟡',
    green: '🟢',
    gray: '⚪',
  };
  return emojis[status] || '⚪';
};

export const getStatusLabel = (status) => {
  const labels = {
    red: 'Critical',
    yellow: 'Urgent',
    green: 'Early Warning',
    gray: 'Safe',
  };
  return labels[status] || 'Unknown';
};

export const getDaysRemaining = (endDate) => {
  const today = new Date();
  const end = new Date(endDate);
  return Math.ceil((end - today) / (1000 * 60 * 60 * 24));
};
