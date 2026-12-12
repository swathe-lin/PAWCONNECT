import { useEffect, useRef } from "react";
import { Download, Printer } from "lucide-react";

export default function PawHealthCertificateCard({
  certificate = {},
  vetName = "Dr. Hana",
  clinicName = "PawConnect Veterinary Care",
}) {
  const canvasRef = useRef(null);

  const safeCert =
    certificate && typeof certificate === "object" ? certificate : {};

  const petName = (safeCert.petName || "Buddy").trim();
  const ownerName = (safeCert.ownerName || safeCert.adopterName || "Adopter").trim();
  const certId =
    safeCert.certificateId ||
    safeCert.id ||
    `PHC-2026-${String(petName.length * 137 + 104).padStart(4, "0")}`;
  const issueDate =
    safeCert.issuedDate ||
    safeCert.issueDate ||
    safeCert.date ||
    new Date().toISOString().slice(0, 10);
  const validityDate = safeCert.validityDate || "30 Days from Issue";
  const healthStatus = (safeCert.healthStatus || "Fit & Healthy").trim();
  const diagnosisText = (
    safeCert.diagnosis ||
    "General clinical examination satisfactory; no acute illness detected."
  ).trim();
  const treatmentNotes = (
    safeCert.notes ||
    safeCert.treatment ||
    safeCert.examinationSummary ||
    "Cleared for routine care; preventive and wellness guidelines reviewed."
  ).trim();
  const doctorLabel = (safeCert.vetName || vetName || "Veterinarian").trim();
  const formattedDoctor = doctorLabel.toLowerCase().startsWith("dr.")
    ? doctorLabel
    : `Dr. ${doctorLabel}`;
  const clinicLabel = (safeCert.clinicName || clinicName || "PawConnect Veterinary Care").trim();

  const drawHealthCertificate = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const w = 1360;
    const h = 920;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    // Clean clinical background
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#F8FCFF");
    bg.addColorStop(0.55, "#F1F8FC");
    bg.addColorStop(1, "#E5F0F8");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Outer navy & teal borders
    ctx.strokeStyle = "#0F3D5E";
    ctx.lineWidth = 9;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    ctx.strokeStyle = "#0D9488";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(34, 34, w - 68, h - 68);

    // Top-left clinic header
    ctx.textAlign = "left";
    ctx.fillStyle = "#0F3D5E";
    ctx.font = "800 36px Georgia, serif";
    ctx.fillText("PawConnect VetCare", 76, 102);

    ctx.fillStyle = "#0F766E";
    ctx.font = "700 15px sans-serif";
    ctx.fillText(clinicLabel.toUpperCase(), 78, 128);

    // Top-right certificate metadata
    ctx.textAlign = "right";
    ctx.fillStyle = "#0F3D5E";
    ctx.font = "800 16px sans-serif";
    ctx.fillText(`CERT ID: ${certId}`, w - 76, 96);
    ctx.fillStyle = "#475569";
    ctx.font = "600 15px sans-serif";
    ctx.fillText(`Issued: ${issueDate}  •  Valid: ${validityDate}`, w - 76, 122);

    // Center title
    const cx = w / 2;
    ctx.textAlign = "center";
    ctx.fillStyle = "#0F3D5E";
    ctx.font = "800 52px Georgia, serif";
    ctx.fillText("VETERINARY HEALTH CERTIFICATE", cx, 212);

    ctx.fillStyle = "#0D9488";
    ctx.font = "700 19px sans-serif";
    ctx.fillText("CLINICAL WELLNESS & MEDICAL CLEARANCE RECORD", cx, 248);

    // Patient & Guardian
    ctx.fillStyle = "#334155";
    ctx.font = "500 22px Georgia, serif";
    ctx.fillText("This certifies that the veterinary patient", cx, 308);

    ctx.fillStyle = "#0F3D5E";
    ctx.font = "800 54px Georgia, serif";
    ctx.fillText(petName, cx, 368);

    ctx.fillStyle = "#475569";
    ctx.font = "500 20px Georgia, serif";
    ctx.fillText(`Guardian / Adopter: ${ownerName}`, cx, 408);

    // Health status badge
    const statusLabel = `HEALTH STATUS: ${healthStatus.toUpperCase()}`;
    ctx.font = "800 19px sans-serif";
    const badgeW = Math.max(300, ctx.measureText(statusLabel).width + 56);
    ctx.fillStyle = "#CCFBF1";
    ctx.beginPath();
    ctx.roundRect(cx - badgeW / 2, 430, badgeW, 42, 21);
    ctx.fill();

    ctx.fillStyle = "#0F766E";
    ctx.fillText(statusLabel, cx, 458);

    // Diagnosis & Clinical Notes cards
    ctx.textAlign = "left";
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.roundRect(90, 502, w - 180, 86, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0F766E";
    ctx.font = "800 13px sans-serif";
    ctx.fillText("DIAGNOSIS / EXAMINATION FINDINGS", 114, 528);
    ctx.fillStyle = "#0F172A";
    ctx.font = "600 19px sans-serif";
    ctx.fillText(diagnosisText.slice(0, 96), 114, 560);

    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(90, 604, w - 180, 92, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0F766E";
    ctx.font = "800 13px sans-serif";
    ctx.fillText("CLINICAL NOTES & TREATMENT / CARE SUMMARY", 114, 630);
    ctx.fillStyle = "#0F172A";
    ctx.font = "600 19px sans-serif";
    ctx.fillText(treatmentNotes.slice(0, 96), 114, 662);

    // Footer & Vet Signature
    ctx.textAlign = "left";
    ctx.fillStyle = "#475569";
    ctx.font = "500 16px sans-serif";
    ctx.fillText("Issued via PawConnect Veterinarian Portal", 90, 815);

    ctx.textAlign = "center";
    ctx.fillStyle = "#0F3D5E";
    ctx.font = 'italic 700 34px "Brush Script MT", "Segoe Script", cursive';
    ctx.fillText(formattedDoctor, w - 250, 780);

    ctx.strokeStyle = "#64748B";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w - 395, 794);
    ctx.lineTo(w - 105, 794);
    ctx.stroke();

    ctx.fillStyle = "#334155";
    ctx.font = "600 15px Georgia, serif";
    ctx.fillText("Attending Veterinarian Signature", w - 250, 818);

    return canvas;
  };

  useEffect(() => {
    drawHealthCertificate();
  }, [
    petName,
    ownerName,
    certId,
    issueDate,
    validityDate,
    healthStatus,
    diagnosisText,
    treatmentNotes,
    formattedDoctor,
    clinicLabel,
  ]);

  const handleDownload = () => {
    const canvas = drawHealthCertificate();
    if (!canvas) return;
    const link = document.createElement("a");
    const safePet = petName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    link.download = `PawConnect-Health-Certificate-${safePet}-${certId}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div style={{ display: "grid", gap: "14px" }}>
      <div
        style={{
          borderRadius: "14px",
          overflow: "hidden",
          border: "1px solid var(--brand-border)",
          boxShadow: "0 10px 24px rgba(15, 61, 94, 0.12)",
          backgroundColor: "#F8FCFF",
        }}
      >
        <canvas
          ref={canvasRef}
          style={{ width: "100%", height: "auto", display: "block" }}
        />
      </div>

      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        <button
          type="button"
          onClick={handleDownload}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            backgroundColor: "#0F766E",
            color: "#FFFFFF",
            border: "none",
            borderRadius: "10px",
            padding: "10px 16px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <Download size={16} /> Download Health Certificate (PNG)
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            backgroundColor: "#FFFFFF",
            color: "#0F3D5E",
            border: "1px solid var(--brand-border)",
            borderRadius: "10px",
            padding: "10px 16px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <Printer size={16} /> Print / Save PDF
        </button>
      </div>
    </div>
  );
}