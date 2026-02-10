import { useGoogleSheetsData, SheetRow } from "@/hooks/useGoogleSheetsData";
import { useState } from "react";
import { RefreshCw, Lock, LockOpen } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface GoogleSheetsTableProps {
  apiUrl: string;
  rtl?: boolean;
  language?: "ar" | "fr";
  onTasksClick?: () => void;
  onFincaChange?: (finca: string, unlocked: boolean) => void;
}

export default function GoogleSheetsTable({
  apiUrl,
  rtl = false,
  language = "fr",
  onTasksClick,
  onFincaChange,
}: GoogleSheetsTableProps) {
  const { data, loading, error, refetch } = useGoogleSheetsData(apiUrl);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [equipeFilter, setEquipeFilter] = useState("");
  const [fincaFilter, setFincaFilter] = useState("");
  const [fincaFilterLocked, setFincaFilterLocked] = useState(false);
  const [currentFinca, setCurrentFinca] = useState("");
  const [matriculeFilter, setMatriculeFilter] = useState("");
  const [nameFilter, setNameFilter] = useState("");
  const [equipeSearch, setEquipeSearch] = useState("");
  const [fincaSearch, setFincaSearch] = useState("");
  const [showEquipeDropdown, setShowEquipeDropdown] = useState(false);
  const [showFincaDropdown, setShowFincaDropdown] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Password mapping for each FINCA
  const fincaPasswords: { [key: string]: string } = {
    "Finca 01": "jid2024",
    "Finca 02": "h123",
    "Finca 03": "a456",
    "Finca 04": "Ar789",
    "Finca 05": "Fs2024",
    "Finca 06": "Ta159",
    "Finca 09": "664248965",
    "Finca 13": "Ee13",
    "Finca 19": "Tl90",
    "Finca 20": "F20",
    "Finca 21": "Se56",
    "Finca 22": "twt2024",
    "Finca 23": "F23fr",
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  const handlePasswordSubmit = () => {
    if (!currentFinca) {
      setPasswordError(
        language === "fr"
          ? "Veuillez sélectionner une FINCA"
          : "يرجى تحديد FINCA",
      );
      return;
    }

    const correctPassword = fincaPasswords[currentFinca];

    if (passwordInput === correctPassword) {
      const selectedFinca = currentFinca;
      setFincaFilter(selectedFinca);
      setFincaFilterLocked(true);
      setShowPasswordDialog(false);
      setPasswordInput("");
      setPasswordError("");
      setCurrentFinca("");
      handleFilterChange();
      // Notify parent about FINCA selection
      if (onFincaChange) {
        onFincaChange(selectedFinca, true);
      }
    } else {
      setPasswordError(
        language === "fr" ? "Mot de passe incorrect" : "كلمة المرور غير صحيحة",
      );
    }
  };

  const handleUnlockAllData = () => {
    setFincaFilter("");
    setFincaFilterLocked(false);
    setCurrentFinca("");
    handleFilterChange();
    // Notify parent that FINCA is cleared
    if (onFincaChange) {
      onFincaChange("", false);
    }
  };

  // Column mapping from Google Sheets columns to display columns
  const columnMapping = [
    { key: "C", arabicHeader: "MATRICULE", frenchHeader: "MATRICULE" },
    { key: "D", arabicHeader: "NOM", frenchHeader: "NOM" },
    { key: "AF", arabicHeader: "EQUIPE", frenchHeader: "EQUIPE" },
    { key: "L", arabicHeader: "DEBUT", frenchHeader: "DEBUT" },
    { key: "M", arabicHeader: "FIN", frenchHeader: "FIN" },
    { key: "AE", arabicHeader: "HEURES", frenchHeader: "HEURES" },
    { key: "AS", arabicHeader: "FINCA", frenchHeader: "FINCA" },
  ];

  const getHeaderText = (col: (typeof columnMapping)[0]) => {
    return language === "fr" ? col.frenchHeader : col.arabicHeader;
  };

  // Extract values from row based on column keys
  const getRowValue = (row: SheetRow, key: string): string => {
    const value = row[key];
    if (value === null || value === undefined) {
      return "-";
    }

    // Format columns 4 and 5 as time (HH:mm)
    if (key === "L" || key === "M") {
      const strValue = String(value).trim();

      // If it's already in time format (HH:mm or HH:mm:ss), return as is
      if (/^\d{1,2}:\d{2}/.test(strValue)) {
        return strValue;
      }

      // If it's a date string, try to extract time
      try {
        // Handle various date formats and extract time
        if (strValue.includes(" ")) {
          const timePart = strValue.split(" ").pop();
          if (timePart && /^\d{1,2}:\d{2}/.test(timePart)) {
            return timePart;
          }
        }

        // Try to parse as date and format as time
        const date = new Date(strValue);
        if (!isNaN(date.getTime())) {
          const hours = String(date.getHours()).padStart(2, "0");
          const minutes = String(date.getMinutes()).padStart(2, "0");
          return `${hours}:${minutes}`;
        }
      } catch (e) {
        // If parsing fails, return original value
      }
    }

    return String(value).trim();
  };

  // Get unique values for filter dropdowns
  const uniqueEquipe = Array.from(
    new Set(data.map((row) => String(row["AF"] || "")).filter((v) => v)),
  ).sort();
  const uniqueFinca = Array.from(
    new Set(data.map((row) => String(row["AS"] || "")).filter((v) => v)),
  ).sort();
  const uniqueMatricule = Array.from(
    new Set(data.map((row) => String(row["C"] || "")).filter((v) => v)),
  );
  const uniqueName = Array.from(
    new Set(data.map((row) => String(row["D"] || "")).filter((v) => v)),
  );

  // Filter data: apply all filters
  const filteredData = data.filter((row) => {
    // Original filter: column 6 (AE) less than 8
    const aeValue = row["AE"];
    if (aeValue !== null && aeValue !== undefined) {
      const numValue = Number(aeValue);
      if (isNaN(numValue) || numValue >= 8) return false;
    }

    // EQUIPE filter (Column 3 = AF)
    if (equipeFilter && String(row["AF"] || "") !== equipeFilter) return false;

    // FINCA filter (Column 7 = AS)
    if (fincaFilter && String(row["AS"] || "") !== fincaFilter) return false;

    // MATRICULE filter (Column 1 = C)
    if (matriculeFilter && !String(row["C"] || "").includes(matriculeFilter))
      return false;

    // NAME filter (Column 2 = D)
    if (
      nameFilter &&
      !String(row["D"] || "")
        .toLowerCase()
        .includes(nameFilter.toLowerCase())
    )
      return false;

    return true;
  });

  // Filter dropdown options based on search
  const filteredEquipe = uniqueEquipe.filter((val) =>
    val.toLowerCase().includes(equipeSearch.toLowerCase()),
  );
  const filteredFinca = uniqueFinca.filter((val) =>
    val.toLowerCase().includes(fincaSearch.toLowerCase()),
  );

  // Pagination logic
  const totalItems = filteredData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, endIndex);

  // Reset to page 1 when filters change
  const handleFilterChange = () => {
    setCurrentPage(1);
  };

  const directionClass = rtl ? "rtl" : "ltr";
  const textAlignClass = rtl ? "text-right" : "text-left";
  const flexDirClass = rtl ? "flex-row-reverse" : "flex-row";
  const justifyClass = rtl ? "justify-end" : "justify-start";

  return (
    <div className={directionClass} dir={rtl ? "rtl" : "ltr"}>
      <div className="w-full px-6 py-6 space-y-6">
        {/* No FINCA Selected - Show Access Message */}
        {(!fincaFilterLocked || !fincaFilter) && (
          <div className="p-6 bg-gray-50 border border-gray-200 rounded-lg text-center">
            <p className="text-gray-700 mb-4">
              {language === "fr"
                ? "Veuillez sélectionner une FINCA et entrer le mot de passe pour accéder aux données."
                : "يرجى تحديد FINCA وإدخال كلمة المرور للوصول إلى البيانات."}
            </p>
            <button
              onClick={() => setShowPasswordDialog(true)}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm font-medium transition-colors"
            >
              {language === "fr" ? "Sélectionner FINCA" : "حدد FINCA"}
            </button>
          </div>
        )}

        {/* Compact Filter Section - Only shown when FINCA is unlocked */}
        {fincaFilterLocked && fincaFilter && !loading && data.length > 0 && (
          <div className="p-4 bg-white border border-gray-200 rounded-lg">
            <div className="flex flex-wrap items-end gap-3">
              {/* Refresh Button */}
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                title={
                  language === "fr"
                    ? "Actualiser les données"
                    : "تحديث البيانات"
                }
                className="p-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
              >
                <RefreshCw
                  size={18}
                  className={isRefreshing ? "animate-spin" : ""}
                />
              </button>

              {/* Lock/Unlock Filter Button */}
              {fincaFilterLocked && fincaFilter ? (
                <button
                  onClick={handleUnlockAllData}
                  title={
                    language === "fr"
                      ? "Afficher tous les enregistrements"
                      : "عرض جميع السجلات"
                  }
                  className="flex items-center gap-2 px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-lg transition-colors font-semibold text-sm"
                >
                  <Lock size={18} />
                  {language === "fr"
                    ? `Voir tous (${fincaFilter})`
                    : `عرض الكل (${fincaFilter})`}
                </button>
              ) : (
                <button
                  onClick={() => setShowPasswordDialog(true)}
                  title={
                    language === "fr" ? "Sélectionner une FINCA" : "حدد FINCA"
                  }
                  className="flex items-center gap-2 px-4 py-2 bg-purple-100 hover:bg-purple-200 text-purple-800 rounded-lg transition-colors font-semibold text-sm"
                >
                  <Lock size={18} />
                  {language === "fr" ? "Sélectionner FINCA" : "حدد FINCA"}
                </button>
              )}

              {/* EQUIPE Filter with Search */}
              <div className="relative min-w-[180px]">
                <div className="relative">
                  <button
                    onClick={() => setShowEquipeDropdown(!showEquipeDropdown)}
                    title={language === "fr" ? "EQUIPE" : "الفريق"}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 text-sm text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-400 transition-colors"
                  >
                    {equipeFilter ||
                      (language === "fr" ? "Sélectionner..." : "اختر...")}
                  </button>
                  {showEquipeDropdown && (
                    <div className="absolute z-20 w-full mt-2 border border-gray-300 rounded-xl bg-white shadow-2xl">
                      <input
                        type="text"
                        value={equipeSearch}
                        onChange={(e) => setEquipeSearch(e.target.value)}
                        placeholder={
                          language === "fr" ? "Rechercher..." : "ابحث..."
                        }
                        className="w-full px-3 py-2 border-b border-gray-300 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        autoFocus
                      />
                      <div className="max-h-48 overflow-y-auto">
                        <button
                          onClick={() => {
                            setEquipeFilter("");
                            setShowEquipeDropdown(false);
                            setEquipeSearch("");
                            handleFilterChange();
                          }}
                          className="w-full text-left px-3 py-2 hover:bg-blue-50 text-gray-700"
                        >
                          {language === "fr" ? "Tous" : "الكل"}
                        </button>
                        {filteredEquipe.map((val) => (
                          <button
                            key={val}
                            onClick={() => {
                              setEquipeFilter(val);
                              setShowEquipeDropdown(false);
                              setEquipeSearch("");
                              handleFilterChange();
                            }}
                            className={`w-full text-left px-3 py-2 hover:bg-blue-50 ${
                              equipeFilter === val
                                ? "bg-blue-100 text-blue-800 font-semibold"
                                : "text-gray-700"
                            }`}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* FINCA Filter with Search */}
              <div className="relative min-w-[180px]">
                <div className="relative">
                  <button
                    onClick={() =>
                      !fincaFilterLocked &&
                      setShowFincaDropdown(!showFincaDropdown)
                    }
                    disabled={fincaFilterLocked}
                    title={language === "fr" ? "FINCA" : "الفنقة"}
                    className={`w-full px-3 py-2 border border-gray-300 rounded-lg text-gray-700 text-sm text-left transition-colors ${
                      fincaFilterLocked
                        ? "bg-gray-100 cursor-not-allowed opacity-60"
                        : "bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-400"
                    }`}
                  >
                    {fincaFilter ||
                      (language === "fr" ? "Sélectionner..." : "اختر...")}
                  </button>
                  {showFincaDropdown && (
                    <div className="absolute z-20 w-full mt-2 border border-gray-300 rounded-xl bg-white shadow-2xl">
                      <input
                        type="text"
                        value={fincaSearch}
                        onChange={(e) => setFincaSearch(e.target.value)}
                        placeholder={
                          language === "fr" ? "Rechercher..." : "ابحث..."
                        }
                        className="w-full px-3 py-2 border-b border-gray-300 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        autoFocus
                      />
                      <div className="max-h-48 overflow-y-auto">
                        <button
                          onClick={() => {
                            setFincaFilter("");
                            setShowFincaDropdown(false);
                            setFincaSearch("");
                            handleFilterChange();
                          }}
                          className="w-full text-left px-3 py-2 hover:bg-blue-50 text-gray-700"
                        >
                          {language === "fr" ? "Tous" : "الكل"}
                        </button>
                        {filteredFinca.map((val) => (
                          <button
                            key={val}
                            onClick={() => {
                              setFincaFilter(val);
                              setShowFincaDropdown(false);
                              setFincaSearch("");
                              handleFilterChange();
                            }}
                            className={`w-full text-left px-3 py-2 hover:bg-blue-50 ${
                              fincaFilter === val
                                ? "bg-blue-100 text-blue-800 font-semibold"
                                : "text-gray-700"
                            }`}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* MATRICULE Filter */}
              <input
                type="text"
                value={matriculeFilter}
                onChange={(e) => {
                  setMatriculeFilter(e.target.value);
                  handleFilterChange();
                }}
                placeholder={language === "fr" ? "Matricule" : "الرقم"}
                title={language === "fr" ? "MATRICULE" : "الرقم"}
                className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-400 transition-colors"
              />

              {/* NAME Filter */}
              <input
                type="text"
                value={nameFilter}
                onChange={(e) => {
                  setNameFilter(e.target.value);
                  handleFilterChange();
                }}
                placeholder={language === "fr" ? "Nom" : "الاسم"}
                title={language === "fr" ? "NOM" : "الاسم"}
                className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-400 transition-colors"
              />

              {/* Clear Filters Button */}
              {(equipeFilter ||
                fincaFilter ||
                matriculeFilter ||
                nameFilter) && (
                <button
                  onClick={() => {
                    setEquipeFilter("");
                    setFincaFilter("");
                    setMatriculeFilter("");
                    setNameFilter("");
                  }}
                  className="px-3 py-2 text-sm bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-lg transition-colors font-medium"
                  title={
                    language === "fr"
                      ? "Réinitialiser les filtres"
                      : "مسح المرشحات"
                  }
                >
                  {language === "fr" ? "Effacer" : "مسح"}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Loading State - Only when FINCA is selected */}
        {fincaFilterLocked && fincaFilter && loading && (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="inline-block">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-blue-600"></div>
              </div>
              <p className="mt-4 text-gray-600">
                {language === "fr" ? "Chargement..." : "جاري التحميل..."}
              </p>
            </div>
          </div>
        )}

        {/* Error State - Only when FINCA is selected */}
        {fincaFilterLocked && fincaFilter && error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <h3 className={`font-semibold text-red-800 mb-2 ${textAlignClass}`}>
              {language === "fr" ? "Erreur" : "خطأ"}
            </h3>
            <p className={`text-red-700 text-sm mb-3 ${textAlignClass}`}>
              {error}
            </p>
            <button
              onClick={handleRefresh}
              className="px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              {language === "fr" ? "Réessayer" : "حاول مرة أخرى"}
            </button>
          </div>
        )}

        {/* Empty State - Only when FINCA is selected */}
        {fincaFilterLocked &&
          fincaFilter &&
          !loading &&
          !error &&
          filteredData.length === 0 && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
              <p className="text-gray-600 text-sm">
                {language === "fr"
                  ? "Aucune donnée à afficher"
                  : "لا توجد بيانات للعرض"}
              </p>
            </div>
          )}

        {/* Table - Only shown when FINCA is selected */}
        {fincaFilterLocked &&
          fincaFilter &&
          !loading &&
          !error &&
          filteredData.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-800 border-b border-gray-200">
                    {columnMapping.map((col) => (
                      <th
                        key={col.key}
                        className={`px-4 py-3 font-semibold text-white ${textAlignClass} text-xs uppercase tracking-wide`}
                      >
                        {getHeaderText(col)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map((row, rowIndex) => (
                    <tr
                      key={rowIndex}
                      className="border-b border-gray-100 hover:bg-slate-50 transition-colors"
                    >
                      {columnMapping.map((col) => (
                        <td
                          key={`${rowIndex}-${col.key}`}
                          className={`px-4 py-3 text-gray-700 ${textAlignClass}`}
                        >
                          {getRowValue(row, col.key)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        {/* Pagination Section - Only when FINCA is selected */}
        {fincaFilterLocked &&
          fincaFilter &&
          !loading &&
          !error &&
          filteredData.length > 0 && (
            <div className="mt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
              {/* Items Per Page Selector */}
              <div className="flex items-center gap-3">
                <label className="text-sm font-semibold text-gray-700">
                  {language === "fr" ? "Lignes par page:" : "صفوف لكل صفحة:"}
                </label>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-xl bg-white text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="5">5</option>
                  <option value="10">10</option>
                  <option value="25">25</option>
                  <option value="50">50</option>
                </select>
              </div>

              {/* Page Info */}
              <div className="text-sm text-gray-600 font-medium">
                {language === "fr"
                  ? `Page ${currentPage} sur ${totalPages} (${totalItems} résultats)`
                  : `الصفحة ${currentPage} من ${totalPages} (${totalItems} نتائج)`}
              </div>

              {/* Pagination Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400 text-gray-800 rounded-xl transition-colors font-semibold"
                >
                  {language === "fr" ? "Précédent" : "السابق"}
                </button>

                {/* Page Numbers */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum: number;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-3 py-2 rounded-lg transition-colors font-semibold ${
                          currentPage === pageNum
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200 hover:bg-gray-300 text-gray-800"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() =>
                    setCurrentPage(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 disabled:text-gray-400 text-gray-800 rounded-xl transition-colors font-semibold"
                >
                  {language === "fr" ? "Suivant" : "التالي"}
                </button>
              </div>
            </div>
          )}

        {/* Data Info */}
        {/* Total rows count - Only when FINCA is selected */}
        {fincaFilterLocked &&
          fincaFilter &&
          !loading &&
          !error &&
          filteredData.length > 0 && (
            <p className={`mt-4 text-sm text-gray-500 ${textAlignClass}`}>
              {language === "fr"
                ? `Nombre total de lignes : ${filteredData.length}`
                : `إجمالي الصفوف: ${filteredData.length}`}
            </p>
          )}

        {/* Password Dialog */}
        <AlertDialog
          open={showPasswordDialog}
          onOpenChange={setShowPasswordDialog}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {language === "fr" ? "Sélectionner une FINCA" : "حدد FINCA"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {language === "fr"
                  ? "Choisissez une FINCA et entrez son mot de passe"
                  : "اختر FINCA وأدخل كلمة مرورها"}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === "fr" ? "FINCA" : "FINCA"}
                </label>
                <select
                  value={currentFinca}
                  onChange={(e) => {
                    setCurrentFinca(e.target.value);
                    setPasswordError("");
                    setPasswordInput("");
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">
                    {language === "fr"
                      ? "Sélectionner une FINCA..."
                      : "اختر FINCA..."}
                  </option>
                  {Object.keys(fincaPasswords).map((finca) => (
                    <option key={finca} value={finca}>
                      {finca}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === "fr" ? "Mot de passe" : "كلمة المرور"}
                </label>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    setPasswordError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handlePasswordSubmit();
                    }
                  }}
                  placeholder={
                    language === "fr"
                      ? "Entrez le mot de passe"
                      : "أدخل كلمة المرور"
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  disabled={!currentFinca}
                  autoFocus
                />
              </div>
              {passwordError && (
                <p className="text-red-600 text-sm font-semibold">
                  {passwordError}
                </p>
              )}
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel
                onClick={() => {
                  setPasswordInput("");
                  setPasswordError("");
                  setCurrentFinca("");
                }}
              >
                {language === "fr" ? "Annuler" : "إلغاء"}
              </AlertDialogCancel>
              <AlertDialogAction onClick={handlePasswordSubmit}>
                {language === "fr" ? "Déverrouiller" : "فتح"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
