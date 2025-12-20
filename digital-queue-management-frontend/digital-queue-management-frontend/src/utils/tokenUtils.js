export function formatTokenNumber(token) {
  if (!token) return '';
  return `T-${String(token).padStart(4, '0')}`;
}

export function isTokenActive(token) {
  return token && token.status === 'ACTIVE';
}
