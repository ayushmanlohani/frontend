import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/** OUTER: guard only */
const SimpleExplain = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { results, userData } = location.state || {};

    if (!results || !userData) {
        return (
            <div style={{ padding: 40, fontFamily: "Inter, sans-serif" }}>
                <h2>No data found</h2>
                <p>Please complete the assessment first.</p>
                <button onClick={() => navigate("/assessment")}>Go to Assessment</button>
            </div>
        );
    }

    return <SimpleExplainInner results={results} userData={userData} />;
};

const SimpleExplainInner = ({ results, userData }) => {
    const navigate = useNavigate();
    const [lang, setLang] = useState("en"); // "en" | "hi"

    // ---------- Translations ----------
    const t = useMemo(() => {
        const dict = {
            en: {
                badge: "Simple Explanation",
                titleA: "Your Health Result — Simple",
                subtitle:
                    "This is a risk estimate. It tells how similar your profile is to people who often develop these diseases.",
                toggleEn: "English",
                toggleHi: "हिंदी",

                overallTitle: "Overall Summary",
                mainPriority: "Main Priority",
                low: "Low",
                moderate: "Medium",
                high: "High",
                critical: "Very High",

                diabetes: "Diabetes Risk",
                heart: "Heart Risk",
                healthScore: "Health Score",

                whyTitle: "Why you got this result",
                nextTitle: "What to do next (simple steps)",
                detailsTitle: "Want details?",
                detailsText:
                    "If you want charts and exact numbers, go back to the normal Results page or open the Simulator.",

                backResults: "Back to Results",
                openSimulator: "Open Simulator",
            },
            hi: {
                badge: "सरल समझ",
                titleA: "आपकी रिपोर्ट — सरल भाषा में",
                subtitle:
                    "यह एक जोखिम अनुमान है। यह बताता है कि आपका प्रोफ़ाइल उन लोगों जैसा कितना है जिनमें ये बीमारियाँ अक्सर होती हैं।",
                toggleEn: "English",
                toggleHi: "हिंदी",

                overallTitle: "कुल सारांश",
                mainPriority: "सबसे बड़ा ध्यान",
                low: "कम",
                moderate: "मध्यम",
                high: "ज़्यादा",
                critical: "बहुत ज़्यादा",

                diabetes: "डायबिटीज़ जोखिम",
                heart: "दिल की बीमारी जोखिम",
                healthScore: "हेल्थ स्कोर",

                whyTitle: "यह परिणाम क्यों आया",
                nextTitle: "अब क्या करें (सरल कदम)",
                detailsTitle: "डिटेल देखनी है?",
                detailsText:
                    "अगर आपको चार्ट और exact numbers चाहिए तो normal Results पेज पर जाएँ या Simulator खोलें।",

                backResults: "Results पर वापस",
                openSimulator: "Simulator खोलें",
            },
        };

        return dict[lang];
    }, [lang]);

    // ---------- Helpers ----------
    const riskLabel = (level) => {
        const l = String(level || "").toLowerCase();
        if (l === "low") return t.low;
        if (l === "moderate") return t.moderate;
        if (l === "high") return t.high;
        if (l === "critical") return t.critical;
        return t.moderate;
    };

    const getEmoji = (risk) => {
        if (risk < 25) return "😊";
        if (risk < 50) return "😑";
        return "😞";
    };

    // ---------- Logic ----------
    const mainPriority = useMemo(() => {
        const d = Number(results.diabetes_risk || 0);
        const h = Number(results.heart_disease_risk || 0);
        return d >= h ? "diabetes" : "heart";
    }, [results]);

    const priorityLabel = mainPriority === "diabetes" ? t.diabetes : t.heart;

    const reasons = useMemo(() => {
        const arr = [];
        const bmi = Number(results.bmi || 0);

        if (bmi >= 30) arr.push(lang === "hi" ? "BMI ज़्यादा है (वज़न अधिक)" : "Your BMI is high (overweight/obese)");
        else if (bmi >= 25) arr.push(lang === "hi" ? "BMI थोड़ा ज़्यादा है" : "Your BMI is slightly high");

        if (userData.exercise === "No")
            arr.push(lang === "hi" ? "आप नियमित व्यायाम नहीं करते" : "You are not exercising regularly");

        if (userData.smoking_history === "Yes")
            arr.push(lang === "hi" ? "आप धूम्रपान करते हैं" : "You have a smoking history");

        const alcohol = Number(userData.alcohol_consumption || 0);
        if (alcohol > 7)
            arr.push(lang === "hi" ? "अल्कोहल (शराब) अधिक है" : "Your alcohol intake is high");

        const fruit = Number(userData.fruit_consumption || 0);
        const veg = Number(userData.green_vegetables_consumption || 0);
        const fried = Number(userData.fried_potato_consumption || 0);

        if (fruit < 20 || veg < 20)
            arr.push(lang === "hi" ? "फल/सब्ज़ियाँ कम हैं" : "Low fruit/vegetable intake");
        if (fried > 15)
            arr.push(lang === "hi" ? "तला हुआ खाना ज़्यादा है" : "High fried food intake");

        return arr.slice(0, 4);
    }, [lang, results, userData]);

    const actions = useMemo(() => {
        const arr = [];
        arr.push(lang === "hi" ? "रोज़ 30 मिनट तेज़ चलना शुरू करें" : "Start 30 minutes of brisk walking daily");

        if (userData.smoking_history === "Yes")
            arr.push(lang === "hi" ? "धूम्रपान बंद करने की कोशिश करें" : "Try to stop smoking");

        if (Number(results.bmi || 0) > 25)
            arr.push(lang === "hi" ? "वज़न 5–10% कम करने का लक्ष्य रखें" : "Aim to lose 5–10% body weight");

        arr.push(lang === "hi" ? "रोज़ फल/सब्ज़ी बढ़ाएँ, तला खाना कम करें" : "Increase fruits/vegetables, reduce fried foods");

        if (Number(userData.alcohol_consumption || 0) > 7)
            arr.push(lang === "hi" ? "अल्कोहल कम करें (हफ्ते में 7 से कम)" : "Reduce alcohol (<= 7 drinks/week)");

        arr.push(lang === "hi" ? "नियमित हेल्थ चेकअप करवाएँ" : "Schedule regular health checkups");

        return arr.slice(0, 5);
    }, [lang, results, userData]);

    const meaningText = useMemo(() => {
        const level =
            mainPriority === "diabetes" ? results.diabetes_level : results.heart_disease_level;
        const label = riskLabel(level);

        if (lang === "hi") {
            if (label === t.low) return "आपका जोखिम कम है। अभी की आदतें बनाए रखें।";
            if (label === t.moderate) return "आपका जोखिम मध्यम है। छोटे बदलाव से बड़ा फायदा हो सकता है।";
            if (label === t.high) return "आपका जोखिम ज़्यादा है। अभी कदम उठाना बेहतर रहेगा।";
            return "आपका जोखिम बहुत ज़्यादा है। डॉक्टर से सलाह लेना अच्छा रहेगा।";
        } else {
            if (label === t.low) return "Your risk looks low. Keep your current healthy habits.";
            if (label === t.moderate) return "Your risk is medium. Small changes can make a big difference.";
            if (label === t.high) return "Your risk is high. Taking action now is important.";
            return "Your risk is very high. Consider consulting a doctor soon.";
        }
    }, [lang, mainPriority, results, t]);

    // ---------- UI Styles ----------
    const styles = {
        container: {
            fontFamily: "'Inter','Segoe UI',Roboto,sans-serif",
            color: "#2c3e50",
            backgroundColor: "#f4f9fd",
            minHeight: "100vh",
            position: "relative",
            overflowX: "hidden",
        },
        decor: {
            position: "absolute",
            top: 0,
            right: "-10%",
            width: 650,
            height: 650,
            borderRadius: "50%",
            background:
                "radial-gradient(circle, rgba(77, 184, 255, 0.3) 0%, rgba(77, 184, 255, 0) 70%)",
            filter: "blur(80px)",
            zIndex: 0,
            pointerEvents: "none",
        },
        content: {
            maxWidth: 980,
            margin: "0 auto",
            padding: "20px 20px 80px",
            position: "relative",
            zIndex: 1,
        },
        topRow: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" },
        brand: { fontSize: 20, fontWeight: 900, color: "#1a365d", cursor: "pointer" },
        badge: {
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            backgroundColor: "rgba(6,182,212,0.1)",
            color: "#0e7490",
            padding: "7px 16px",
            borderRadius: 20,
            fontSize: 13,
            fontWeight: 800,
        },
        // Standard Card
        card: {
            backgroundColor: "white",
            borderRadius: 20,
            padding: 26,
            boxShadow: "0 10px 40px -10px rgba(0,0,0,0.06), 0 0 0 1px rgba(14,165,233,0.10)",
            border: "1px solid rgba(14,165,233,0.14)",
            marginTop: 18,
        },
        // BIG Hero Card for Summary
        summaryCard: {
            backgroundColor: "white",
            borderRadius: 24,
            padding: "40px",
            boxShadow: "0 20px 50px -10px rgba(14,165,233,0.15), 0 0 0 1px rgba(14,165,233,0.10)",
            border: "1px solid rgba(14,165,233,0.2)",
            marginTop: 24,
            marginBottom: 24,
        },
        title: { fontSize: 30, fontWeight: 900, color: "#0f172a", margin: "14px 0 8px" },
        sub: { color: "#475569", lineHeight: 1.7, maxWidth: 760, margin: "0 auto" },

        toggleRow: { display: "flex", gap: 12, justifyContent: "center", marginTop: 20, flexWrap: "wrap" },
        toggle: (active) => ({
            borderRadius: 999,
            border: `2px solid ${active ? "#0ea5e9" : "#cbd5e1"}`,
            background: active ? "#e0f2fe" : "white",
            color: active ? "#0284c7" : "#64748b",
            padding: "12px 32px",
            fontWeight: 800,
            cursor: "pointer",
            fontSize: 16,
            transition: "all 0.2s",
            boxShadow: active ? "0 4px 12px rgba(14,165,233,0.2)" : "none"
        }),

        sectionTitle: { fontSize: 18, fontWeight: 900, color: "#0f172a", marginBottom: 16, display: "flex", alignItems: "center", gap: "8px" },

        pillBig: (bg, color) => ({
            display: "inline-flex",
            alignItems: "center",
            padding: "10px 20px",
            borderRadius: 999,
            backgroundColor: bg,
            color,
            fontWeight: 800,
            fontSize: 15,
        }),

        // The new inner split box
        emojiBox: {
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 0,
            marginTop: 24,
            border: "1px solid #e2e8f0",
            borderRadius: 16,
            overflow: "hidden",
        },
        emojiCol: {
            padding: "20px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#f8fafc",
        },
        emojiLabel: {
            fontSize: 14,
            fontWeight: 700,
            color: "#64748b",
            marginBottom: 6,
            textTransform: "uppercase",
            letterSpacing: 0.5,
        },
        emojiVal: {
            fontSize: 22,
            fontWeight: 900,
            color: "#0f172a",
            marginBottom: 8,
        },
        emojiIcon: {
            fontSize: 48,
            lineHeight: 1,
        },

        list: { margin: 0, paddingLeft: 18, color: "#475569", lineHeight: 1.8, fontWeight: 600, fontSize: 15 },

        btnRow: { display: "flex", gap: 12, justifyContent: "center", marginTop: 18, flexWrap: "wrap" },
        btnPrimary: {
            background: "linear-gradient(90deg,#18d4ba,#0ca7e8)",
            color: "white",
            padding: "12px 18px",
            borderRadius: 12,
            fontWeight: 900,
            border: "none",
            cursor: "pointer",
        },
        btnSecondary: {
            background: "white",
            color: "#0f172a",
            padding: "12px 18px",
            borderRadius: 12,
            fontWeight: 900,
            border: "1.5px solid #e2e8f0",
            cursor: "pointer",
        },
    };

    return (
        <div style={styles.container}>
            <div style={styles.decor} />
            <div style={styles.content}>
                <div style={styles.topRow}>
                    <div style={styles.brand} onClick={() => navigate("/")}>🛡️ HealthGuard AI</div>
                    <div style={styles.badge}>🧾 {t.badge}</div>
                </div>

                <div style={{ textAlign: "center", marginTop: 10 }}>
                    <div style={styles.title}>{t.titleA}</div>
                    <p style={styles.sub}>{t.subtitle}</p>

                    <div style={styles.toggleRow}>
                        <button style={styles.toggle(lang === "en")} onClick={() => setLang("en")}>{t.toggleEn}</button>
                        <button style={styles.toggle(lang === "hi")} onClick={() => setLang("hi")}>{t.toggleHi}</button>
                    </div>
                </div>

                {/* Overall Summary (BIG CARD) */}
                <div style={styles.summaryCard}>
                    <div style={{ ...styles.sectionTitle, fontSize: 22, borderBottom: '1px solid #e2e8f0', paddingBottom: 12, marginBottom: 20 }}>
                        ✅ {t.overallTitle}
                    </div>

                    <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center", marginBottom: 20 }}>
                        {/* Main Priority */}
                        <div style={styles.pillBig("rgba(14,165,233,0.15)", "#0284c7")}>
                            {t.mainPriority}: {priorityLabel}
                        </div>

                        {/* Health Score */}
                        <div style={styles.pillBig("rgba(99,102,241,0.15)", "#4f46e5")}>
                            {t.healthScore}: {results.health_score}/100
                        </div>
                    </div>

                    {/* Meaning Text (Larger) */}
                    <div style={{ color: "#334155", fontWeight: 700, lineHeight: 1.6, fontSize: 18 }}>
                        {meaningText}
                    </div>

                    {/* EMOJI BOX SPLIT */}
                    <div style={styles.emojiBox}>
                        {/* Diabetes Col */}
                        <div style={{ ...styles.emojiCol, borderRight: '1px solid #e2e8f0' }}>
                            <div style={styles.emojiLabel}>{t.diabetes}</div>
                            <div style={styles.emojiVal}>{results.diabetes_risk}%</div>
                            <div style={styles.emojiIcon}>{getEmoji(results.diabetes_risk)}</div>
                        </div>

                        {/* Heart Col */}
                        <div style={styles.emojiCol}>
                            <div style={styles.emojiLabel}>{t.heart}</div>
                            <div style={styles.emojiVal}>{results.heart_disease_risk}%</div>
                            <div style={styles.emojiIcon}>{getEmoji(results.heart_disease_risk)}</div>
                        </div>
                    </div>
                </div>

                {/* Why */}
                <div style={styles.card}>
                    <div style={styles.sectionTitle}>🔎 {t.whyTitle}</div>
                    <ul style={styles.list}>
                        {reasons.length === 0 ? (
                            <li>{lang === "hi" ? "कोई बड़ा जोखिम कारण नहीं दिख रहा।" : "No strong risk reasons detected."}</li>
                        ) : (
                            reasons.map((r) => <li key={r}>{r}</li>)
                        )}
                    </ul>
                </div>

                {/* What to do */}
                <div style={styles.card}>
                    <div style={styles.sectionTitle}>🎯 {t.nextTitle}</div>
                    <ul style={styles.list}>
                        {actions.map((a) => <li key={a}>{a}</li>)}
                    </ul>
                </div>

                {/* Optional details */}
                <div style={styles.card}>
                    <div style={styles.sectionTitle}>📌 {t.detailsTitle}</div>
                    <div style={{ color: "#475569", fontWeight: 700, lineHeight: 1.7 }}>{t.detailsText}</div>

                    <div style={styles.btnRow}>
                        <button
                            style={styles.btnSecondary}
                            onClick={() => navigate("/results", { state: { results, userData } })}
                        >
                            ← {t.backResults}
                        </button>

                        <button
                            style={styles.btnPrimary}
                            onClick={() => navigate("/simulator", { state: { results, userData } })}
                        >
                            🎯 {t.openSimulator}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SimpleExplain;