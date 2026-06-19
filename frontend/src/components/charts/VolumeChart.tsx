import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const VolumeChart: React.FC = () => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: '#161D30',
        titleFont: { family: 'Inter', size: 11, weight: 'bold' as const },
        bodyFont: { family: 'Inter', size: 11 },
        borderColor: '#243049',
        borderWidth: 1,
        cornerRadius: 2,
        padding: 8
      }
    },
    scales: {
      x: {
        grid: {
          color: '#243049',
          drawBorder: false
        },
        ticks: {
          color: '#94A3B8',
          font: { family: 'JetBrains Mono', size: 9 }
        }
      },
      y: {
        grid: {
          color: '#243049',
          drawBorder: false
        },
        ticks: {
          color: '#94A3B8',
          font: { family: 'JetBrains Mono', size: 9 }
        }
      }
    }
  };

  const data = {
    labels: ['Jun 09', 'Jun 10', 'Jun 11', 'Jun 12', 'Jun 13', 'Jun 14', 'Jun 15'],
    datasets: [
      {
        fill: true,
        label: 'Shipment Volume (CBM)',
        data: [12000, 19000, 3000, 5000, 2000, 30000, 45000],
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.05)',
        tension: 0.2,
        borderWidth: 1.5,
        pointBackgroundColor: '#3B82F6',
        pointHoverRadius: 6
      }
    ]
  };

  return (
    <div className="w-full h-full min-h-[220px]">
      <Line options={options} data={data} />
    </div>
  );
};
export default VolumeChart;
