// ============================================================
// ForkIt  Cuisine Gradients (React Native array format)
// ============================================================

export const CUISINE_GRADIENTS: Record<string, string[]> = {
  CN: ['#c0392b', '#e74c3c', '#f39c12'],
  JP: ['#16a085', '#27ae60', '#2ecc71'],
  IN: ['#f39c12', '#e67e22', '#e74c3c'],
  TH: ['#8e44ad', '#c0392b', '#f39c12'],
  ID: ['#7d3c98', '#c0392b', '#d35400'],
  IT: ['#27ae60', '#2ecc71', '#16a085'],
  MX: ['#e67e22', '#e74c3c', '#c0392b'],
  MA: ['#c0392b', '#e74c3c', '#8e44ad'],
  FR: ['#2c3e50', '#3498db', '#2980b9'],
  GR: ['#2980b9', '#3498db', '#1abc9c'],
  KR: ['#c0392b', '#e74c3c', '#8e44ad'],
  VN: ['#c0392b', '#e74c3c', '#f39c12'],
  TN: ['#e67e22', '#e74c3c', '#c0392b'],
  US: ['#2c3e50', '#e74c3c', '#3498db'],
  GB: ['#2c3e50', '#34495e', '#7f8c8d'],
  CA: ['#c0392b', '#e74c3c', '#ecf0f1'],
  HR: ['#2980b9', '#e74c3c', '#2c3e50'],
  NL: ['#e67e22', '#ecf0f1', '#2980b9'],
  EG: ['#c0392b', '#f39c12', '#2c3e50'],
  IE: ['#27ae60', '#ecf0f1', '#e67e22'],
  JM: ['#27ae60', '#f1c40f', '#2c3e50'],
  KE: ['#2c3e50', '#c0392b', '#27ae60'],
  MY: ['#f1c40f', '#2c3e50', '#c0392b'],
  PH: ['#0038a8', '#ce1127', '#fcd116'],
  PL: ['#ecf0f1', '#c0392b', '#e74c3c'],
  PT: ['#27ae60', '#c0392b', '#f39c12'],
  RU: ['#ecf0f1', '#2980b9', '#c0392b'],
  ES: ['#c0392b', '#f1c40f', '#c0392b'],
  SG: ['#ef4444', '#ffffff', '#ef4444'],
  TR: ['#c0392b', '#ecf0f1', '#c0392b'],
  DEFAULT: ['#2c3e50', '#8e44ad', '#c0392b'],
};

export function getCuisineGradient(countryCode: string): string[] {
  return CUISINE_GRADIENTS[countryCode] ?? CUISINE_GRADIENTS.DEFAULT;
}
