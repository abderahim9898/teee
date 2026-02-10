import { useState } from "react";
import GoogleSheetsTable from "@/components/GoogleSheetsTable";
import WorkerTaskModal from "@/components/WorkerTaskModal";
import ExcelUploadSection from "@/components/ExcelUploadSection";
import { useGoogleSheetsData } from "@/hooks/useGoogleSheetsData";

export default function Index() {
  const apiUrl = "/api/demo";
  const { data } = useGoogleSheetsData(apiUrl);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFinca, setSelectedFinca] = useState("");
  const [isFincaUnlocked, setIsFincaUnlocked] = useState(false);

  // Filter data to only show rows for the selected FINCA
  const filteredDataForModal =
    selectedFinca && isFincaUnlocked
      ? data.filter((row) => {
          const fincaValue = String(row["AS"] || "").trim();
          const fincaMatch = fincaValue.match(/FINCA\s+(\d+)/i);
          const finca =
            fincaMatch && fincaMatch[1] ? `Finca ${fincaMatch[1]}` : "";
          return finca === selectedFinca;
        })
      : [];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Minimal Top Bar */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-900">
            Gestion des Tâches
          </h1>
          <button
            onClick={() => setIsModalOpen(true)}
            disabled={!isFincaUnlocked || !selectedFinca}
            className={`px-5 py-2 rounded-lg font-semibold text-sm transition-colors shadow-sm ${
              isFincaUnlocked && selectedFinca
                ? "bg-blue-600 hover:bg-blue-700 text-white hover:shadow-md"
                : "bg-gray-300 text-gray-500 cursor-not-allowed opacity-50"
            }`}
            title={
              !isFincaUnlocked || !selectedFinca
                ? "Veuillez d'abord sélectionner une FINCA avec mot de passe"
                : "Ajouter des tâches"
            }
          >
            + Ajouter des tâches
          </button>
        </div>
      </div>

      {/* Excel Upload Section */}
      <ExcelUploadSection language="fr" />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto">
        <GoogleSheetsTable
          apiUrl={apiUrl}
          rtl={false}
          language="fr"
          onTasksClick={() => setIsModalOpen(true)}
          onFincaChange={(finca, unlocked) => {
            setSelectedFinca(finca);
            setIsFincaUnlocked(unlocked);
          }}
        />
      </div>

      <WorkerTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        data={filteredDataForModal}
        language="fr"
      />
    </div>
  );
}
