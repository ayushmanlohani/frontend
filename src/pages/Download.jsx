import React, { useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { toPng } from "html-to-image";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

// --- SVG -> PNG Helper ---
const svgToPngDataUrl = (svgEl, scale = 2) =>
    new Promise((resolve, reject) => {
        try {
            if (!svgEl) return reject(new Error("Chart SVG not found"));
            const rect = svgEl.getBoundingClientRect();
            const width = Math.max(1, Math.floor(rect.width));
            const height = Math.max(1, Math.floor(rect.height));
            const cloned = svgEl.cloneNode(true);
            cloned.setAttribute("xmlns", "http://www.w3.org/2000/svg");
            cloned.setAttribute("width", `${width}`);
            cloned.setAttribute("height", `${height}`);
            const svgData = new XMLSerializer().serializeToString(cloned);
            const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
            const url = URL.createObjectURL(svgBlob);
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement("canvas");
                canvas.width = Math.floor(width * scale);
                canvas.height = Math.floor(height * scale);
                const ctx = canvas.getContext("2d");
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                URL.revokeObjectURL(url);
                resolve(canvas.toDataURL("image/png"));
            };
            img.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
            img.src = url;
        } catch (e) { reject(e); }
    });

// --- Recommendation Generator ---
const getRecommendations = (results, userData, lang = "en") => {
    const recs = [];

    if (lang === "en") {
        if (results.bmi > 25) {
            recs.push({ emoji: "⚖️", title: "Weight Management", text: `Your BMI is ${results.bmi}. Consider losing 5-10% of body weight to reduce diabetes risk.` });
        }
        if (userData.exercise === "No") {
            recs.push({ emoji: "🏃", title: "Start Exercise", text: "Aim for at least 150 minutes of moderate exercise per week to reduce heart disease risk by up to 30%." });
        }
        if (userData.smoking_history === "Yes") {
            recs.push({ emoji: "🚭", title: "Stop Smoking", text: "Quitting smoking can reduce heart disease risk by up to 50% within one year." });
        }
        if (Number(userData.alcohol_consumption) > 7) {
            recs.push({ emoji: "🍺", title: "Reduce Alcohol", text: `You consume ${userData.alcohol_consumption} drinks/week. Limit to 7 or fewer for better cardiovascular health.` });
        }
        if (Number(userData.fruit_consumption) < 20 || Number(userData.green_vegetables_consumption) < 20) {
            recs.push({ emoji: "🥗", title: "Improve Diet", text: "Increase fruits and vegetables to 5+ servings daily. Reduce fried food intake." });
        }
        recs.push({ emoji: "🩺", title: "Regular Checkups", text: "Schedule annual health screenings to monitor blood pressure, blood sugar, and cholesterol." });
        recs.push({ emoji: "📊", title: "Monitor Health", text: "Track your health metrics regularly, especially given your current risk levels." });
    } else {
        // Hindi
        if (results.bmi > 25) {
            recs.push({ emoji: "⚖️", title: "वजन प्रबंधन", text: `आपका BMI ${results.bmi} है। डायबिटीज़ का खतरा कम करने के लिए 5-10% वजन कम करें।` });
        }
        if (userData.exercise === "No") {
            recs.push({ emoji: "🏃", title: "व्यायाम शुरू करें", text: "हर हफ्ते कम से कम 150 मिनट व्यायाम करें। इससे दिल की बीमारी का खतरा 30% तक कम हो सकता है।" });
        }
        if (userData.smoking_history === "Yes") {
            recs.push({ emoji: "🚭", title: "धूम्रपान बंद करें", text: "धूम्रपान छोड़ने से एक साल में दिल की बीमारी का खतरा 50% तक कम हो सकता है।" });
        }
        if (Number(userData.alcohol_consumption) > 7) {
            recs.push({ emoji: "🍺", title: "शराब कम करें", text: `आप ${userData.alcohol_consumption} ड्रिंक/सप्ताह पीते हैं। बेहतर स्वास्थ्य के लिए 7 या उससे कम रखें।` });
        }
        if (Number(userData.fruit_consumption) < 20 || Number(userData.green_vegetables_consumption) < 20) {
            recs.push({ emoji: "🥗", title: "आहार सुधारें", text: "रोजाना 5+ फल और सब्जियां खाएं। तला हुआ खाना कम करें।" });
        }
        recs.push({ emoji: "🩺", title: "नियमित जांच", text: "सालाना स्वास्थ्य जांच करवाएं — ब्लड प्रेशर, शुगर और कोलेस्ट्रॉल की निगरानी रखें।" });
        recs.push({ emoji: "📊", title: "स्वास्थ्य निगरानी", text: "अपने स्वास्थ्य मेट्रिक्स को नियमित रूप से ट्रैक करें।" });
    }

    return recs;
};

