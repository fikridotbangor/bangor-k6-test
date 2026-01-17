import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 10 },  // Menit 1: Naik perlahan ke 10 user
    { duration: '1m', target: 50 },  // Menit 2: Naik ke 50 user
    { duration: '1m', target: 100 }, // Menit 3: Naik ke 100 user
    { duration: '1m', target: 200 }, // Menit 4: Naik ke 200 user
    { duration: '1m', target: 0 },   // Menit 5: Turun perlahan (Cool down)
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],   // Toleransi error < 1%
    http_req_duration: ['p(95)<1000'], // 95% respon harus di bawah 1 detik
  },
};

export default function () {
  // Target URL
  const res = http.get('https://api.burgerbangorindonesia.id/api/v1/health');

  check(res, {
    'status is 200': (r) => r.status === 200,
    'status is not 429': (r) => r.status !== 429,
  });

  // Jeda 1 detik agar simulasi lebih seperti user nyata
  sleep(1);
}