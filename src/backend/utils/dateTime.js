/** Combines an interview date with an HH:mm time string in server local time. */
const combineDateTime = (dateValue, timeValue) => {
  const base = new Date(dateValue);
  if (Number.isNaN(base.getTime())) return null;
  const [h, m] = String(timeValue).split(':').map(Number);
  base.setHours(h || 0, m || 0, 0, 0);
  return base;
};

module.exports = { combineDateTime };
