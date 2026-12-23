/**
 * NovaAdmin Analytics Charts Configuration
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const perfCanvas = document.getElementById('performanceChart');
  const statusCanvas = document.getElementById('statusDoughnutChart');

  if (typeof Chart === 'undefined') return;

  if (perfCanvas) {
    new Chart(perfCanvas, {
      type: 'line',
      data: {
        labels: new Array('Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'),
        datasets: [{
          label: 'Completed Audits',
          data: new Array(65, 82, 78, 110, 125, 148, 175),
          borderColor: '#00adb5',
          backgroundColor: 'rgba(0, 173, 181, 0.15)',
          borderWidth: 2.5,
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#9fb3c4' }
          },
          y: {
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            ticks: { color: '#9fb3c4' }
          }
        }
      }
    });
  }

  if (statusCanvas) {
    new Chart(statusCanvas, {
      type: 'doughnut',
      data: {
        labels: new Array('Approved', 'Audited', 'Flagged'),
        datasets: [{
          data: new Array(764, 348, 128),
          backgroundColor: new Array('#2ecc71', '#3498db', '#e74c3c'),
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#9fb3c4', padding: 16 }
          }
        }
      }
    });
  }
});