import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.color = '#4B5563';
// orange, sky blue, green, purple, yellow, red, navy, baby blue, gray
export const palette = ['#F2862B', '#3B9AD9', '#2E9E6B', '#6F58C9', '#F2BC1F', '#D64550', '#1B2A5C', '#9ED8F5', '#9CA3AF'];
