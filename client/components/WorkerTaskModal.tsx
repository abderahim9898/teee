import { useState, useCallback, useMemo, memo } from "react";
import { SheetRow } from "@/hooks/useGoogleSheetsData";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Download,
  Search,
  X,
  AlertCircle,
  Check,
  ChevronsUpDown,
} from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import ExcelJS from "exceljs";

interface WorkerTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: SheetRow[];
  language?: "ar" | "fr";
}

// Helper function to create stable row IDs
// Uses index to ensure uniqueness even if matricules are duplicated
const getRowId = (row: SheetRow, index: number): string => {
  const matricule = String(row["C"] || "").trim();
  // Always include index for guaranteed uniqueness
  return matricule ? `${matricule}-${index}` : `row-${index}`;
};

// Memoized filter toolbar component
const FilterToolbar = memo(
  ({
    searchTerm,
    onSearchChange,
    equipeFilter,
    onEquipeChange,
    equipeOptions,
    fincaFilter,
    onFincaChange,
    fincaOptions,
    onClearFilters,
    hasActiveFilters,
    language,
  }: {
    searchTerm: string;
    onSearchChange: (term: string) => void;
    equipeFilter: string;
    onEquipeChange: (value: string) => void;
    equipeOptions: string[];
    fincaFilter: string;
    onFincaChange: (value: string) => void;
    fincaOptions: string[];
    onClearFilters: () => void;
    hasActiveFilters: boolean;
    language: "ar" | "fr";
  }) => (
    <div className="sticky top-0 bg-white border-b border-gray-200 p-4 space-y-3 z-40">
      <div className="flex gap-3 items-end flex-wrap">
        {/* Unified Search */}
        <div className="flex-1 min-w-[200px] relative">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder={
                language === "fr" ? "Rechercher nom, matricule..." : "ابحث..."
              }
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => onSearchChange("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* EQUIPE Combobox Filter */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              className="w-[200px] justify-between text-sm"
            >
              {equipeFilter
                ? equipeOptions.find((e) => e === equipeFilter)
                : language === "fr"
                  ? "Tous les équipes"
                  : "الكل"}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[200px] p-0">
            <Command>
              <CommandInput
                placeholder={
                  language === "fr" ? "Rechercher équipe..." : "ابحث عن فريق..."
                }
              />
              <CommandEmpty>
                {language === "fr"
                  ? "Aucune équipe trouvée"
                  : "لم يتم العثور على فريق"}
              </CommandEmpty>
              <CommandGroup>
                <CommandList>
                  <CommandItem
                    value=""
                    onSelect={() => onEquipeChange("")}
                    className="cursor-pointer"
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        equipeFilter === "" ? "opacity-100" : "opacity-0",
                      )}
                    />
                    {language === "fr" ? "Tous les équipes" : "الكل"}
                  </CommandItem>
                  {equipeOptions.map((equipe) => (
                    <CommandItem
                      key={equipe}
                      value={equipe}
                      onSelect={() => onEquipeChange(equipe)}
                      className="cursor-pointer"
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          equipeFilter === equipe ? "opacity-100" : "opacity-0",
                        )}
                      />
                      {equipe}
                    </CommandItem>
                  ))}
                </CommandList>
              </CommandGroup>
            </Command>
          </PopoverContent>
        </Popover>

        {/* FINCA Combobox Filter */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              className="w-[200px] justify-between text-sm"
            >
              {fincaFilter
                ? fincaOptions.find((f) => f === fincaFilter)
                : language === "fr"
                  ? "Tous les FINCA"
                  : "الكل"}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[200px] p-0">
            <Command>
              <CommandInput
                placeholder={
                  language === "fr" ? "Rechercher FINCA..." : "ابحث عن FINCA..."
                }
              />
              <CommandEmpty>
                {language === "fr"
                  ? "Aucun FINCA trouvé"
                  : "لم يتم العثور على FINCA"}
              </CommandEmpty>
              <CommandGroup>
                <CommandList>
                  <CommandItem
                    value=""
                    onSelect={() => onFincaChange("")}
                    className="cursor-pointer"
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        fincaFilter === "" ? "opacity-100" : "opacity-0",
                      )}
                    />
                    {language === "fr" ? "Tous les FINCA" : "الكل"}
                  </CommandItem>
                  {fincaOptions.map((finca) => (
                    <CommandItem
                      key={finca}
                      value={finca}
                      onSelect={() => onFincaChange(finca)}
                      className="cursor-pointer"
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          fincaFilter === finca ? "opacity-100" : "opacity-0",
                        )}
                      />
                      {finca}
                    </CommandItem>
                  ))}
                </CommandList>
              </CommandGroup>
            </Command>
          </PopoverContent>
        </Popover>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
          >
            {language === "fr" ? "Réinitialiser" : "مسح"}
          </button>
        )}
      </div>
    </div>
  ),
);

