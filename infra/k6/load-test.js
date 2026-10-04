import http from 'k6/http';
import { check, sleep } from 'k6';

/**
 * RapidResponse Load Test
 *
 * Run: k6 run infra/k6/load-test.js
 *
 * Tests the "before vs after" resilience story:
 * - Single instance: expect failures at high concurrency
 * - Load-balanced (3 replicas): should hold steady
 */

export const options = {
  stages: [
    { duration: '15s', target: 20 },    // warm up
    { duration: '30s', target: 50 },    // ramp to moderate
    { duration: '1m',  target: 100 },   // sustained peak
    { duration: '30s', target: 200 },   // stress test
    { duration: '15s', target: 0 },     // cool down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],    // 95% of requests < 500ms
    http_req_failed: ['rate<0.05'],      // <5% failure rate
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost';

export default function () {
  // GET all incidents (read-heavy)
  const listRes = http.get(`${BASE_URL}/api/incidents`);
  check(listRes, {
    'GET /incidents → 200': (r) => r.status === 200,
    'response < 500ms': (r) => r.timings.duration < 500,
  });

  // POST a new incident (write)
  const payload = JSON.stringify({
    title: `K6 Test Incident ${Date.now()}`,
    type: 'fire',
    severity: ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)],
    description: 'Automated load test incident',
    location: {
      type: 'Point',
      coordinates: [77.2 + Math.random() * 0.1, 28.6 + Math.random() * 0.1],
      address: 'Load Test Location',
    },
  });

  const createRes = http.post(`${BASE_URL}/api/incidents`, payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  check(createRes, {
    'POST /incidents → 201': (r) => r.status === 201,
  });

  // Health check
  const healthRes = http.get(`${BASE_URL}/health`);
  check(healthRes, {
    'health → 200': (r) => r.status === 200,
  });

  sleep(0.5);
}
