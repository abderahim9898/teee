import { RequestHandler } from "express";

// Mock data for testing
const mockData = [
  {
    C: "M001",
    D: "Jean Dupont",
    AF: "Équipe A",
    L: "08:00",
    M: "17:00",
    AE: 5,
    AS: "Actif",
  },
  {
    C: "M002",
    D: "Marie Laurent",
    AF: "Équipe A",
    L: "08:30",
    M: "17:30",
    AE: 4,
    AS: "Actif",
  },
  {
    C: "M003",
    D: "Pierre Bernard",
    AF: "Équipe B",
    L: "09:00",
    M: "18:00",
    AE: 3,
    AS: "Actif",
  },
  {
    C: "M004",
    D: "Sophie Martin",
    AF: "Équipe B",
    L: "08:00",
    M: "17:00",
    AE: 6,
    AS: "Actif",
  },
  {
    C: "M005",
    D: "Luc Moreau",
    AF: "Équipe C",
    L: "07:30",
    M: "16:30",
    AE: 2,
    AS: "Actif",
  },
  {
    C: "M006",
    D: "Nathalie Durand",
    AF: "Équipe C",
    L: "09:00",
    M: "18:00",
    AE: 7,
    AS: "Actif",
  },
  {
    C: "M007",
    D: "Michel Gauthier",
    AF: "Équipe A",
    L: "08:00",
    M: "17:00",
    AE: 4,
    AS: "Actif",
  },
  {
    C: "M008",
    D: "Véronique Roux",
    AF: "Équipe B",
    L: "08:30",
    M: "17:30",
    AE: 5,
    AS: "Actif",
  },
  {
    C: "M009",
    D: "André Leclerc",
    AF: "Équipe C",
    L: "09:00",
    M: "18:00",
    AE: 3,
    AS: "Actif",
  },
  {
    C: "M010",
    D: "Christine Girard",
    AF: "Équipe A",
    L: "08:00",
    M: "17:00",
    AE: 6,
    AS: "Actif",
  },
];

export const handleMockSheetsData: RequestHandler = (req, res) => {
  try {
    // Return mock data
    res.json(mockData);
  } catch (error) {
    console.error("Error in mock sheets endpoint:", error);
    res.status(500).json({
      error: "Failed to return mock data",
    });
  }
};