// Memoized action bar component
const ActionBar = memo(
  ({
    selectedCount,
    bulkTaskInput,
    onBulkTaskChange,
    onBulkApply,
    heuResInput,
    onHeuResChange,
    onHeuResApply,
    isExporting,
    onExport,
    onExportSelected,
    language,
  }: {
    selectedCount: number;
    bulkTaskInput: string;
    onBulkTaskChange: (value: string) => void;
    onBulkApply: () => void;
    heuResInput: string;
    onHeuResChange: (value: string) => void;
    onHeuResApply: () => void;
    isExporting: boolean;
    onExport: () => void;
    onExportSelected: () => void;
    language: "ar" | "fr";
  }) => (
    <div className="bg-white border-t border-b border-gray-200 p-6 space-y-4">
      {/* Row 1: Task and Hours */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Bulk Task Input */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-800 block">
            {language === "fr" ? "Assigner une Tâche" : "إسناد مهمة"}
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={bulkTaskInput}
              onChange={(e) => onBulkTaskChange(e.target.value)}
              placeholder={
                language === "fr" ? "Entrez la tâche..." : "أدخل المهمة..."
              }
              className="flex-1 px-4 py-3 text-sm border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              disabled={selectedCount === 0}
            />
            <button
              onClick={onBulkApply}
              disabled={selectedCount === 0 || !bulkTaskInput.trim()}
              className="px-6 py-3 text-sm bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-bold transition-colors whitespace-nowrap"
            >
              {language === "fr"
                ? `Appliquer (${selectedCount})`
                : `تطبيق (${selectedCount})`}
            </button>
          </div>
        </div>

        {/* Real Hours Input */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-800 block">
            {language === "fr" ? "Heures Réelles" : "الساعات الفعلية"}
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              step="0.5"
              value={heuResInput}
              onChange={(e) => onHeuResChange(e.target.value)}
              placeholder={language === "fr" ? "0.0" : "0.0"}
              className="flex-1 px-4 py-3 text-sm border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
            />
            <button
              onClick={onHeuResApply}
              disabled={!heuResInput.trim()}
              className="px-6 py-3 text-sm bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-bold transition-colors whitespace-nowrap"
            >
              {language === "fr" ? "Appliquer" : "تطبيق"}
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Download Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Export All Button */}
        <button
          onClick={onExport}
          disabled={isExporting}
          className="w-full px-6 py-3 text-base bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-bold transition-colors flex items-center justify-center gap-3 shadow-md hover:shadow-lg"
        >
          <Download size={20} />
          {isExporting
            ? language === "fr"
              ? "Téléchargement..."
              : "جاري..."
            : language === "fr"
              ? "Télécharger Tous"
              : "تحميل الكل"}
        </button>

        {/* Download Selected Button */}
        <button
          onClick={onExportSelected}
          disabled={selectedCount === 0 || isExporting}
          className="w-full px-6 py-3 text-base bg-orange-600 hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-bold transition-colors flex items-center justify-center gap-3 shadow-md hover:shadow-lg"
        >
          <Download size={20} />
          {isExporting
            ? language === "fr"
              ? "Téléchargement..."
              : "جاري..."
            : language === "fr"
              ? `Sélection (${selectedCount})`
              : `المحدد (${selectedCount})`}
        </button>
      </div>
    </div>
  ),
);

// Memoized table component
const WorkerTable = memo(
  ({
    data,
    baseData,
    selectedWorkers,
    onSelectWorker,
    onSelectAll,
    tasks,
    onTaskChange,
    heuresReal,
    getRowValue,
    language,
  }: {
    data: SheetRow[];
    baseData: SheetRow[];
    selectedWorkers: Set<string>;
    onSelectWorker: (rowId: string) => void;
    onSelectAll: () => void;
    tasks: { [key: string]: string };
    onTaskChange: (rowId: string, value: string) => void;
    heuresReal: { [key: string]: string };
    getRowValue: (row: SheetRow, key: string) => string;
    language: "ar" | "fr";
  }) => {
    const allRowIds = useMemo(() => {
      const ids: string[] = [];
      data.forEach((row) => {
        const originalIdx = baseData.indexOf(row);
        ids.push(getRowId(row, originalIdx >= 0 ? originalIdx : 0));
      });
      return ids;
    }, [data, baseData]);
    const isAllSelected =
      allRowIds.length > 0 && allRowIds.every((id) => selectedWorkers.has(id));

    return (
      <div className="overflow-x-auto border border-gray-200 rounded-lg flex-1">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-900 text-white sticky top-0">
              <th className="px-3 py-3 text-center font-semibold w-12">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={onSelectAll}
                  className="w-4 h-4 cursor-pointer"
                  title={language === "fr" ? "Sélectionner tout" : "اختر الكل"}
                />
              </th>
              <th className="px-4 py-3 text-left font-semibold">MATRICULE</th>
              <th className="px-4 py-3 text-left font-semibold">NOM</th>
              <th className="px-4 py-3 text-left font-semibold">EQUIPE</th>
              <th className="px-4 py-3 text-left font-semibold">DEBUT</th>
              <th className="px-4 py-3 text-left font-semibold">FIN</th>
              <th className="px-4 py-3 text-left font-semibold">HEURES</th>
              <th className="px-4 py-3 text-left font-semibold">FINCA</th>
              <th className="px-4 py-3 text-left font-semibold">TÂCHE</th>
              <th className="px-4 py-3 text-center font-semibold">HEURES</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => {
              const originalIdx = baseData.indexOf(row);
              const rowId = getRowId(row, originalIdx >= 0 ? originalIdx : 0);
              const isSelected = selectedWorkers.has(rowId);

              return (
                <tr
                  key={rowId}
                  className={`border-b border-gray-100 transition-colors ${
                    isSelected ? "bg-blue-100" : "hover:bg-gray-50"
                  }`}
                >
                  <td className="px-3 py-3 text-center">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onSelectWorker(rowId)}
                      className="w-4 h-4 cursor-pointer"
                    />
                  </td>
                  <td className="px-4 py-3 text-gray-700 font-medium">
                    {getRowValue(row, "C")}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {getRowValue(row, "D")}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {getRowValue(row, "AF")}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {getRowValue(row, "L")}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {getRowValue(row, "M")}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {getRowValue(row, "AE")}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {getRowValue(row, "AS")}
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={tasks[rowId] || ""}
                      onChange={(e) => onTaskChange(rowId, e.target.value)}
                      placeholder="Ajouter..."
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="text-gray-700 font-medium">
                      {heuresReal[rowId] || "-"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  },
);

FilterToolbar.displayName = "FilterToolbar";
ActionBar.displayName = "ActionBar";
WorkerTable.displayName = "WorkerTable";

export default function WorkerTaskModal({
  isOpen,
  onClose,
  data,
  language = "fr",
}: WorkerTaskModalProps) {
  // State management
  const [tasks, setTasks] = useState<{ [key: string]: string }>({});
  const [heuresReal, setHeuresReal] = useState<{ [key: string]: string }>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [equipeFilter, setEquipeFilter] = useState("");
  const [fincaFilter, setFincaFilter] = useState("");
  const [selectedWorkers, setSelectedWorkers] = useState<Set<string>>(
    new Set(),
  );
  const [bulkTaskInput, setBulkTaskInput] = useState("");
  const [heuResInput, setHeuResInput] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  // Helper function to extract FINCA from status column (AS)
  const extractFinca = useCallback((statusValue: string): string => {
    const fincaMatch = statusValue.match(/FINCA\s+(\d+)/i);
    return fincaMatch && fincaMatch[1] ? `FINCA ${fincaMatch[1]}` : "";
  }, []);

  // Filter base data (AE < 8)
  const baseFilteredData = useMemo(() => {
    return data.filter((row) => {
      const aeValue = row["AE"];
      if (aeValue !== null && aeValue !== undefined) {
        const numValue = Number(aeValue);
        if (isNaN(numValue) || numValue >= 8) return false;
      }
      return true;
    });
  }, [data]);

  // Extract unique EQUIPE values
  const equipeOptions = useMemo(() => {
    return Array.from(
      new Set(
        baseFilteredData.map((row) => String(row["AF"] || "")).filter((v) => v),
      ),
    ).sort();
  }, [baseFilteredData]);

  // Extract unique FINCA values
  const fincaOptions = useMemo(() => {
    const fincas = new Set<string>();
    baseFilteredData.forEach((row) => {
      const statusValue = String(row["AS"] || "").trim();
      const finca = extractFinca(statusValue);
      if (finca) fincas.add(finca);
    });
    return Array.from(fincas).sort();
  }, [baseFilteredData, extractFinca]);

  // Apply filters and search
  const filteredData = useMemo(() => {
    let result = baseFilteredData;

    // Unified search (name, matricule, equipe)
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(
        (row) =>
          String(row["D"] || "")
            .toLowerCase()
            .includes(lowerSearch) ||
          String(row["C"] || "")
            .toLowerCase()
            .includes(lowerSearch) ||
          String(row["AF"] || "")
            .toLowerCase()
            .includes(lowerSearch),
      );
    }

    // EQUIPE filter
    if (equipeFilter) {
      result = result.filter((row) => String(row["AF"] || "") === equipeFilter);
    }

    // FINCA filter
    if (fincaFilter) {
      result = result.filter((row) => {
        const statusValue = String(row["AS"] || "").trim();
        const finca = extractFinca(statusValue);
        return finca === fincaFilter;
      });
    }

    return result;
  }, [baseFilteredData, searchTerm, equipeFilter, fincaFilter, extractFinca]);

  // Helper to get row value
  const getRowValue = useCallback((row: SheetRow, key: string): string => {
    const value = row[key];
    if (value === null || value === undefined) return "-";

    if (key === "L" || key === "M") {
      const strValue = String(value).trim();
      if (/^\d{1,2}:\d{2}/.test(strValue)) return strValue;
      try {
        if (strValue.includes(" ")) {
          const timePart = strValue.split(" ").pop();
          if (timePart && /^\d{1,2}:\d{2}/.test(timePart)) return timePart;
        }
        const date = new Date(strValue);
        if (!isNaN(date.getTime())) {
          const hours = String(date.getHours()).padStart(2, "0");
          const minutes = String(date.getMinutes()).padStart(2, "0");
          return `${hours}:${minutes}`;
        }
      } catch (e) {
        // fallthrough
      }
    }

    return String(value).trim();
  }, []);

  // Event handlers
  const handleTaskChange = useCallback((rowId: string, value: string) => {
    setTasks((prev) => ({ ...prev, [rowId]: value }));
  }, []);

  const handleSelectWorker = useCallback((rowId: string) => {
    setSelectedWorkers((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(rowId)) {
        newSet.delete(rowId);
      } else {
        newSet.add(rowId);
      }
      return newSet;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    if (
      selectedWorkers.size === filteredData.length &&
      filteredData.length > 0
    ) {
      setSelectedWorkers(new Set());
    } else {
      const allIds = new Set<string>();
      filteredData.forEach((row) => {
        // Find the original index in baseFilteredData
        const originalIdx = baseFilteredData.indexOf(row);
        const rowId = getRowId(row, originalIdx >= 0 ? originalIdx : 0);
        allIds.add(rowId);
      });
      setSelectedWorkers(allIds);
    }
  }, [filteredData, baseFilteredData, selectedWorkers]);

  const handleClearFilters = useCallback(() => {
    setSearchTerm("");
    setEquipeFilter("");
    setFincaFilter("");
  }, []);

  const handleBulkApply = useCallback(() => {
    if (!bulkTaskInput.trim()) {
      setExportError(
        language === "fr" ? "Veuillez entrer une tâche" : "يرجى إدخال مهمة",
      );
      return;
    }

    const updatedTasks = { ...tasks };
    selectedWorkers.forEach((rowId) => {
      updatedTasks[rowId] = bulkTaskInput;
    });
    setTasks(updatedTasks);
    setBulkTaskInput("");
    setExportError(null);
  }, [bulkTaskInput, selectedWorkers, tasks, language]);

  const handleHeuResApply = useCallback(() => {
    if (selectedWorkers.size === 0) {
      setExportError(
        language === "fr"
          ? "Veuillez sélectionner au moins un travailleur"
          : "يرجى تحديد عامل واحد على الأقل",
      );
      return;
    }

    if (!heuResInput.trim()) {
      setExportError(
        language === "fr"
          ? "Veuillez entrer le nombre d'heures"
          : "يرجى إدخال عدد الساعات",
      );
      return;
    }

    const hours = parseFloat(heuResInput);
    if (isNaN(hours) || hours <= 0) {
      setExportError(
        language === "fr"
          ? "Veuillez entrer un nombre valide > 0"
          : "يرجى إدخال رقم صحيح > 0",
      );
      return;
    }

    const updatedHeures = { ...heuresReal };
    selectedWorkers.forEach((rowId) => {
      updatedHeures[rowId] = heuResInput;
    });
    setHeuresReal(updatedHeures);
    setHeuResInput("");
    setExportError(null);
  }, [heuResInput, selectedWorkers, heuresReal, language]);

  const handleExportToExcel = useCallback(async () => {
    setIsExporting(true);
    setExportError(null);
    try {
      // Excel export logic (keeping existing implementation)
      const workbook = new ExcelJS.Workbook();
      const today = new Date();
      const formattedDate = `${String(today.getDate()).padStart(2, "0")}/${String(
        today.getMonth() + 1,
      ).padStart(2, "0")}/${today.getFullYear()}`;

      const thickBorder = { style: "thick", color: { argb: "FF000000" } };
      const mediumBorder = { style: "medium", color: { argb: "FF000000" } };
      const darkGrayFill = {
        type: "pattern" as const,
        pattern: "solid" as const,
        fgColor: { argb: "FF4A4A4A" },
      };
      const mediumGrayFill = {
        type: "pattern" as const,
        pattern: "solid" as const,
        fgColor: { argb: "FF707070" },
      };
      const lightGrayFill = {
        type: "pattern" as const,
        pattern: "solid" as const,
        fgColor: { argb: "FFE8E8E8" },
      };

      // Group by team - use filteredData and find original indices from baseFilteredData
      // Since filteredData contains references to rows from baseFilteredData, we can find indices by reference
      const groupedByTeam = filteredData.reduce(
        (acc, row) => {
          const team = String(row["AF"] || "");
          if (!acc[team]) acc[team] = [];
          // Find the original index in baseFilteredData using reference equality
          const originalIdx = baseFilteredData.indexOf(row);
          const rowId = getRowId(row, originalIdx >= 0 ? originalIdx : 0);
          acc[team].push({ row, rowId });
          return acc;
        },
        {} as {
          [key: string]: Array<{
            row: SheetRow;
            rowId: string;
          }>;
        },
      );

      if (Object.keys(groupedByTeam).length === 0) {
        setExportError(
          language === "fr"
            ? "Aucune donnée à exporter"
            : "لا توجد بيانات للتصدير",
        );
        setIsExporting(false);
        return;
      }

      // Create sheets
      Object.entries(groupedByTeam).forEach(([teamName, rows]) => {
        const worksheet = workbook.addWorksheet(teamName.substring(0, 31));

        // Get FINCA for farm name
        let fermeInfo = "FERME AGADIR 20";
        if (rows.length > 0) {
          const statusValue = String(rows[0].row["AS"] || "").trim();
          const fincaMatch = statusValue.match(/FINCA\s+(\d+)/i);
          if (fincaMatch && fincaMatch[1]) {
            fermeInfo = `FERME ${fincaMatch[1]}`;
          }
        }

        worksheet.columns = [
          { width: 12 },
          { width: 25 },
          { width: 35 },
          { width: 12 },
          { width: 12 },
          { width: 12 },
          { width: 12 },
        ];

        // Title row
        const titleRow = worksheet.addRow(["CAMPO AROMA HERBES"]);
        titleRow.height = 28;
        worksheet.mergeCells("A1:G1");
        const titleCell = worksheet.getCell("A1");
        titleCell.value = "CAMPO AROMA HERBES";
        titleCell.font = { bold: true, size: 16, color: { argb: "FFFFFFFF" } };
        titleCell.fill = darkGrayFill;
        titleCell.alignment = { horizontal: "center", vertical: "center" };
        titleCell.border = {
          top: thickBorder,
          bottom: thickBorder,
          left: thickBorder,
          right: thickBorder,
        };

        // Subtitle row
        const subtitleRow = worksheet.addRow(["Travail à la tâche"]);
        subtitleRow.height = 22;
        worksheet.mergeCells("A2:G2");
        const subtitleCell = worksheet.getCell("A2");
        subtitleCell.value = "Travail à la tâche";
        subtitleCell.font = {
          bold: true,
          size: 14,
          color: { argb: "FFFFFFFF" },
        };
        subtitleCell.fill = mediumGrayFill;
        subtitleCell.alignment = { horizontal: "center", vertical: "center" };
        subtitleCell.border = {
          top: thickBorder,
          bottom: thickBorder,
          left: thickBorder,
          right: thickBorder,
        };

        worksheet.addRow([]);

        // Date and FERME row
        const dateRow = worksheet.addRow([
          "Date:",
          formattedDate,
          "",
          "",
          "",
          fermeInfo,
          "",
        ]);
        worksheet.mergeCells("F4:G4");
        ["A4", "B4", "F4", "G4"].forEach((cell) => {
          const c = worksheet.getCell(cell);
          c.font = { bold: true, size: 10 };
          c.border = {
            top: mediumBorder,
            bottom: mediumBorder,
            left: mediumBorder,
            right: mediumBorder,
          };
        });

        // EQUIPE row
        const equipeRow = worksheet.addRow([
          "EQUIPE:",
          teamName,
          "",
          "",
          "",
          "Nbr Ouvriers : " + rows.length,
          "",
        ]);
        equipeRow.height = 18;
        worksheet.mergeCells("F5:G5");
        ["A5", "B5", "F5", "G5"].forEach((cell) => {
          const c = worksheet.getCell(cell);
          c.font = { bold: true, size: 11 };
          c.fill = lightGrayFill;
          c.border = {
            top: mediumBorder,
            bottom: mediumBorder,
            left: mediumBorder,
            right: mediumBorder,
          };
        });

        worksheet.addRow([]);

        // Header row
        const headerRow = worksheet.addRow([
          "Code",
          "Nom et Prénom",
          "Tâche",
          "Entrée",
          "Sortie",
          "Heures",
          "Normal",
        ]);
        headerRow.height = 20;
        headerRow.eachCell((cell) => {
          cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
          cell.fill = darkGrayFill;
          cell.alignment = {
            horizontal: "center",
            vertical: "center",
            wrapText: true,
          };
          cell.border = {
            top: thickBorder,
            bottom: thickBorder,
            left: thickBorder,
            right: thickBorder,
          };
        });

        // Data rows
        rows.forEach(({ row, rowId }, rowIdx) => {
          const dataRow = worksheet.addRow([
            getRowValue(row, "C"),
            getRowValue(row, "D"),
            tasks[rowId] || "",
            getRowValue(row, "L"),
            getRowValue(row, "M"),
            getRowValue(row, "AE"),
            heuresReal[rowId] || "",
          ]);
          dataRow.height = 18;
          const isAlternate = rowIdx % 2 === 1;
          dataRow.eachCell((cell) => {
            cell.font = { size: 10 };
            cell.fill = isAlternate
              ? lightGrayFill
              : {
                  type: "pattern" as const,
                  pattern: "solid" as const,
                  fgColor: { argb: "FFFFFFFF" },
                };
            cell.alignment = {
              vertical: "center",
              horizontal:
                cell.column && ["F", "G"].includes(cell.column.letter)
                  ? "center"
                  : "left",
              wrapText: true,
            };
            cell.border = {
              top: thickBorder,
              bottom: thickBorder,
              left: thickBorder,
              right: thickBorder,
            };
          });
        });

        // Totals
        const totalFinca = rows.reduce((sum, { row }) => {
          const val = row["AE"] ? parseFloat(String(row["AE"])) : 0;
          return sum + (isNaN(val) ? 0 : val);
        }, 0);

        const totalHeures = rows.reduce((sum, { rowId }) => {
          const val = heuresReal[rowId] ? parseFloat(heuresReal[rowId]) : 0;
          return sum + (isNaN(val) ? 0 : val);
        }, 0);

        worksheet.addRow([]);

        const totalRow1 = worksheet.addRow([
          "Total des heures travaillées (nRéel):",
          "",
          "",
          "",
          "",
          totalFinca.toString(),
          "",
        ]);
        worksheet.mergeCells(`A${totalRow1.number}:C${totalRow1.number}`);
        totalRow1.eachCell((cell) => {
          cell.font = { bold: true, size: 10 };
          cell.fill = lightGrayFill;
          cell.border = {
            top: mediumBorder,
            bottom: mediumBorder,
            left: mediumBorder,
            right: mediumBorder,
          };
        });

        const totalRow2 = worksheet.addRow([
          "Totale heure pointée par responsable ferme:",
          "",
          "",
          "",
          "",
          totalHeures.toString(),
          "",
        ]);
        worksheet.mergeCells(`A${totalRow2.number}:C${totalRow2.number}`);
        totalRow2.eachCell((cell) => {
          cell.font = { bold: true, size: 10 };
          cell.fill = lightGrayFill;
          cell.border = {
            top: mediumBorder,
            bottom: mediumBorder,
            left: mediumBorder,
            right: mediumBorder,
          };
        });

        worksheet.addRow([]);

        // Signature section
        const signatureRow = worksheet.addRow([
          "Signature & Chef ferme",
          "",
          "",
          "",
          "",
          "",
          "",
        ]);
        signatureRow.height = 18;
        worksheet.mergeCells(`A${signatureRow.number}:G${signatureRow.number}`);
        const signatureCell = worksheet.getCell(`A${signatureRow.number}`);
        signatureCell.font = { bold: true, size: 10 };
        signatureCell.fill = lightGrayFill;
        signatureCell.alignment = {
          horizontal: "left",
          vertical: "center",
          wrapText: true,
        };
        signatureCell.border = {
          top: mediumBorder,
          bottom: mediumBorder,
          left: mediumBorder,
          right: mediumBorder,
        };

        worksheet.addRow([]);

        const nameRow = worksheet.addRow([
          "Nom & prénom:",
          "",
          "",
          "",
          "",
          "",
          "",
        ]);
        nameRow.height = 76;
        worksheet.mergeCells(`A${nameRow.number}:G${nameRow.number}`);
        const nameCell = worksheet.getCell(`A${nameRow.number}`);
        nameCell.font = { bold: true, size: 10 };
        nameCell.fill = {
          type: "pattern" as const,
          pattern: "solid" as const,
          fgColor: { argb: "FFFFFFFF" },
        };
        nameCell.alignment = {
          horizontal: "left",
          vertical: "top",
          wrapText: true,
        };
        nameCell.border = {
          top: mediumBorder,
          bottom: mediumBorder,
          left: mediumBorder,
          right: mediumBorder,
        };
      });

      // Download
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `CAMPO_AROMA_${new Date().toISOString().split("T")[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export error:", error);
      setExportError(
        language === "fr"
          ? "Erreur lors de l'export Excel"
          : "خطأ في تصدير Excel",
      );
    } finally {
      setIsExporting(false);
    }
  }, [tasks, heuresReal, filteredData, getRowValue, language]);

  // Export only selected workers
  const handleExportSelectedWorkers = useCallback(async () => {
    if (selectedWorkers.size === 0) {
      setExportError(
        language === "fr"
          ? "Veuillez sélectionner au moins un travailleur"
          : "يرجى تحديد عامل واحد على الأقل",
      );
      return;
    }

    setIsExporting(true);
    setExportError(null);
    try {
      const workbook = new ExcelJS.Workbook();
      const today = new Date();
      const formattedDate = `${String(today.getDate()).padStart(2, "0")}/${String(
        today.getMonth() + 1,
      ).padStart(2, "0")}/${today.getFullYear()}`;

      const thickBorder = { style: "thick", color: { argb: "FF000000" } };
      const mediumBorder = { style: "medium", color: { argb: "FF000000" } };
      const darkGrayFill = {
        type: "pattern" as const,
        pattern: "solid" as const,
        fgColor: { argb: "FF4A4A4A" },
      };
      const mediumGrayFill = {
        type: "pattern" as const,
        pattern: "solid" as const,
        fgColor: { argb: "FF707070" },
      };
      const lightGrayFill = {
        type: "pattern" as const,
        pattern: "solid" as const,
        fgColor: { argb: "FFE8E8E8" },
      };

      // Get only selected workers
      const selectedData = filteredData.filter((row) => {
        const originalIdx = baseFilteredData.indexOf(row);
        const rowId = getRowId(row, originalIdx >= 0 ? originalIdx : 0);
        return selectedWorkers.has(rowId);
      });

      // Group by team
      const groupedByTeam = selectedData.reduce(
        (acc, row) => {
          const team = String(row["AF"] || "");
          if (!acc[team]) acc[team] = [];
          const originalIdx = baseFilteredData.indexOf(row);
          const rowId = getRowId(row, originalIdx >= 0 ? originalIdx : 0);
          acc[team].push({ row, rowId });
          return acc;
        },
        {} as {
          [key: string]: Array<{
            row: SheetRow;
            rowId: string;
          }>;
        },
      );

      if (Object.keys(groupedByTeam).length === 0) {
        setExportError(
          language === "fr"
            ? "Aucune donnée sélectionnée à exporter"
            : "لا توجد بيانات محددة للتصدير",
        );
        setIsExporting(false);
        return;
      }

      // Create sheets for each team
      Object.entries(groupedByTeam).forEach(([teamName, rows]) => {
        const worksheet = workbook.addWorksheet(teamName.substring(0, 31));

        let fermeInfo = "FERME AGADIR 20";
        if (rows.length > 0) {
          const statusValue = String(rows[0].row["AS"] || "").trim();
          const fincaMatch = statusValue.match(/FINCA\s+(\d+)/i);
          if (fincaMatch && fincaMatch[1]) {
            fermeInfo = `FERME ${fincaMatch[1]}`;
          }
        }

        worksheet.columns = [
          { width: 12 },
          { width: 25 },
          { width: 35 },
          { width: 12 },
          { width: 12 },
          { width: 12 },
          { width: 12 },
        ];

        // Title row
        const titleRow = worksheet.addRow(["CAMPO AROMA HERBES"]);
        titleRow.height = 28;
        worksheet.mergeCells("A1:G1");
        const titleCell = worksheet.getCell("A1");
        titleCell.value = "CAMPO AROMA HERBES";
        titleCell.font = { bold: true, size: 16, color: { argb: "FFFFFFFF" } };
        titleCell.fill = darkGrayFill;
        titleCell.alignment = { horizontal: "center", vertical: "center" };
        titleCell.border = {
          top: thickBorder,
          bottom: thickBorder,
          left: thickBorder,
          right: thickBorder,
        };

        // Subtitle row
        const subtitleRow = worksheet.addRow([
          "Travail à la tâche (Sélection)",
        ]);
        subtitleRow.height = 22;
        worksheet.mergeCells("A2:G2");
        const subtitleCell = worksheet.getCell("A2");
        subtitleCell.value = "Travail à la tâche (Sélection)";
        subtitleCell.font = {
          bold: true,
          size: 14,
          color: { argb: "FFFFFFFF" },
        };
        subtitleCell.fill = mediumGrayFill;
        subtitleCell.alignment = { horizontal: "center", vertical: "center" };
        subtitleCell.border = {
          top: thickBorder,
          bottom: thickBorder,
          left: thickBorder,
          right: thickBorder,
        };

        worksheet.addRow([]);

        // Date and FERME row
        const dateRow = worksheet.addRow([
          "Date:",
          formattedDate,
          "",
          "",
          "",
          fermeInfo,
          "",
        ]);
        worksheet.mergeCells("F4:G4");
        ["A4", "B4", "F4", "G4"].forEach((cell) => {
          const c = worksheet.getCell(cell);
          c.font = { bold: true, size: 10 };
          c.border = {
            top: mediumBorder,
            bottom: mediumBorder,
            left: mediumBorder,
            right: mediumBorder,
          };
        });

        // EQUIPE row
        const equipeRow = worksheet.addRow([
          "EQUIPE:",
          teamName,
          "",
          "",
          "",
          "Nbr Ouvriers : " + rows.length,
          "",
        ]);
        equipeRow.height = 18;
        worksheet.mergeCells("F5:G5");
        ["A5", "B5", "F5", "G5"].forEach((cell) => {
          const c = worksheet.getCell(cell);
          c.font = { bold: true, size: 11 };
          c.fill = lightGrayFill;
          c.border = {
            top: mediumBorder,
            bottom: mediumBorder,
            left: mediumBorder,
            right: mediumBorder,
          };
        });

        worksheet.addRow([]);

        // Header row
        const headerRow = worksheet.addRow([
          "Code",
          "Nom et Prénom",
          "Tâche",
          "Entrée",
          "Sortie",
          "Heures",
          "Normal",
        ]);
        headerRow.height = 20;
        headerRow.eachCell((cell) => {
          cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
          cell.fill = darkGrayFill;
          cell.alignment = {
            horizontal: "center",
            vertical: "center",
            wrapText: true,
          };
          cell.border = {
            top: thickBorder,
            bottom: thickBorder,
            left: thickBorder,
            right: thickBorder,
          };
        });

        // Data rows
        rows.forEach(({ row, rowId }, rowIdx) => {
          const dataRow = worksheet.addRow([
            getRowValue(row, "C"),
            getRowValue(row, "D"),
            tasks[rowId] || "",
            getRowValue(row, "L"),
            getRowValue(row, "M"),
            getRowValue(row, "AE"),
            heuresReal[rowId] || "",
          ]);
          dataRow.height = 18;
          const isAlternate = rowIdx % 2 === 1;
          dataRow.eachCell((cell) => {
            cell.font = { size: 10 };
            cell.fill = isAlternate
              ? lightGrayFill
              : {
                  type: "pattern" as const,
                  pattern: "solid" as const,
                  fgColor: { argb: "FFFFFFFF" },
                };
            cell.alignment = {
              vertical: "center",
              horizontal:
                cell.column && ["F", "G"].includes(cell.column.letter)
                  ? "center"
                  : "left",
              wrapText: true,
            };
            cell.border = {
              top: thickBorder,
              bottom: thickBorder,
              left: thickBorder,
              right: thickBorder,
            };
          });
        });

        // Totals
        const totalFinca = rows.reduce((sum, { row }) => {
          const val = row["AE"] ? parseFloat(String(row["AE"])) : 0;
          return sum + (isNaN(val) ? 0 : val);
        }, 0);

        const totalHeures = rows.reduce((sum, { rowId }) => {
          const val = heuresReal[rowId] ? parseFloat(heuresReal[rowId]) : 0;
          return sum + (isNaN(val) ? 0 : val);
        }, 0);

        worksheet.addRow([]);

        const totalRow1 = worksheet.addRow([
          "Total des heures travaillées (nRéel):",
          "",
          "",
          "",
          "",
          totalFinca.toString(),
          "",
        ]);
        worksheet.mergeCells(`A${totalRow1.number}:C${totalRow1.number}`);
        totalRow1.eachCell((cell) => {
          cell.font = { bold: true, size: 10 };
          cell.fill = lightGrayFill;
          cell.border = {
            top: mediumBorder,
            bottom: mediumBorder,
            left: mediumBorder,
            right: mediumBorder,
          };
        });

        const totalRow2 = worksheet.addRow([
          "Totale heure pointée par responsable ferme:",
          "",
          "",
          "",
          "",
          totalHeures.toString(),
          "",
        ]);
        worksheet.mergeCells(`A${totalRow2.number}:C${totalRow2.number}`);
        totalRow2.eachCell((cell) => {
          cell.font = { bold: true, size: 10 };
          cell.fill = lightGrayFill;
          cell.border = {
            top: mediumBorder,
            bottom: mediumBorder,
            left: mediumBorder,
            right: mediumBorder,
          };
        });

        worksheet.addRow([]);

        // Signature section
        const signatureRow = worksheet.addRow([
          "Signature & Chef ferme",
          "",
          "",
          "",
          "",
          "",
          "",
        ]);
        signatureRow.height = 18;
        worksheet.mergeCells(`A${signatureRow.number}:G${signatureRow.number}`);
        const signatureCell = worksheet.getCell(`A${signatureRow.number}`);
        signatureCell.font = { bold: true, size: 10 };
        signatureCell.fill = lightGrayFill;
        signatureCell.alignment = {
          horizontal: "left",
          vertical: "center",
          wrapText: true,
        };
        signatureCell.border = {
          top: mediumBorder,
          bottom: mediumBorder,
          left: mediumBorder,
          right: mediumBorder,
        };

        worksheet.addRow([]);

        const nameRow = worksheet.addRow([
          "Nom & prénom:",
          "",
          "",
          "",
          "",
          "",
          "",
        ]);
        nameRow.height = 76;
        worksheet.mergeCells(`A${nameRow.number}:G${nameRow.number}`);
        const nameCell = worksheet.getCell(`A${nameRow.number}`);
        nameCell.font = { bold: true, size: 10 };
        nameCell.fill = {
          type: "pattern" as const,
          pattern: "solid" as const,
          fgColor: { argb: "FFFFFFFF" },
        };
        nameCell.alignment = {
          horizontal: "left",
          vertical: "top",
          wrapText: true,
        };
        nameCell.border = {
          top: mediumBorder,
          bottom: mediumBorder,
          left: mediumBorder,
          right: mediumBorder,
        };
      });

      // Download
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `CAMPO_AROMA_SELECTED_${new Date().toISOString().split("T")[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export error:", error);
      setExportError(
        language === "fr"
          ? "Erreur lors de l'export des travailleurs sélectionnés"
          : "خطأ في تصدير العمال المحددين",
      );
    } finally {
      setIsExporting(false);
    }
  }, [
    selectedWorkers,
    filteredData,
    baseFilteredData,
    tasks,
    heuresReal,
    getRowValue,
    language,
  ]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <DialogTitle className="sr-only">
            {language === "fr" ? "Gestion des Tâches" : "إدارة المهام"}
          </DialogTitle>
          <div className="flex items-center gap-4">
            <div className="bg-blue-100 text-blue-900 px-4 py-2 rounded-lg font-semibold">
              {language === "fr"
                ? `Total: ${filteredData.length} travailleur(s)`
                : `المجموع: ${filteredData.length} عامل`}
            </div>
          </div>
        </DialogHeader>

        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Error Alert */}
          {exportError && (
            <div className="flex items-center gap-2 px-6 py-3 bg-red-50 border border-red-200 rounded-lg m-4 text-red-700">
              <AlertCircle size={18} />
              <span className="text-sm">{exportError}</span>
              <button
                onClick={() => setExportError(null)}
                className="ml-auto text-red-600 hover:text-red-700"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Filters */}
          <FilterToolbar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            equipeFilter={equipeFilter}
            onEquipeChange={setEquipeFilter}
            equipeOptions={equipeOptions}
            fincaFilter={fincaFilter}
            onFincaChange={setFincaFilter}
            fincaOptions={fincaOptions}
            onClearFilters={handleClearFilters}
            hasActiveFilters={
              searchTerm !== "" || equipeFilter !== "" || fincaFilter !== ""
            }
            language={language}
          />

          {/* Table */}
          <WorkerTable
            data={filteredData}
            baseData={baseFilteredData}
            selectedWorkers={selectedWorkers}
            onSelectWorker={handleSelectWorker}
            onSelectAll={handleSelectAll}
            tasks={tasks}
            onTaskChange={handleTaskChange}
            heuresReal={heuresReal}
            getRowValue={getRowValue}
            language={language}
          />

          {/* Action Bar */}
          <ActionBar
            selectedCount={selectedWorkers.size}
            bulkTaskInput={bulkTaskInput}
            onBulkTaskChange={setBulkTaskInput}
            onBulkApply={handleBulkApply}
            heuResInput={heuResInput}
            onHeuResChange={setHeuResInput}
            onHeuResApply={handleHeuResApply}
            isExporting={isExporting}
            onExport={handleExportToExcel}
            onExportSelected={handleExportSelectedWorkers}
            language={language}
          />

          {/* Footer Info */}
          {filteredData.length > 0 && (
            <div className="px-4 py-2 text-xs text-gray-500 bg-gray-50 border-t border-gray-200">
              {language === "fr"
                ? `${filteredData.length} travailleur(s) affiché(s), ${selectedWorkers.size} sélectionné(s)`
                : `${filteredData.length} عامل معروض، ${selectedWorkers.size} محدد`}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
