import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '5s', target: 350 }, // Ramp up to 350 virtual users
    { duration: '10s', target: 350 }, // Stay at 350 virtual users (verifies 300+ concurrent connections)
    { duration: '5s', target: 0 },   // Ramp down
  ],
  thresholds: {
    // We expect the HTTP response to be extremely fast because it immediately offloads to the queue
    http_req_duration: ['p(95)<10'], // 95% of requests must complete under 10ms (allowing brief docker host cpu contention spikes)
  },
};

export default function () {
  const url = 'http://localhost:3000/v1/sync';
  
  // Alternate queries and sources to simulate real pipeline traffic
  const isGithub = Math.random() > 0.5;
  const payload = JSON.stringify({
    source: isGithub ? 'github' : 'reddit',
    params: {
      query: isGithub ? 'typescript' : 'rust',
      limit: Math.floor(Math.random() * 15) + 5,
    },
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const res = http.post(url, payload, params);

  check(res, {
    'status is 202': (r) => r.status === 202,
    'has job id': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.jobId !== undefined && body.status === 'PENDING';
      } catch (e) {
        return false;
      }
    },
  });

  // Short pause between iterations to prevent thrashing
  sleep(0.05);
}
