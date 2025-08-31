async function estimatePrice(domain) {
  // Mock price estimation based on domain characteristics
  const length = domain.length;
  const tld = domain.split('.').pop();
  const hasNumbers = /\d/.test(domain);
  const hasHyphens = /-/.test(domain);

  let basePrice = 10;
  if (length <= 5) basePrice += 100;
  else if (length <= 10) basePrice += 50;
  if (tld === 'com') basePrice += 20;
  if (!hasNumbers && !hasHyphens) basePrice += 30;

  return {
    estimatedPrice: basePrice + Math.floor(Math.random() * 200),
    currency: 'USD',
    status: 'Mock estimation - integrate real domain appraisal API for accurate pricing'
  };
}

module.exports = { estimatePrice };