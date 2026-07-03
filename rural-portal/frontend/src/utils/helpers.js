// src/utils/helpers.js

export const INDIA_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh',
  'Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka',
  'Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram',
  'Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu',
  'Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal',
  'Delhi','Jammu & Kashmir','Ladakh','Chandigarh','Puducherry',
];

export const CAT_EMOJI = {
  'Water Supply':'💧','Roads & Transport':'🛣️','Electricity':'⚡',
  'Healthcare':'🏥','Education':'📚','Agriculture':'🌾',
  'Sanitation':'🗑️','Connectivity':'📶','Public Safety':'🛡️','Govt Schemes':'🏛️',
};

export const STATUS_CONFIG = {
  pending:     { label:'Pending',     color:'var(--status-pending)',  bg:'var(--status-pending-bg)' },
  in_review:   { label:'In Review',   color:'var(--status-review)',   bg:'var(--status-review-bg)' },
  in_progress: { label:'In Progress', color:'var(--status-progress)', bg:'var(--status-progress-bg)' },
  resolved:    { label:'Resolved',    color:'var(--status-resolved)', bg:'var(--status-resolved-bg)' },
  rejected:    { label:'Rejected',    color:'var(--status-rejected)', bg:'var(--status-rejected-bg)' },
};

export const PRIORITY_CONFIG = {
  low:      { label:'Low',      color:'var(--ink-60)' },
  medium:   { label:'Medium',   color:'var(--warning)' },
  high:     { label:'High',     color:'var(--danger)' },
  critical: { label:'Critical', color:'var(--purple)' },
};

export const timeAgo = (dateStr) => {
  if (!dateStr) return '';
  const diff  = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  if (mins < 1)   return 'just now';
  if (mins < 60)  return `${mins}m ago`;
  const hrs   = Math.floor(mins / 60);
  if (hrs  < 24)  return `${hrs}h ago`;
  const days  = Math.floor(hrs / 24);
  if (days < 30)  return `${days}d ago`;
  return formatDate(dateStr);
};

export const formatDate = (d) => d
  ? new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })
  : '';

export const formatNumber = (n) => {
  if (n >= 10000000) return (n/10000000).toFixed(1) + 'Cr';
  if (n >= 100000)   return (n/100000).toFixed(1) + 'L';
  if (n >= 1000)     return (n/1000).toFixed(1) + 'K';
  return String(n);
};

export const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

export const truncate = (str, len = 100) =>
  str?.length > len ? str.slice(0, len) + '…' : str;

// Generate a consistent colour from a string (for avatars, etc.)
export const stringToColor = (str) => {
  const colors = ['#0A3D1F','#145A2E','#1B7A3F','#5FB828','#2563EB','#7C3AED','#D97706','#DC2626'];
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};
