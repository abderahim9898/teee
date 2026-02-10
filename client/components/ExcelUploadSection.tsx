import { useState } from "react";
import { Upload, AlertCircle, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const ADMIN_PASSWORD = "ADMIN123";

interface ExcelUploadSectionProps {
  language?: "ar" | "fr";
}

export default function ExcelUploadSection({
  language = "fr",
}: ExcelUploadSectionProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<
    "idle" | "success" | "error"
  >("idle");
  const [uploadMessage, setUploadMessage] = useState("");
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (
      !file.name.endsWith(".xlsx") &&
      !file.name.endsWith(".xls") &&
      !file.name.endsWith(".csv")
    ) {
      setUploadStatus("error");
      setUploadMessage(
        language === "fr"
          ? "Veuillez sélectionner un fichier Excel (.xlsx, .xls) ou CSV"
          : "يرجى تحديد ملف Excel (.xlsx, .xls) أو CSV",
      );
      return;
    }

    setSelectedFile(file);
    setShowPasswordDialog(true);
    setPasswordInput("");
  };

  const handlePasswordSubmit = async () => {
    if (passwordInput !== ADMIN_PASSWORD) {
      setUploadStatus("error");
      setUploadMessage(
        language === "fr" ? "Mot de passe incorrect" : "كلمة المرور غير صحيحة",
      );
      setPasswordInput("");
      setShowPasswordDialog(false);
      return;
    }

    setShowPasswordDialog(false);
    await performFileUpload(selectedFile!);
  };

  const performFileUpload = async (file: File) => {
    setIsUploading(true);
    setUploadStatus("idle");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload-excel", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error ||
            (language === "fr"
              ? "Erreur lors du téléchargement"
              : "خطأ في التحميل"),
        );
      }

      const data = await response.json();
      setUploadStatus("success");
      setUploadMessage(
        language === "fr"
          ? `${data.rowsAdded} lignes ajoutées avec succès`
          : `تمت إضافة ${data.rowsAdded} صفوف بنجاح`,
      );

      // Reset after 3 seconds
      setTimeout(() => {
        setUploadStatus("idle");
        setUploadMessage("");
        setSelectedFile(null);
      }, 3000);
    } catch (error) {
      setUploadStatus("error");
      setUploadMessage(
        error instanceof Error
          ? error.message
          : language === "fr"
            ? "Erreur lors du téléchargement"
            : "خطأ في التحميل",
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="bg-white border-2 border-dashed border-blue-300 rounded-xl p-8">
          <div className="text-center">
            <div className="flex justify-center mb-4" />

            <label className="inline-flex">
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileSelect}
                disabled={isUploading}
                className="hidden"
              />
              <button
                onClick={(e) => {
                  const input = (e.target as HTMLButtonElement)
                    .previousElementSibling as HTMLInputElement;
                  input.click();
                }}
                disabled={isUploading}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg font-bold transition-colors cursor-pointer inline-flex items-center gap-2"
              >
                <Upload size={20} />
                {isUploading
                  ? language === "fr"
                    ? "Téléchargement..."
                    : "جاري التحميل..."
                  : language === "fr"
                    ? "Sélectionner un Fichier"
                    : "اختر ملف"}
              </button>
            </label>

            {/* Status Messages */}
            {uploadStatus === "success" && (
              <div className="mt-4 flex items-center justify-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                <Check size={20} className="text-green-600" />
                <span className="text-green-700 font-semibold">
                  {uploadMessage}
                </span>
              </div>
            )}

            {uploadStatus === "error" && (
              <div className="mt-4 flex items-center justify-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle size={20} className="text-red-600" />
                <span className="text-red-700 font-semibold">
                  {uploadMessage}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Password Dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {language === "fr"
                ? "Entrez le mot de passe admin"
                : "أدخل كلمة المرور الإدارية"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              type="password"
              placeholder={language === "fr" ? "Mot de passe" : "كلمة المرور"}
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handlePasswordSubmit();
                }
              }}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowPasswordDialog(false);
                setSelectedFile(null);
                setPasswordInput("");
              }}
            >
              {language === "fr" ? "Annuler" : "إلغاء"}
            </Button>
            <Button onClick={handlePasswordSubmit}>
              {language === "fr" ? "Confirmer" : "تأكيد"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
