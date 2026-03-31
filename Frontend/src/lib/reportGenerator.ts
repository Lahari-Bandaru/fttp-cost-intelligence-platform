import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { EstimationResult } from "./costEngine";

export function generateReport(result: EstimationResult) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Title
  doc.setFontSize(20);
  doc.setTextColor(0, 180, 150);
  doc.text("FTTP Cost Estimation Report", pageWidth / 2, 20, { align: "center" });

  doc.setFontSize(10);
  doc.setTextColor(120, 120, 120);
  doc.text(`Generated: ${new Date(result.timestamp).toLocaleString()}`, pageWidth / 2, 28, { align: "center" });

  // Input Parameters
  doc.setFontSize(14);
  doc.setTextColor(40, 40, 40);
  doc.text("Input Parameters", 14, 42);

  autoTable(doc, {
    startY: 46,
    head: [["Parameter", "Value"]],
    body: [
      ["Location Type", result.input.locationType],
      ["Distance", `${result.input.distance.toFixed(2)} km`],
      ["Terrain", result.input.terrain],
      ["Infrastructure", result.input.infrastructure],
      ["Start Coordinates", `${result.input.latitude.toFixed(4)}, ${result.input.longitude.toFixed(4)}`],
      ...(result.input.endLatitude != null
        ? [["End Coordinates", `${result.input.endLatitude.toFixed(4)}, ${result.input.endLongitude!.toFixed(4)}`]]
        : []),
    ],
    theme: "striped",
    headStyles: { fillColor: [0, 180, 150] },
  });

  // Key Metrics
  const metricsY = (doc as any).lastAutoTable.finalY + 12;
  doc.setFontSize(14);
  doc.text("Key Metrics", 14, metricsY);

  autoTable(doc, {
    startY: metricsY + 4,
    head: [["Metric", "Value"]],
    body: [
      ["Total Estimated Cost", `£${result.totalCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}`],
      ["Risk Score", `${(result.riskScore * 100).toFixed(0)}%`],
      ["Confidence", `${(result.confidence * 100).toFixed(1)}%`],
    ],
    theme: "striped",
    headStyles: { fillColor: [0, 180, 150] },
  });

  // Cost Breakdown
  const breakdownY = (doc as any).lastAutoTable.finalY + 12;
  doc.setFontSize(14);
  doc.text("Cost Breakdown", 14, breakdownY);

  autoTable(doc, {
    startY: breakdownY + 4,
    head: [["Component", "Cost (£)"]],
    body: result.breakdown.map((b) => [b.label, `£${b.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`]),
    theme: "striped",
    headStyles: { fillColor: [0, 180, 150] },
  });

  // Anomalies
  if (result.anomalies.length > 0) {
    const anomalyY = (doc as any).lastAutoTable.finalY + 12;
    doc.setFontSize(14);
    doc.text("Anomalies", 14, anomalyY);

    autoTable(doc, {
      startY: anomalyY + 4,
      head: [["Severity", "Description"]],
      body: result.anomalies.map((a) => [a.type.toUpperCase(), a.message]),
      theme: "striped",
      headStyles: { fillColor: [220, 100, 50] },
    });
  }

  // Recommendations
  if (result.recommendations.length > 0) {
    const recY = (doc as any).lastAutoTable.finalY + 12;
    doc.setFontSize(14);
    doc.text("Recommendations", 14, recY);

    autoTable(doc, {
      startY: recY + 4,
      head: [["Suggestion", "Potential Savings"]],
      body: result.recommendations.map((r) => [
        r.suggestion,
        `£${r.savings.toLocaleString(undefined, { maximumFractionDigits: 0 })} (${r.savingsPercent}%)`,
      ]),
      theme: "striped",
      headStyles: { fillColor: [0, 150, 130] },
    });
  }

  // Explanation
  const expY = (doc as any).lastAutoTable.finalY + 12;
  if (expY < 260) {
    doc.setFontSize(14);
    doc.text("AI Explanation", 14, expY);
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    const lines = doc.splitTextToSize(result.explanation, pageWidth - 28);
    doc.text(lines, 14, expY + 6);
  }

  doc.save(`FTTP_Report_${new Date(result.timestamp).toISOString().slice(0, 10)}.pdf`);
}
