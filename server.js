const express = require('express');
const { getWhoisData } = require('./services/whoisService');
const { getBacklinks } = require('./services/backlinkService');
const { checkReputation } = require('./services/reputationService');
const { estimatePrice } = require('./services/priceService');
const { checkSpamDatabases } = require('./services/spamDatabaseService');
const app = express();

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.render('index', { results: null });
});

app.post('/analyze', async (req, res) => {
  const domain = req.body.domain;
  try {
    const whoisData = await getWhoisData(domain);
    const backlinkData = await getBacklinks(domain);
    const reputationData = await checkReputation(domain);
    const priceData = await estimatePrice(domain);
    const spamDbData = await checkSpamDatabases(domain);

    const results = `
      <table class="analysis-table">
        <thead>
          <tr>
            <th>Analysis Category</th>
            <th>Results</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>WHOIS Data</strong></td>
            <td><pre class="whois-data">${whoisData || 'No WHOIS data available'}</pre></td>
            <td><span class="status-badge">✓ Retrieved</span></td>
          </tr>
          <tr>
            <td><strong>Backlink Analysis</strong></td>
            <td>
              <div class="metric">Total Backlinks: <span class="value">${backlinkData.totalBacklinks}</span></div>
              <div class="metric">Referring Domains: <span class="value">${backlinkData.referringDomains}</span></div>
            </td>
            <td><span class="status-badge mock">Mock Data</span></td>
          </tr>
          <tr>
            <td><strong>Reputation & Ranking</strong></td>
            <td>
              <div class="metric">Spam Status: <span class="value ${reputationData.isSpammy ? 'warning' : 'good'}">${reputationData.isSpammy ? 'Potentially Spammy' : 'Clean'}</span></div>
              <div class="metric">Reputation: <span class="value ${reputationData.reputation === 'Good' ? 'good' : 'warning'}">${reputationData.reputation}</span></div>
              <div class="metric">Domain Ranking: <span class="value">${reputationData.ranking}/100</span></div>
            </td>
            <td><span class="status-badge mock">Mock Data</span></td>
          </tr>
          <tr>
            <td><strong>Spam Database Check</strong></td>
            <td>
              <div class="metric">Overall Status: <span class="value ${spamDbData.overallStatus === 'Clean' ? 'good' : spamDbData.overallStatus === 'Low Risk' ? 'warning' : 'danger'}">${spamDbData.overallStatus}</span></div>
              <div class="metric">Databases Checked: <span class="value">${spamDbData.databases.length}</span></div>
              <div class="metric">Listed in: <span class="value ${spamDbData.totalListed > 0 ? 'warning' : 'good'}">${spamDbData.totalListed} database(s)</span></div>
              <div class="spam-databases">
                ${spamDbData.databases.map(db => `
                  <div class="db-entry">
                    <span class="db-name">${db.name}:</span>
                    <span class="db-status ${db.status === 'Clean' ? 'good' : db.status === 'Suspicious' ? 'warning' : 'danger'}">${db.status}</span>
                    <span class="db-details">(${db.details})</span>
                  </div>
                `).join('')}
              </div>
            </td>
            <td><span class="status-badge mock">Mock Data</span></td>
          </tr>
          <tr>
            <td><strong>Price Estimation</strong></td>
            <td>
              <div class="metric price">Estimated Value: <span class="value price-value">$${priceData.estimatedPrice} ${priceData.currency}</span></div>
            </td>
            <td><span class="status-badge mock">Mock Data</span></td>
          </tr>
        </tbody>
      </table>
      <div class="note">
        <p><em>Note: Backlink, reputation, spam database, and price data are currently simulated. Integrate real APIs for accurate results.</em></p>
      </div>
    `;
    res.render('index', { results });
  } catch (error) {
    res.render('index', { results: `Error: ${error.message}` });
  }
});

app.listen(3000, () => {
  console.log('Domain Analyzer server running on port 3000');
});