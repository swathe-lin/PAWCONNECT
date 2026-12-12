import { useEffect, useRef } from "react";
import { Download, Printer } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function collectCandidateObjects(auth, userProp) {
  const candidates = [];
  const pushObj = (val) => {
    if (!val || typeof val !== "object") return;
    candidates.push(val);
    if (val.user && typeof val.user === "object") candidates.push(val.user);
    if (val.data && typeof val.data === "object") {
      candidates.push(val.data);
      if (val.data.user && typeof val.data.user === "object") {
        candidates.push(val.data.user);
      }
    }
  };

  pushObj(userProp);
  pushObj(auth);

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      const raw = localStorage.getItem(key);
      if (!raw || (!raw.startsWith("{") && !raw.startsWith("["))) continue;
      try {
        pushObj(JSON.parse(raw));
      } catch {
        // ignore non-JSON entries
      }
    }
  } catch {
    // ignore storage errors
  }

  return candidates;
}

function extractLoggedInUserName(auth, userProp) {
  const candidates = collectCandidateObjects(auth, userProp);

  for (const obj of candidates) {
    const direct =
      obj.fullName ||
      obj.full_name ||
      obj.name ||
      obj.displayName ||
      obj.display_name ||
      obj.adopterName ||
      obj.username ||
      obj.userName;

    if (typeof direct === "string" && direct.trim()) {
      return direct.trim();
    }

    const first = (obj.firstName || obj.first_name || "").trim();
    const last = (obj.lastName || obj.last_name || "").trim();
    if (first || last) {
      return `${first} ${last}`.trim();
    }
  }

  for (const obj of candidates) {
    if (typeof obj.email === "string" && obj.email.includes("@")) {
      const prefix = obj.email.split("@")[0].replace(/[._-]+/g, " ").trim();
      if (prefix) {
        return prefix.replace(/\b\w/g, (ch) => ch.toUpperCase());
      }
    }
  }

  return "";
}

function isHealthCertificateMode(variant, safeCert) {
  if (variant === "health") return true;
  if (variant === "adoption") return false;

  const rawType = String(
    safeCert.type || safeCert.certificateType || safeCert.category || ""
  ).toUpperCase();
  if (
    rawType.includes("HEALTH") ||
    rawType.includes("VACCIN") ||
    rawType.includes("MEDICAL") ||
    rawType.includes("VET")
  ) {
    return true;
  }

  const pageText = (document.body?.innerText || "").toLowerCase();
  if (
    pageText.includes("veterinarian portal") &&
    pageText.includes("health certificates")
  ) {
    return true;
  }

  return false;
}

