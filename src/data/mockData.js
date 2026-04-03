export const userProfile = {
  name: "Rajesh Kumar",
  location: "Bamori Village, Indore MP",
  farmSize: "4.2 acres",
};

export const diseaseResult = {
  name: "Yellow Rust",
  scientificName: "Puccinia striiformis",
  confidence: 89,
  treatment: {
    chemical: "Propiconazole 25% EC",
    dosage: "1ml/litre",
    timing: "Morning spray",
    estimatedCost: "Rs 320/acre",
  },
};

export const productCheck = [
  { batch: "MPR-2023", status: "FAKE" },
  { batch: "DH-2025-4821", status: "GENUINE" }
];

export const mandiPrices = [
  { market: "Indore", price: 2180, change: 45 },
  { market: "Ujjain", price: 2200, change: 20 },
  { market: "Bhopal", price: 2150, change: -10 },
  { market: "Dewas", price: 2090, change: -10 }
];

export const alerts = [
  { id: 1, type: "weather", text: "Rain in 2 days", date: "Coming Soon" },
  { id: 2, type: "scheme", text: "PM-KISAN Rs2000 coming Tuesday", date: "Tuesday" },
  { id: 3, type: "market", text: "Wheat price up Rs45", date: "Today" }
];

export const aiSuggestions = [
  { id: 1, text: "Aphid risk in mustard, check tomorrow morning.", priority: "high" }
];
