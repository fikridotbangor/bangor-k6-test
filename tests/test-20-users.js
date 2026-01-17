import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 20 }, // Ramp-up ke 20 user
    { duration: '4m', target: 20 },  // Stabil di 20 user selama 4 menit
    { duration: '30s', target: 0 },   // Ramp-down
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],   // Error harus di bawah 1%
    http_req_duration: ['p(95)<500'], // 95% respon harus di bawah 500ms
  },
};

export default function () {
  const res = http.get('https://api.burgerbangorindonesia.id/api/v1/health');
  
  check(res, {
    'status is 200': (r) => r.status === 200,
  });

  // Simulasi jeda user membaca halaman (1 detik)
  sleep(1);
}