export default function PawCertificateCard({
  user: userProp = null,
  variant = "auto",
  certificate = {
    certificateId: "PC-2026-1187",
    adopterName: "",
    petName: "Buddy",
    adoptionDate: "09 Dec 2026",
    petType: "Dog",
    species: "Canine",
  },
}) {
  const auth = useAuth();
  const canvasRef = useRef(null);

  const safeCert =
    certificate && typeof certificate === "object" ? certificate : {};
  const healthMode = isHealthCertificateMode(variant, safeCert);

  const loggedInName = extractLoggedInUserName(auth, userProp);
  const recipientName =
    safeCert.adopterName?.trim() ||
    safeCert.adopter?.trim() ||
    safeCert.ownerName?.trim() ||
    loggedInName ||
    "Adopter";
  const petName = safeCert.petName?.trim() || "Buddy";
  const certificateId =
    safeCert.certificateId ||
    safeCert.id ||
    (healthMode ? "PHC-2026-0412" : "PC-2026-1187");
  const adoptionDate =
    safeCert.adoptionDate ||
    safeCert.issuedDate ||
    safeCert.issueDate ||
    "09 Dec 2026";
  const petType = safeCert.petType || "Dog";
  const species = safeCert.species || "Canine";
  const healthStatus = (safeCert.healthStatus || "Fit & Healthy").trim();
  const clinicalSummary = (
    safeCert.diagnosis ||
    safeCert.notes ||
    safeCert.examinationSummary ||
    "Clinical examination normal; cleared for routine care & wellness."
  ).trim();

  const drawPaw = (
    ctx,
    cx,
    cy,
    r,
    color = "rgba(11, 31, 68, 0.13)",
    angle = 0,
    strokeColor = null
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = Math.max(1.5, r * 0.08);
    }

    ctx.beginPath();
    ctx.moveTo(-r * 0.68, r * 0.25);
    ctx.bezierCurveTo(-r * 0.75, -r * 0.12, -r * 0.28, -r * 0.25, 0, -r * 0.14);
    ctx.bezierCurveTo(r * 0.28, -r * 0.25, r * 0.75, -r * 0.12, r * 0.68, r * 0.25);
    ctx.bezierCurveTo(r * 0.62, r * 0.68, r * 0.22, r * 0.76, 0, r * 0.64);
    ctx.bezierCurveTo(-r * 0.22, r * 0.76, -r * 0.62, r * 0.68, -r * 0.68, r * 0.25);
    ctx.closePath();
    ctx.fill();
    if (strokeColor) ctx.stroke();

    const toes = [
      { x: -r * 0.62, y: -r * 0.42, rx: r * 0.2, ry: r * 0.29, rot: -0.35 },
      { x: -r * 0.21, y: -r * 0.68, rx: r * 0.2, ry: r * 0.3, rot: -0.1 },
      { x: r * 0.21, y: -r * 0.68, rx: r * 0.2, ry: r * 0.3, rot: 0.1 },
      { x: r * 0.62, y: -r * 0.42, rx: r * 0.2, ry: r * 0.29, rot: 0.35 },
    ];

    toes.forEach(({ x, y, rx, ry, rot }) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      if (strokeColor) ctx.stroke();
      ctx.restore();
    });

    ctx.restore();
  };

  const drawHighResCertificate = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const w = 1360;
    const h = 920;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    // Background & borders (teal-accented for Health Certificate, gold/navy for Adoption Certificate)
    const bg = ctx.createLinearGradient(0, 0, w, h);
    if (healthMode) {
      bg.addColorStop(0, "#F8FCFF");
      bg.addColorStop(0.55, "#F0F8FC");
      bg.addColorStop(1, "#E3F0F7");
    } else {
      bg.addColorStop(0, "#FFFDF8");
      bg.addColorStop(0.55, "#FAF6EC");
      bg.addColorStop(1, "#F3EADB");
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = healthMode ? "#0F3D5E" : "#0B1F44";
    ctx.lineWidth = 9;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    ctx.strokeStyle = healthMode ? "#0D9488" : "#C89D3C";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(34, 34, w - 68, h - 68);

    // Top-right corner accent
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(w - 34, 34);
    ctx.lineTo(w - 34, 155);
    ctx.quadraticCurveTo(w - 110, 95, w - 185, 34);
    ctx.closePath();
    ctx.fillStyle = healthMode ? "#0F3D5E" : "#0B1F44";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w - 34, 118);
    ctx.quadraticCurveTo(w - 115, 78, w - 155, 34);
    ctx.strokeStyle = healthMode ? "#14B8A6" : "#D4AF37";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();

    // Bottom-left wave
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(34, h - 34);
    ctx.quadraticCurveTo(280, h - 220, 620, h - 34);
    ctx.closePath();
    ctx.fillStyle = healthMode ? "#0F3D5E" : "#0B1F44";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(34, h - 102);
    ctx.quadraticCurveTo(270, h - 258, 665, h - 34);
    ctx.lineTo(620, h - 34);
    ctx.quadraticCurveTo(280, h - 202, 34, h - 64);
    ctx.closePath();
    ctx.fillStyle = healthMode ? "#14B8A6" : "#D4AF37";
    ctx.fill();
    ctx.restore();

    // Soft background paws
    const bgPaws = [
      [120, 240, 22, -0.25],
      [215, 340, 17, 0.18],
      [135, 465, 21, -0.15],
      [230, 560, 16, 0.28],
      [285, 190, 16, 0.2],
      [410, 610, 18, -0.15],
      [560, 215, 14, 0.12],
      [780, 210, 15, -0.22],
      [915, 595, 18, 0.2],
      [1040, 240, 22, 0.25],
      [1155, 340, 17, -0.2],
      [1135, 535, 19, 0.16],
    ];
    bgPaws.forEach(([x, y, rad, ang]) =>
      drawPaw(ctx, x, y, rad, "rgba(11, 31, 68, 0.11)", ang)
    );

    // Top-left brand lockup
    const primaryDark = healthMode ? "#0F3D5E" : "#0B1F44";
    drawPaw(ctx, 112, 114, 26, primaryDark, -0.12, primaryDark);
    ctx.strokeStyle = primaryDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(158, 82);
    ctx.lineTo(158, 146);
    ctx.stroke();

    ctx.fillStyle = primaryDark;
    ctx.font = "800 38px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText("PawConnect", 176, 118);

    ctx.fillStyle = healthMode ? "#0F766E" : "#475569";
    ctx.font = "600 15px sans-serif";
    ctx.fillText(
      healthMode ? "Veterinary Care  •  Health  •  Wellness" : "Adopt  •  Care  •  Love",
      178,
      142
    );

    // Top-center Rosette Medal
    const cx = w / 2;
    const cy = 104;

    ctx.fillStyle = primaryDark;
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy + 28);
    ctx.lineTo(cx - 42, cy + 88);
    ctx.lineTo(cx - 18, cy + 74);
    ctx.lineTo(cx - 4, cy + 90);
    ctx.lineTo(cx, cy + 32);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + 20, cy + 28);
    ctx.lineTo(cx + 42, cy + 88);
    ctx.lineTo(cx + 18, cy + 74);
    ctx.lineTo(cx + 4, cy + 90);
    ctx.lineTo(cx, cy + 32);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = healthMode ? "#0D9488" : "#C89D3C";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 48, Math.PI * 0.2, Math.PI * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 48, Math.PI * 1.15, Math.PI * 1.8);
    ctx.stroke();

    ctx.fillStyle = healthMode ? "#2DD4BF" : "#EAB308";
    ctx.strokeStyle = healthMode ? "#0F766E" : "#854D0E";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawPaw(ctx, cx, cy + 1, 16, primaryDark, 0);

    // Top-right Motto
    ctx.fillStyle = primaryDark;
    ctx.font = "italic 600 22px Georgia, serif";
    ctx.textAlign = "right";
    ctx.fillText(
      healthMode ? "Healthy Paws," : "A Happier World",
      w - 155,
      102
    );
    ctx.fillText(
      healthMode ? "Happy Lives ♡" : "for Every Paw ♡",
      w - 155,
      130
    );

    // Main Title
    ctx.textAlign = "center";
    ctx.fillStyle = primaryDark;
    ctx.font = healthMode ? "800 50px Georgia, serif" : "800 60px Georgia, serif";
    ctx.fillText(
      healthMode ? "VETERINARY HEALTH" : "PET ADOPTION",
      cx,
      246
    );

    ctx.fillStyle = healthMode ? "#0F766E" : "#1E3A8A";
    ctx.font = "700 25px Georgia, serif";
    ctx.fillText("—   CERTIFICATE   —", cx, 288);

    if (healthMode) {
      // Health Certificate body
      ctx.fillStyle = "#334155";
      ctx.font = "500 23px Georgia, serif";
      ctx.fillText("This certifies that patient", cx, 340);

      ctx.fillStyle = "#081A3A";
      ctx.font = 'italic 700 74px "Brush Script MT", "Segoe Script", cursive';
      ctx.fillText(petName, cx, 424);

      ctx.fillStyle = "#334155";
      ctx.font = "500 22px Georgia, serif";
      ctx.fillText(`Under the care of guardian ${recipientName}`, cx, 476);

      const pillText = `🩺  ${healthStatus.toUpperCase()}  🩺`;
      ctx.font = "700 28px Georgia, serif";
      const pillW = Math.max(300, ctx.measureText(pillText).width + 64);
      ctx.fillStyle = "#CCFBF1";
      ctx.beginPath();
      ctx.roundRect(cx - pillW / 2, 502, pillW, 54, 27);
      ctx.fill();

      ctx.fillStyle = "#0F766E";
      ctx.fillText(pillText, cx, 538);

      ctx.fillStyle = "#475569";
      ctx.font = "italic 500 21px Georgia, serif";
      ctx.fillText(clinicalSummary.slice(0, 78), cx, 612);
      ctx.fillText("Verified clinical wellness & preventive record.", cx, 644);
    } else {
      // Adoption Certificate body
      ctx.fillStyle = "#334155";
      ctx.font = "500 24px Georgia, serif";
      ctx.fillText("This is to certify that", cx, 342);

      ctx.fillStyle = "#081A3A";
      ctx.font = 'italic 700 78px "Brush Script MT", "Segoe Script", cursive';
      ctx.fillText(recipientName, cx, 430);

      ctx.fillStyle = "#334155";
      ctx.font = "500 24px Georgia, serif";
      ctx.fillText("has officially adopted a loving companion and", cx, 486);
      ctx.fillText("is now a proud pet parent of", cx, 520);

      const pillText = `🐾  ${petName}  🐾`;
      ctx.font = "700 32px Georgia, serif";
      const pillW = Math.max(280, ctx.measureText(pillText).width + 64);
      ctx.fillStyle = "#E2E8F0";
      ctx.beginPath();
      ctx.roundRect(cx - pillW / 2, 540, pillW, 56, 28);
      ctx.fill();

      ctx.fillStyle = "#081A3A";
      ctx.fillText(pillText, cx, 578);

      ctx.fillStyle = "#475569";
      ctx.font = "italic 500 22px Georgia, serif";
      ctx.fillText("Thank you for giving a forever home and", cx, 638);
      ctx.fillText("making a difference in their life. ♡", cx, 670);
    }

    // Right metadata
    ctx.textAlign = "left";
    const metaX = 1045;
    let metaY = 385;
    const rows = healthMode
      ? [
          ["Certificate ID", certificateId],
          ["Issued Date", adoptionDate],
          ["Pet Type", petType],
          ["Health Status", healthStatus],
        ]
      : [
          ["Adoption ID", certificateId],
          ["Adoption Date", adoptionDate],
          ["Pet Type", petType],
          ["Species", species],
        ];

    rows.forEach(([label, val]) => {
      ctx.fillStyle = "#64748B";
      ctx.font = "600 15px sans-serif";
      ctx.fillText(label, metaX, metaY);
      ctx.fillStyle = "#081A3A";
      ctx.font = "800 20px sans-serif";
      ctx.fillText(String(val), metaX, metaY + 24);
      metaY += 68;
    });

    // Bottom-left tagline
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 17px sans-serif";
    ctx.fillText(
      healthMode ? "— HEALTH  •  CARE  •  WELLNESS —" : "— ADOPT  •  LOVE  •  CARE —",
      68,
      h - 54
    );

    // Bottom-right signature & seal
    ctx.textAlign = "center";
    ctx.fillStyle = "#081A3A";
    ctx.font = 'italic 700 36px "Brush Script MT", "Segoe Script", cursive';
    ctx.fillText(healthMode ? "PawConnect VetCare" : "PawConnect Team", 965, 792);

    ctx.strokeStyle = "#64748B";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(845, 806);
    ctx.lineTo(1085, 806);
    ctx.stroke();

    ctx.fillStyle = "#334155";
    ctx.font = "600 16px Georgia, serif";
    ctx.fillText(
      healthMode ? "Attending Veterinarian" : "Authorized Signature",
      965,
      832
    );

    ctx.save();
    ctx.translate(1195, 782);
    ctx.fillStyle = primaryDark;
    ctx.strokeStyle = healthMode ? "#2DD4BF" : "#D4AF37";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = healthMode ? "#5EEAD4" : "#FACC15";
    ctx.font = "800 10px sans-serif";
    ctx.fillText("PAWCONNECT", 0, -14);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 11px sans-serif";
    ctx.fillText(healthMode ? "VET" : "ANIMAL", 0, 4);
    ctx.fillText(healthMode ? "CARE" : "RESCUE", 0, 19);
    ctx.restore();

    return canvas;
  };

  useEffect(() => {
    drawHighResCertificate();
  }, [
    healthMode,
    recipientName,
    petName,
    certificateId,
    adoptionDate,
    petType,
    species,
    healthStatus,
    clinicalSummary,
  ]);

  const handleDownload = () => {
    const canvas = drawHighResCertificate();
    if (!canvas) return;
    const link = document.createElement("a");
    const prefix = healthMode ? "Health-Certificate" : "Certificate";
    const safeUser = recipientName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const safePet = petName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    link.download = `PawConnect-${prefix}-${safeUser}-${safePet}.png`;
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
          boxShadow: "0 10px 24px rgba(11, 31, 68, 0.12)",
          backgroundColor: healthMode ? "#F8FCFF" : "#FFFDF8",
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
            backgroundColor: healthMode ? "#0F766E" : "var(--brand-primary)",
            color: "#FFFFFF",
            border: "none",
            borderRadius: "10px",
            padding: "10px 16px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <Download size={16} />{" "}
          {healthMode
            ? "Download Health Certificate (PNG)"
            : "Download Certificate (PNG)"}
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            backgroundColor: "#FFFFFF",
            color: "var(--brand-navy)",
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