const Download = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const state = location.state || {};

    if (!state.results || !state.userData) {
        return (
            <div style={{
                fontFamily: "Inter, sans-serif",
                backgroundColor: "#f4f9fd",
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "40px 20px",
            }}>
                <div style={{
                    backgroundColor: "white",
                    borderRadius: "20px",
                    padding: "48px",
                    boxShadow: "0 10px 40px -10px rgba(0,0,0,0.08)",
                    textAlign: "center",
                    maxWidth: "420px",
                    border: "1px solid #f1f5f9",
                }}>
                    <div style={{ fontSize: "48px", marginBottom: "16px" }}>📄</div>
                    <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#1e293b", marginBottom: "10px" }}>
                        No Report Data Found
                    </h2>
                    <p style={{ fontSize: "13px", color: "#64748b", lineHeight: 1.6, marginBottom: "24px" }}>
                        Please complete the health assessment first.
                    </p>
                    <button
                        style={{
                            background: "linear-gradient(90deg,#18d4ba,#0ca7e8)",
                            color: "white",
                            padding: "12px 24px",
                            borderRadius: "10px",
                            fontSize: "14px",
                            fontWeight: 700,
                            border: "none",
                            cursor: "pointer",
                            boxShadow: "0 8px 20px -4px rgba(12,167,232,0.35)",
                        }}
                        onClick={() => navigate("/assessment")}
                    >
                        Go to Assessment →
                    </button>
                </div>
            </div>
        );
    }

    return <DownloadInner {...state} />;
};

