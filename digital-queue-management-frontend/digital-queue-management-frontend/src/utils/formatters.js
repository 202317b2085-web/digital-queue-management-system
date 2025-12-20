export const currency = (v) => {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(v || 0);
};

export const short = (s, len = 30) => (s && s.length > len ? s.slice(0, len) + '...' : s);
