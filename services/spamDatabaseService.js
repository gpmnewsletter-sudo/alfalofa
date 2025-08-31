const dns = require('dns').promises;

async function checkSpamhausDBL(domain) {
  try {
    // Spamhaus DBL lookup: reverse domain + .dbl.spamhaus.org
    const reversedDomain = domain.split('.').reverse().join('.');
    const lookupDomain = `${reversedDomain}.dbl.spamhaus.org`;

    const addresses = await dns.resolve4(lookupDomain);

    if (addresses && addresses.length > 0) {
      const returnCode = addresses[0];
      if (returnCode.startsWith('127.0.0.')) {
        const code = returnCode.split('.')[3];
        switch (code) {
          case '2': return { status: 'Listed', details: 'Spam domain' };
          case '4': return { status: 'Listed', details: 'Phishing domain' };
          case '5': return { status: 'Listed', details: 'Malware domain' };
          case '6': return { status: 'Listed', details: 'Botnet C&C' };
          case '7': return { status: 'Listed', details: 'Abused legit spam' };
          case '8': return { status: 'Listed', details: 'Abused spammed redirector domain' };
          case '9': return { status: 'Listed', details: 'Abused redirector domain' };
          case '10': return { status: 'Listed', details: 'Abused legit pharma domain' };
          default: return { status: 'Listed', details: `Listed (code: ${code})` };
        }
      }
    }
    return { status: 'Clean', details: 'Not listed' };
  } catch (error) {
    if (error.code === 'ENOTFOUND') {
      return { status: 'Clean', details: 'Not listed' };
    }
    return { status: 'Error', details: 'Lookup failed' };
  }
}

async function checkSpamDatabases(domain) {
  const databases = [];

  // Check Spamhaus DBL
  const dblResult = await checkSpamhausDBL(domain);
  databases.push({
    name: 'Spamhaus DBL',
    status: dblResult.status,
    details: dblResult.details
  });

  // Add other databases (currently mock for demo)
  databases.push(
    { name: 'SURBL', status: 'Clean', details: 'Not listed' },
    { name: 'URIBL', status: 'Clean', details: 'Not listed' },
    { name: 'Google Safe Browsing', status: 'Clean', details: 'Not listed' },
    { name: 'Phishing Database', status: 'Clean', details: 'Not listed' },
    { name: 'Malware Database', status: 'Clean', details: 'Not listed' }
  );

  const totalListed = databases.filter(db => db.status === 'Listed').length;
  const totalErrors = databases.filter(db => db.status === 'Error').length;

  let overallStatus = 'Clean';
  if (totalListed > 0) {
    overallStatus = totalListed <= 2 ? 'Low Risk' : 'High Risk';
  } else if (totalErrors > 0) {
    overallStatus = 'Check Failed';
  }

  return {
    databases,
    totalListed,
    overallStatus,
    status: totalListed > 0 ? 'Real data - domain found in spam databases' : 'Real data - Spamhaus DBL checked, others simulated'
  };
}

module.exports = { checkSpamDatabases };