const DownloadInner = ({ results, userData, simulation, projected, weightProjection, optimalResult, planItems }) => {
    const navigate = useNavigate();

    // --- STATE ---
    const [reportType, setReportType] = useState("Standard");
    const [lang, setLang] = useState("en");
    const [pdfLoading, setPdfLoading] = useState(false);
    const [pdfError, setPdfError] = useState("");

    // --- REFS ---
    const riskChartRef = useRef(null);
    const beforeAfterChartRef = useRef(null);
    const simpleReportRef = useRef(null);

    // --- DERIVED DATA ---
    const safeNum = (v, fb = 0) => (v == null || isNaN(Number(v)) ? fb : Number(v));
    const healthScore = useMemo(() => +(100 - (safeNum(results.diabetes_risk) + safeNum(results.heart_disease_risk)) / 2).toFixed(1), [results]);

    const chartRiskSummary = useMemo(() => [
        { name: "Diabetes", Risk: safeNum(results.diabetes_risk) },
        { name: "Heart Disease", Risk: safeNum(results.heart_disease_risk) },
    ], [results]);

    const chartBeforeAfter = useMemo(() => [
        { name: "Diabetes", Before: safeNum(results.diabetes_risk), After: safeNum(projected?.diabetes_risk, results.diabetes_risk) },
        { name: "Heart Disease", Before: safeNum(results.heart_disease_risk), After: safeNum(projected?.heart_disease_risk, results.heart_disease_risk) },
    ], [results, projected]);

    const hasSimulation = projected && (
        safeNum(projected.diabetes_risk) !== safeNum(results.diabetes_risk) ||
        safeNum(projected.heart_disease_risk) !== safeNum(results.heart_disease_risk)
    );

    const recommendations = useMemo(() => getRecommendations(results, userData, lang), [results, userData, lang]);

    // --- TRANSLATIONS ---
    const t = useMemo(() => {
        const dict = {
            en: {
                title: "Simple Health Summary",
                dia: "Diabetes Risk",
                heart: "Heart Disease Risk",
                score: "Health Score",
                recsTitle: "Personalized Recommendations",
                disc: "This report is for educational purposes only. Not a substitute for professional medical advice.",
                generated: "Generated by HealthGuard AI",
            },
            hi: {
                title: "सरल स्वास्थ्य रिपोर्ट",
                dia: "डायबिटीज़ जोखिम",
                heart: "दिल की बीमारी जोखिम",
                score: "हेल्थ स्कोर",
                recsTitle: "व्यक्तिगत सिफारिशें",
                disc: "यह रिपोर्ट केवल शैक्षिक उद्देश्य के लिए है। यह चिकित्सा सलाह का विकल्प नहीं है।",
                generated: "HealthGuard AI द्वारा निर्मित",
            }
        };
        return dict[lang];
    }, [lang]);

    // --- RISK HELPERS ---
    const getRiskColor = (v) => {
        if (v <= 30) return "#10b981";
        if (v <= 55) return "#f59e0b";
        if (v <= 75) return "#f97316";
        return "#ef4444";
    };

    const getRiskLevel = (v, language = "en") => {
        if (language === "hi") {
            if (v <= 30) return "कम";
            if (v <= 55) return "मध्यम";
            if (v <= 75) return "उच्च";
            return "गंभीर";
        }
        if (v <= 30) return "Low";
        if (v <= 55) return "Moderate";
        if (v <= 75) return "High";
        return "Critical";
    };

    const getRiskEmoji = (v) => {
        if (v <= 30) return "😊";
        if (v <= 55) return "😐";
        if (v <= 75) return "😟";
        return "😰";
    };

    // --- PDF GENERATION ---
    const downloadPDF = async () => {
        setPdfError("");
        setPdfLoading(true);

        try {
            await new Promise(r => setTimeout(r, 300));
            const doc = new jsPDF({ unit: "pt", format: "a4" });
            const pageW = doc.internal.pageSize.getWidth();
            const pageH = doc.internal.pageSize.getHeight();
            const margin = 40;

            if (reportType === "Simple") {
                // === SIMPLE REPORT ===
                if (!simpleReportRef.current) throw new Error("Simple report preview not found");
                const dataUrl = await toPng(simpleReportRef.current, {
                    cacheBust: true,
                    pixelRatio: 2,
                    backgroundColor: "#ffffff",
                });
                const imgProps = doc.getImageProperties(dataUrl);
                const pdfW = pageW - margin * 2;
                const pdfH = (imgProps.height * pdfW) / imgProps.width;
                doc.addImage(dataUrl, "PNG", margin, margin, pdfW, Math.min(pdfH, pageH - margin * 2));
                doc.save(`HealthGuard_Simple_${lang}_${Date.now()}.pdf`);

            } else {
                // === STANDARD REPORT (Full Detailed) ===
                let y = 40;

                // --- Header ---
                doc.setFillColor(14, 165, 233);
                doc.roundedRect(margin, y, pageW - margin * 2, 80, 10, 10, "F");
                doc.setTextColor(255, 255, 255);
                doc.setFontSize(22);
                doc.text("HealthGuard AI", pageW / 2, y + 35, { align: "center" });
                doc.setFontSize(11);
                doc.text("Comprehensive Health Risk Assessment Report", pageW / 2, y + 55, { align: "center" });
                y += 100;

                // --- Report Info ---
                doc.setTextColor(100, 116, 139);
                doc.setFontSize(9);
                doc.text(`Report Generated: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`, margin, y);
                doc.text(`Report ID: HG-${Date.now().toString(36).toUpperCase()}`, pageW - margin, y, { align: "right" });
                y += 25;

                // --- Section 1: Patient Details ---
                doc.setTextColor(15, 23, 42);
                doc.setFontSize(14);
                doc.text("1. Patient Details", margin, y);
                y += 15;

                autoTable(doc, {
                    startY: y,
                    head: [["Field", "Value"]],
                    body: [
                        ["Age Category", userData.age_category],
                        ["Sex", userData.sex],
                        ["Height", `${userData.height} cm`],
                        ["Weight", `${userData.weight} kg`],
                        ["BMI", `${results.bmi} (${results.bmi < 18.5 ? "Underweight" : results.bmi < 25 ? "Normal" : results.bmi < 30 ? "Overweight" : "Obese"})`],
                        ["General Health", userData.general_health],
                        ["Exercise", userData.exercise],
                        ["Smoking", userData.smoking_history],
                        ["Alcohol", `${userData.alcohol_consumption} drinks/week`],
                    ],
                    theme: "striped",
                    headStyles: { fillColor: [14, 165, 233], textColor: 255, fontStyle: "bold" },
                    styles: { fontSize: 10, cellPadding: 8 },
                    margin: { left: margin, right: margin },
                });
                y = doc.lastAutoTable.finalY + 25;

                // --- Section 2: Risk Analysis ---
                doc.setFontSize(14);
                doc.text("2. Risk Analysis", margin, y);
                y += 15;

                autoTable(doc, {
                    startY: y,
                    head: [["Metric", "Value", "Risk Level"]],
                    body: [
                        ["Diabetes Risk", `${results.diabetes_risk}%`, getRiskLevel(results.diabetes_risk)],
                        ["Heart Disease Risk", `${results.heart_disease_risk}%`, getRiskLevel(results.heart_disease_risk)],
                        ["Overall Health Score", `${healthScore}/100`, healthScore > 70 ? "Good" : healthScore > 40 ? "Fair" : "Poor"],
                    ],
                    theme: "striped",
                    headStyles: { fillColor: [14, 165, 233], textColor: 255, fontStyle: "bold" },
                    styles: { fontSize: 10, cellPadding: 8 },
                    margin: { left: margin, right: margin },
                });
                y = doc.lastAutoTable.finalY + 25;

                // --- Section 3: Risk Chart ---
                doc.setFontSize(14);
                doc.text("3. Risk Visualization", margin, y);
                y += 10;

                if (riskChartRef.current) {
                    try {
                        const svg = riskChartRef.current.querySelector("svg");
                        if (svg) {
                            const png = await svgToPngDataUrl(svg, 2);
                            const chartW = pageW - margin * 2;
                            const chartH = 180;
                            doc.addImage(png, "PNG", margin, y, chartW, chartH);
                            y += chartH + 15;
                        }
                    } catch (e) {
                        doc.setFontSize(10);
                        doc.text("Chart could not be rendered.", margin, y + 20);
                        y += 35;
                    }
                }

                // --- Section 4: Personalized Recommendations ---
                doc.setFontSize(14);
                doc.text("4. Personalized Recommendations", margin, y);
                y += 15;

                const recsEn = getRecommendations(results, userData, "en");
                autoTable(doc, {
                    startY: y,
                    head: [["", "Recommendation", "Details"]],
                    body: recsEn.map(r => [r.emoji, r.title, r.text]),
                    theme: "striped",
                    headStyles: { fillColor: [16, 185, 129], textColor: 255, fontStyle: "bold" },
                    styles: { fontSize: 9, cellPadding: 8 },
                    columnStyles: { 0: { cellWidth: 30, halign: "center" }, 1: { cellWidth: 120, fontStyle: "bold" } },
                    margin: { left: margin, right: margin },
                });
                y = doc.lastAutoTable.finalY + 25;

                // --- Section 5: Simulation Results (if available) ---
                if (hasSimulation) {
                    // Check if we need a new page
                    if (y > pageH - 300) {
                        doc.addPage();
                        y = 40;
                    }

                    doc.setFontSize(14);
                    doc.text("5. Lifestyle Simulation Results", margin, y);
                    y += 15;

                    autoTable(doc, {
                        startY: y,
                        head: [["Metric", "Before", "After", "Change"]],
                        body: [
                            [
                                "Diabetes Risk",
                                `${results.diabetes_risk}%`,
                                `${projected.diabetes_risk}%`,
                                `${(safeNum(projected.diabetes_risk) - safeNum(results.diabetes_risk)).toFixed(1)}%`,
                            ],
                            [
                                "Heart Disease Risk",
                                `${results.heart_disease_risk}%`,
                                `${projected.heart_disease_risk}%`,
                                `${(safeNum(projected.heart_disease_risk) - safeNum(results.heart_disease_risk)).toFixed(1)}%`,
                            ],
                        ],
                        theme: "striped",
                        headStyles: { fillColor: [139, 92, 246], textColor: 255, fontStyle: "bold" },
                        styles: { fontSize: 10, cellPadding: 8 },
                        margin: { left: margin, right: margin },
                    });
                    y = doc.lastAutoTable.finalY + 20;

                    // Before/After Chart
                    if (beforeAfterChartRef.current) {
                        try {
                            const svg = beforeAfterChartRef.current.querySelector("svg");
                            if (svg) {
                                const png = await svgToPngDataUrl(svg, 2);
                                const chartW = pageW - margin * 2;
                                const chartH = 180;
                                doc.addImage(png, "PNG", margin, y, chartW, chartH);
                                y += chartH + 15;
                            }
                        } catch (e) {
                            // Chart render failed silently
                        }
                    }

                    // Lifestyle Changes Made
                    if (simulation) {
                        if (y > pageH - 200) {
                            doc.addPage();
                            y = 40;
                        }

                        doc.setFontSize(12);
                        doc.text("Lifestyle Changes Applied:", margin, y);
                        y += 15;

                        const changes = [];
                        if (simulation.weightLossKg > 0) changes.push(["⚖️ Weight Loss", `${simulation.weightLossKg} kg`]);
                        if (simulation.exercisePlan === "yes") changes.push(["🏃 Exercise", "Regular exercise"]);
                        if (simulation.smokingPlan === "no" && userData.smoking_history === "Yes") changes.push(["🚭 Smoking", "Quit smoking"]);
                        if (simulation.dietPlan !== "current") changes.push(["🥗 Diet", simulation.dietPlan === "improve" ? "Improved diet" : "Optimal diet"]);
                        if (simulation.alcoholPerWeek < Number(userData.alcohol_consumption)) changes.push(["🍺 Alcohol", `Reduced to ${simulation.alcoholPerWeek}/week`]);

                        if (changes.length > 0) {
                            autoTable(doc, {
                                startY: y,
                                head: [["Change", "Details"]],
                                body: changes,
                                theme: "striped",
                                headStyles: { fillColor: [139, 92, 246], textColor: 255, fontStyle: "bold" },
                                styles: { fontSize: 10, cellPadding: 8 },
                                margin: { left: margin, right: margin },
                            });
                            y = doc.lastAutoTable.finalY + 20;
                        }
                    }
                }

                // --- Disclaimer ---
                if (y > pageH - 80) {
                    doc.addPage();
                    y = 40;
                }

                doc.setFillColor(255, 251, 235);
                doc.roundedRect(margin, y, pageW - margin * 2, 50, 6, 6, "F");
                doc.setTextColor(146, 64, 14);
                doc.setFontSize(8);
                doc.text("⚠️ Disclaimer: This report is for educational purposes only. It is not a substitute for", margin + 10, y + 18);
                doc.text("professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider.", margin + 10, y + 30);
                y += 60;

                // --- Footer ---
                doc.setTextColor(148, 163, 184);
                doc.setFontSize(8);
                doc.text("Generated by HealthGuard AI • Built for Hackathon", pageW / 2, pageH - 20, { align: "center" });

                doc.save(`HealthGuard_Report_${Date.now()}.pdf`);
            }
        } catch (e) {
            setPdfError(String(e?.message || e));
        } finally {
            setPdfLoading(false);
        }
    };

    // --- STYLES ---
    const s = {
        container: {
            fontFamily: "Inter, sans-serif",
            background: "#f4f9fd",
            minHeight: "100vh",
            position: "relative",
            overflowX: "hidden",
        },
        backgroundDecor: {
            position: "absolute",
            top: 0,
            right: "-10%",
            width: "650px",
            height: "650px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(77, 184, 255, 0.3) 0%, rgba(77, 184, 255, 0) 70%)",
            filter: "blur(80px)",
            zIndex: 0,
            pointerEvents: "none",
        },
        navbar: {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "20px 8%",
            position: "relative",
            zIndex: 2,
        },
        logo: {
            fontSize: "24px",
            fontWeight: "bold",
            color: "#1a365d",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            cursor: "pointer",
        },
        navLinks: {
            display: "flex",
            gap: "30px",
            fontSize: "14px",
            fontWeight: "500",
            color: "#64748b",
        },
        content: {
            maxWidth: "600px",
            margin: "0 auto",
            padding: "20px 20px 80px",
            position: "relative",
            zIndex: 1,
        },
        card: {
            background: "white",
            borderRadius: 20,
            padding: 36,
            boxShadow: "0 10px 40px -10px rgba(0,0,0,0.08)",
            border: "1px solid #f1f5f9",
            textAlign: "center",
        },
        headerBadge: {
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            backgroundColor: "rgba(6, 182, 212, 0.1)",
            color: "#0e7490",
            padding: "6px 14px",
            borderRadius: "20px",
            fontSize: "12px",
            fontWeight: 700,
            marginBottom: "16px",
        },
        title: {
            fontSize: 24,
            fontWeight: 800,
            color: "#0f172a",
            marginBottom: 8,
        },
        highlight: {
            color: "#1cbccf",
        },
        sub: {
            fontSize: 14,
            color: "#64748b",
            marginBottom: 30,
        },
        toggleRow: {
            display: "flex",
            gap: 12,
            justifyContent: "center",
            marginBottom: 20,
        },
        toggleBtn: (active) => ({
            padding: "10px 20px",
            borderRadius: 10,
            border: `2px solid ${active ? "#0ea5e9" : "#e2e8f0"}`,
            background: active ? "#e0f2fe" : "white",
            color: active ? "#0284c7" : "#64748b",
            fontWeight: 700,
            fontSize: 13,
            cursor: "pointer",
            transition: "all 0.2s",
        }),
        langRow: {
            display: "flex",
            gap: 10,
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 20,
        },
        btn: {
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            width: "100%",
            padding: "14px",
            borderRadius: 12,
            border: "none",
            background: "linear-gradient(90deg, #18d4ba, #0ca7e8)",
            color: "white",
            fontWeight: 700,
            cursor: "pointer",
            fontSize: 15,
            boxShadow: "0 8px 20px -4px rgba(12,167,232,0.35)",
            transition: "transform 0.2s",
        },
        backLink: {
            marginTop: 16,
            cursor: "pointer",
            color: "#64748b",
            fontSize: 13,
            fontWeight: 600,
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
        },
        error: {
            marginTop: 12,
            padding: "10px 14px",
            backgroundColor: "#fef2f2",
            borderRadius: 10,
            color: "#ef4444",
            fontSize: 12,
            fontWeight: 600,
        },
        // --- Simple Report Preview Styles ---
        preview: {
            width: 595,
            padding: 40,
            background: "white",
            fontFamily: "Inter, sans-serif",
        },
        pHeader: {
            textAlign: "center",
            marginBottom: 30,
            paddingBottom: 20,
            borderBottom: "2px solid #e2e8f0",
        },
        pLogo: {
            fontSize: 28,
            fontWeight: 900,
            color: "#0f172a",
            marginBottom: 6,
        },
        pSubtitle: {
            fontSize: 14,
            color: "#64748b",
        },
        pRiskCard: {
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#f8fafc",
            padding: "18px 20px",
            borderRadius: 14,
            marginBottom: 12,
            border: "1px solid #e2e8f0",
        },
        pRiskLeft: {
            display: "flex",
            flexDirection: "column",
            gap: 4,
        },
        pRiskLabel: {
            fontSize: 11,
            fontWeight: 700,
            color: "#64748b",
            textTransform: "uppercase",
            letterSpacing: "0.5px",
        },
        pRiskValue: {
            fontSize: 28,
            fontWeight: 900,
            lineHeight: 1,
        },
        pRiskLevel: {
            fontSize: 11,
            fontWeight: 700,
            padding: "3px 10px",
            borderRadius: "999px",
            display: "inline-block",
            marginTop: 4,
        },
        pRiskEmoji: {
            fontSize: 36,
        },
        pRecsSection: {
            marginTop: 24,
            paddingTop: 20,
            borderTop: "2px solid #e2e8f0",
        },
        pRecsTitle: {
            fontSize: 16,
            fontWeight: 800,
            color: "#0f172a",
            marginBottom: 14,
        },
        pRecItem: {
            display: "flex",
            alignItems: "flex-start",
            gap: 12,
            padding: "12px 14px",
            borderRadius: 10,
            backgroundColor: "#f0fdf4",
            border: "1px solid #bbf7d0",
            marginBottom: 8,
        },
        pRecEmoji: {
            fontSize: 20,
            flexShrink: 0,
            marginTop: 2,
        },
        pRecContent: {
            flex: 1,
        },
        pRecTitle: {
            fontSize: 12,
            fontWeight: 700,
            color: "#0f766e",
            marginBottom: 2,
        },
        pRecText: {
            fontSize: 10,
            color: "#64748b",
            lineHeight: 1.4,
        },
        pDisclaimer: {
            marginTop: 24,
            padding: "14px",
            backgroundColor: "#fffbeb",
            borderRadius: 10,
            border: "1px solid #fde68a",
            fontSize: 9,
            color: "#92400e",
            textAlign: "center",
            lineHeight: 1.4,
        },
        pFooter: {
            marginTop: 16,
            textAlign: "center",
            fontSize: 9,
            color: "#94a3b8",
        },
    };

    return (
        <div style={s.container}>
            <div style={s.backgroundDecor} />

            {/* Navbar */}
            <nav style={s.navbar}>
                <div style={s.logo} onClick={() => navigate("/")}>
                    <span style={{ color: "#1cbccf", fontSize: "28px" }}>🛡️</span> HealthGuard AI
                </div>
                <div style={s.navLinks}>
                    <span style={{ cursor: "pointer" }} onClick={() => navigate("/")}>Home</span>
                    <span style={{ cursor: "pointer" }} onClick={() => navigate("/assessment")}>Assessment</span>
                    <span style={{ cursor: "pointer" }}>Results</span>
                </div>
            </nav>

            {/* Content */}
            <div style={s.content}>
                <div style={s.card}>
                    <div style={s.headerBadge}>
                        <span>📄</span> Report Generator
                    </div>
                    <h1 style={s.title}>
                        Download Your <span style={s.highlight}>Report</span>
                    </h1>
                    <p style={s.sub}>Choose your preferred format and language</p>

                    {/* Report Type Toggle */}
                    <div style={s.toggleRow}>
                        <button style={s.toggleBtn(reportType === "Standard")} onClick={() => setReportType("Standard")}>
                            📊 Standard Report
                        </button>
                        <button style={s.toggleBtn(reportType === "Simple")} onClick={() => setReportType("Simple")}>
                            🧾 Simple Report
                        </button>
                    </div>

                    {/* Description */}
                    <div style={{
                        padding: "14px 18px",
                        backgroundColor: "#f8fafc",
                        borderRadius: 12,
                        border: "1px solid #e2e8f0",
                        fontSize: 12,
                        color: "#475569",
                        lineHeight: 1.6,
                        textAlign: "left",
                        marginBottom: 20,
                    }}>
                        {reportType === "Standard" ? (
                            <>
                                <strong>Standard Report includes:</strong>
                                <br />• Patient details & BMI analysis
                                <br />• Risk scores with visualization chart
                                <br />• Personalized recommendations
                                {hasSimulation && <><br />• Lifestyle simulation before/after comparison</>}
                                {hasSimulation && <><br />• Changes applied & projected outcomes</>}
                            </>
                        ) : (
                            <>
                                <strong>Simple Report includes:</strong>
                                <br />• Risk scores with emoji indicators
                                <br />• Health score summary
                                <br />• Personalized recommendations
                                <br />• Available in English & Hindi
                            </>
                        )}
                    </div>

                    {/* Language Selector (Simple only) */}
                    {reportType === "Simple" && (
                        <div style={s.langRow}>
                            <span style={{ fontSize: 13, fontWeight: 600, color: "#64748b" }}>Language:</span>
                            <button style={s.toggleBtn(lang === "en")} onClick={() => setLang("en")}>🇺🇸 English</button>
                            <button style={s.toggleBtn(lang === "hi")} onClick={() => setLang("hi")}>🇮🇳 हिंदी</button>
                        </div>
                    )}

                    {/* Download Button */}
                    <button
                        onClick={downloadPDF}
                        disabled={pdfLoading}
                        style={{ ...s.btn, opacity: pdfLoading ? 0.7 : 1 }}
                        onMouseOver={(e) => !pdfLoading && (e.currentTarget.style.transform = "translateY(-2px)")}
                        onMouseOut={(e) => (e.currentTarget.style.transform = "translateY(0)")}
                    >
                        {pdfLoading ? (
                            <>⏳ Generating PDF...</>
                        ) : (
                            <>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
                                </svg>
                                Download {reportType} PDF
                            </>
                        )}
                    </button>

                    {pdfError && (
                        <div style={s.error}>⚠️ {pdfError}</div>
                    )}

                    <div
                        style={s.backLink}
                        onClick={() => navigate("/simulator", { state: { results, userData } })}
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="15 18 9 12 15 6" />
                        </svg>
                        Back to Simulator
                    </div>
                </div>
            </div>

            {/* ═══ HIDDEN RENDERS FOR PDF ═══ */}
            <div style={{ position: "fixed", left: -9999, top: 0 }}>

                {/* Risk Summary Chart */}
                <div ref={riskChartRef} style={{ width: 520, height: 250, background: "white", padding: 10 }}>
                    <ResponsiveContainer>
                        <BarChart data={chartRiskSummary} margin={{ top: 20, right: 30, bottom: 20, left: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis dataKey="name" fontSize={12} stroke="#64748b" />
                            <YAxis domain={[0, 100]} fontSize={11} stroke="#64748b" tickFormatter={(v) => `${v}%`} />
                            <Tooltip formatter={(v) => [`${v}%`, "Risk"]} contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                            <Bar dataKey="Risk" fill="#0ea5e9" radius={[6, 6, 0, 0]} barSize={60} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Before/After Chart */}
                {hasSimulation && (
                    <div ref={beforeAfterChartRef} style={{ width: 520, height: 250, background: "white", padding: 10 }}>
                        <ResponsiveContainer>
                            <BarChart data={chartBeforeAfter} margin={{ top: 20, right: 30, bottom: 20, left: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="name" fontSize={12} stroke="#64748b" />
                                <YAxis domain={[0, 100]} fontSize={11} stroke="#64748b" tickFormatter={(v) => `${v}%`} />
                                <Tooltip formatter={(v) => [`${v}%`]} contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                                <Legend wrapperStyle={{ fontSize: 12 }} />
                                <Bar dataKey="Before" fill="#94a3b8" radius={[6, 6, 0, 0]} barSize={40} />
                                <Bar dataKey="After" fill="#10b981" radius={[6, 6, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {/* Simple Report Template */}
                <div ref={simpleReportRef} style={s.preview}>
                    {/* Header */}
                    <div style={s.pHeader}>
                        <div style={s.pLogo}>🛡️ HealthGuard AI</div>
                        <div style={s.pSubtitle}>{t.title}</div>
                    </div>

                    {/* Diabetes Risk Card */}
                    <div style={s.pRiskCard}>
                        <div style={s.pRiskLeft}>
                            <div style={s.pRiskLabel}>{t.dia}</div>
                            <div style={{ ...s.pRiskValue, color: getRiskColor(safeNum(results.diabetes_risk)) }}>
                                {results.diabetes_risk}%
                            </div>
                            <div style={{
                                ...s.pRiskLevel,
                                backgroundColor: `${getRiskColor(safeNum(results.diabetes_risk))}18`,
                                color: getRiskColor(safeNum(results.diabetes_risk)),
                            }}>
                                {getRiskLevel(safeNum(results.diabetes_risk), lang)}
                            </div>
                        </div>
                        <div style={s.pRiskEmoji}>{getRiskEmoji(safeNum(results.diabetes_risk))}</div>
                    </div>

                    {/* Heart Risk Card */}
                    <div style={s.pRiskCard}>
                        <div style={s.pRiskLeft}>
                            <div style={s.pRiskLabel}>{t.heart}</div>
                            <div style={{ ...s.pRiskValue, color: getRiskColor(safeNum(results.heart_disease_risk)) }}>
                                {results.heart_disease_risk}%
                            </div>
                            <div style={{
                                ...s.pRiskLevel,
                                backgroundColor: `${getRiskColor(safeNum(results.heart_disease_risk))}18`,
                                color: getRiskColor(safeNum(results.heart_disease_risk)),
                            }}>
                                {getRiskLevel(safeNum(results.heart_disease_risk), lang)}
                            </div>
                        </div>
                        <div style={s.pRiskEmoji}>{getRiskEmoji(safeNum(results.heart_disease_risk))}</div>
                    </div>

                    {/* Health Score Card */}
                    <div style={s.pRiskCard}>
                        <div style={s.pRiskLeft}>
                            <div style={s.pRiskLabel}>{t.score}</div>
                            <div style={{
                                ...s.pRiskValue,
                                color: healthScore > 70 ? "#10b981" : healthScore > 40 ? "#f59e0b" : "#ef4444",
                            }}>
                                {healthScore}/100
                            </div>
                        </div>
                        <div style={s.pRiskEmoji}>
                            {healthScore > 70 ? "💪" : healthScore > 40 ? "😐" : "😰"}
                        </div>
                    </div>

                    {/* Recommendations Section */}
                    <div style={s.pRecsSection}>
                        <div style={s.pRecsTitle}>
                            💡 {t.recsTitle}
                        </div>
                        {recommendations.map((rec, i) => (
                            <div key={i} style={s.pRecItem}>
                                <div style={s.pRecEmoji}>{rec.emoji}</div>
                                <div style={s.pRecContent}>
                                    <div style={s.pRecTitle}>{rec.title}</div>
                                    <div style={s.pRecText}>{rec.text}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Disclaimer */}
                    <div style={s.pDisclaimer}>
                        ⚠️ {t.disc}
                    </div>

                    {/* Footer */}
                    <div style={s.pFooter}>
                        {t.generated} • {new Date().toLocaleDateString()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Download;