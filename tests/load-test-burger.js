import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 200 }, // Naik bertahap ke 200 user
    { duration: '4m', target: 200 },  // Stabil di 200 user selama 4 menit
    { duration: '30s', target: 0 },   // Turun kembali ke 0
  ],
  thresholds: {
    // Audit Keamanan & Performa
    http_req_failed: ['rate<0.01'],   // Error harus di bawah 1%
    http_req_duration: ['p(95)<1000'], // 95% respon harus di bawah 1 detik
  },
};

export default function () {
  // Menguji halaman utama/landing page
  const res = http.get('https://develop.burgerbangorindonesia.com/');
  
  check(res, {
    'status is 200': (r) => r.status === 200,
    'protocol is https': (r) => r.url.startsWith('https'),
  });

  // Jeda antar request untuk simulasi perilaku user nyata
  sleep(1);
}