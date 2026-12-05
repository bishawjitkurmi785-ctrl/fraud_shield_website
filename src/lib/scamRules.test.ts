import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluatePaymentScenario,
  extractUrlsFromText,
  inspectUrlSafety,
  runOfflineDemoJourney,
  runOfflineDemoScan,
  validateJourneyResult,
  validateScanResult,
} from './scamRules.ts';

test('inspectUrlSafety flags dangerous script schemes and raw IP URLs', () => {
  const jsLink = inspectUrlSafety('javascript:alert(1)');
  assert.equal(jsLink.hasHighRiskSignals, true);
  assert.equal(jsLink.isValidSyntax, false);

  const ipLink = inspectUrlSafety('http://192.168.1.50/sbi-kyc-update');
  assert.equal(ipLink.hasHighRiskSignals, true);
  assert.ok(ipLink.riskSignals.some((s) => s.includes('IP address')));
});

test('inspectUrlSafety flags brand impersonation on unverified domains and never guarantees safety', () => {
  const fakeSbi = inspectUrlSafety('https://sbi-kyc-update-alert.xyz/login');
  assert.equal(fakeSbi.hasHighRiskSignals, true);
  assert.equal(fakeSbi.isOfficialGovOrBankHint, false);

  const unknownClean = inspectUrlSafety('https://example-local-shop.com/bill');
  assert.equal(unknownClean.hasHighRiskSignals, false);
  assert.ok(unknownClean.summary.includes('NOT a guarantee'));
});

test('extractUrlsFromText extracts clean deduplicated URLs', () => {
  const urls = extractUrlsFromText(
    'Dear user click http://bit.ly/fake123 or https://sbi-kyc.xyz! Hurry.'
  );
  assert.deepEqual(urls, ['http://bit.ly/fake123', 'https://sbi-kyc.xyz']);
});

test('validateScanResult enforces 3 recommendations and low-risk non-guarantee warning', () => {
  const lowResult = validateScanResult(
    {
      risk_level: 'Low',
      scam_category: 'General message',
      safety_recommendations: ['Verify with sender'],
    },
    undefined,
    'gemini-ai'
  );
  assert.equal(lowResult.risk_level, 'Low');
  assert.equal(lowResult.safety_recommendations.length, 3);
  assert.ok(lowResult.uncertainty.includes('never a guarantee of safety'));
});

test('validateScanResult upgrades Low risk if URL inspector detects high-risk signals', () => {
  const urlInfo = inspectUrlSafety('http://paytm-refund-verify.tk/claim');
  const validated = validateScanResult({ risk_level: 'Low' }, urlInfo, 'gemini-ai');
  assert.equal(validated.risk_level, 'High');
});

test('runOfflineDemoScan identifies Digital Arrest and UPI QR traps', () => {
  const arrest = runOfflineDemoScan(
    'This is CBI Police officer. Your Aadhaar parcel has drugs. Stay on video call for digital arrest.',
    '',
    'transcript',
    'en'
  );
  assert.equal(arrest.risk_level, 'Critical');
  assert.equal(arrest.analysis_source, 'offline-demo');
  assert.ok(arrest.scam_category.includes('Digital Arrest'));

  const qr = runOfflineDemoScan(
    'Scan this QR code and enter your UPI PIN to receive Rs 2500 refund.',
    '',
    'whatsapp',
    'en'
  );
  assert.equal(qr.risk_level, 'Critical');
  assert.ok(qr.explanation.includes('SEND money'));
});

test('validateJourneyResult and runOfflineDemoJourney produce all 5 ordered stages', () => {
  const journey = runOfflineDemoJourney(
    [
      'Hello sir, I am calling from Electricity Department.',
      'Your bill is unpaid and power will be cut tonight at 9:30 PM.',
      'Download AnyDesk and pay Rs 10 with UPI PIN immediately.',
    ],
    'en'
  );
  assert.equal(journey.stages.length, 5);
  assert.deepEqual(
    journey.stages.map((s) => s.stage),
    ['CONTACT', 'TRUST', 'PRESSURE', 'REQUEST', 'POTENTIAL_LOSS']
  );
  assert.equal(journey.stop_and_verify_stage, 'PRESSURE');

  const fallbackValidated = validateJourneyResult({}, 'gemini-ai');
  assert.equal(fallbackValidated.stages.length, 5);
});

test('evaluatePaymentScenario returns HIGH RISK when entering UPI PIN to receive money', () => {
  const result = evaluatePaymentScenario({
    scenarioType: 'qr-receive',
    askedToEnterPinToReceive: 'yes',
    pressureToPayNow: 'yes',
    verifiedIndependently: 'no',
    sharingOtpOrScreen: 'no',
  });
  assert.equal(result.verdict, 'HIGH RISK');
  assert.ok(result.plain_explanation.includes('NEVER'));
});

test('evaluatePaymentScenario returns STOP AND VERIFY when unverified or pressured', () => {
  const result = evaluatePaymentScenario({
    scenarioType: 'other',
    askedToEnterPinToReceive: 'no',
    pressureToPayNow: 'yes',
    verifiedIndependently: 'no',
    sharingOtpOrScreen: 'no',
  });
  assert.equal(result.verdict, 'STOP AND VERIFY');
});

test('evaluatePaymentScenario never auto-approves payments even with no warning signs', () => {
  const result = evaluatePaymentScenario({
    scenarioType: 'other',
    askedToEnterPinToReceive: 'no',
    pressureToPayNow: 'no',
    verifiedIndependently: 'yes',
    sharingOtpOrScreen: 'no',
  });
  assert.equal(result.verdict, 'NO OBVIOUS WARNING FOUND — VERIFY INDEPENDENTLY');
  assert.ok(result.plain_explanation.includes('never approves or guarantees'));
});
