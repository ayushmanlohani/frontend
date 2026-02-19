import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { predictHealthRisk } from '../services/api';

const Assessment = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);

    const [formData, setFormData] = useState({
        general_health: 'Good',
        checkup: 'Within the past year',
        exercise: 'Yes',
        skin_cancer: 'No',
        other_cancer: 'No',
        depression: 'No',
        arthritis: 'No',
        diabetes: 'No',
        sex: 'Female',
        age_category: '30-34',
        height: 170,
        weight: 70,
        smoking_history: 'No',
        alcohol_consumption: 0,
        fruit_consumption: 30,
        green_vegetables_consumption: 15,
        fried_potato_consumption: 5
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name.includes('consumption') || name === 'height' || name === 'weight'
                ? parseFloat(value) || 0
                : value
        }));
    };

    const nextStep = (e) => {
        e.preventDefault(); // Prevent any accidental submission
        setCurrentStep(prev => Math.min(prev + 1, 3));
    };

    const prevStep = (e) => {
        e.preventDefault();
        setCurrentStep(prev => Math.max(prev - 1, 1));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (currentStep < 3) return; // Guard to ensure we only submit on last step

        setLoading(true);
        try {
            const { diabetes, ...apiData } = formData;
            const result = await predictHealthRisk(apiData);
            navigate('/results', { state: { results: result, userData: formData } });
        } catch (error) {
            alert('Error: ' + (error.response?.data?.detail || 'Failed to get prediction'));
        } finally {
            setLoading(false);
        }
    };

    const bmi = (formData.weight / ((formData.height / 100) ** 2)).toFixed(1);
    const getBmiStatus = (bmiValue) => {
        if (bmiValue < 18.5) return { text: 'Underweight', color: '#0ea5e9' };
        if (bmiValue < 25) return { text: 'Normal weight', color: '#10b981' };
        if (bmiValue < 30) return { text: 'Overweight', color: '#f59e0b' };
        return { text: 'Obese', color: '#ef4444' };
    };
    const bmiStatus = getBmiStatus(bmi);

    const styles = {
        container: {
            fontFamily: "'Inter', sans-serif",
            color: '#2c3e50',
            backgroundColor: '#f4f9fd',
            minHeight: '100vh',
            padding: 0,
        },
        navbar: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '20px 8%',
        },
        logo: { fontSize: '24px', fontWeight: 'bold', color: '#1a365d', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' },
        navLinks: { display: 'flex', gap: '30px', fontSize: '14px', fontWeight: '500', color: '#64748b' },
        formWrapper: { maxWidth: '900px', margin: '0 auto', padding: '20px 20px 80px 20px' },
        progressContainer: { display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '40px', gap: '15px' },
        stepNode: { display: 'flex', alignItems: 'center', gap: '10px' },
        stepCircle: (active) => ({
            width: '36px', height: '36px', borderRadius: '50%',
            backgroundColor: active ? '#1cbccf' : '#e2e8f0',
            color: active ? 'white' : '#64748b',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '600'
        }),
        stepLine: (filled) => ({ width: '60px', height: '3px', backgroundColor: filled ? '#1cbccf' : '#e2e8f0' }),
        formCard: { backgroundColor: 'white', borderRadius: '20px', padding: '50px', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.05)' },
        sectionHeader: { display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '30px' },
        sectionIconBox: { width: '48px', height: '48px', borderRadius: '14px', background: 'linear-gradient(135deg, #2dd4bf 0%, #0ea5e9 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' },
        formGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px 40px', marginBottom: '30px' },
        optionalDivider: {
            gridColumn: '1 / -1',
            display: 'flex',
            alignItems: 'center',
            gap: '15px',
            margin: '20px 0 10px 0',
            color: '#94a3b8',
            fontSize: '13px',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '1px'
        },
        formGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
        label: { fontSize: '14px', fontWeight: '600', color: '#334155' },
        input: { padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1' },
        select: { padding: '12px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', backgroundColor: 'white' },
        footerSection: { display: 'flex', justifyContent: 'space-between', marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #f1f5f9' },
        nextButton: { padding: '12px 28px', background: 'linear-gradient(90deg, #18d4ba 0%, #0ca7e8 100%)', border: 'none', borderRadius: '10px', color: 'white', fontWeight: '600', cursor: 'pointer' },
        prevButton: { padding: '12px 24px', backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '10px', cursor: 'pointer', visibility: currentStep === 1 ? 'hidden' : 'visible' },
        sliderValue: { fontSize: '16px', fontWeight: '700', color: '#0d9488' },
        sliderRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }
    };

    const getSliderBackground = (v, max) => `linear-gradient(to right, #1cbccf ${(v / max) * 100}%, #e2e8f0 ${(v / max) * 100}%)`;

    if (loading) return <div style={{ textAlign: 'center', marginTop: '20%' }}><h2>Analyzing...</h2></div>;

    return (
        <div style={styles.container}>
            <nav style={styles.navbar}>
                <div style={styles.logo} onClick={() => navigate('/')}>
                    <span style={{ color: '#1cbccf' }}>🛡️</span> HealthGuard AI
                </div>
            </nav>

            <div style={styles.formWrapper}>
                <div style={styles.progressContainer}>
                    <div style={styles.stepNode}><div style={styles.stepCircle(currentStep >= 1)}>1</div><span>Personal</span></div>
                    <div style={styles.stepLine(currentStep >= 2)} />
                    <div style={styles.stepNode}><div style={styles.stepCircle(currentStep >= 2)}>2</div><span>Health</span></div>
                    <div style={styles.stepLine(currentStep >= 3)} />
                    <div style={styles.stepNode}><div style={styles.stepCircle(currentStep >= 3)}>3</div><span>Lifestyle</span></div>
                </div>

                <form style={styles.formCard} onSubmit={handleSubmit}>
                    <h1 style={{ color: '#1cbccf', marginBottom: '10px' }}>Health Assessment</h1>
                    <p style={{ color: '#64748b', marginBottom: '30px' }}>Step {currentStep} of 3</p>

                    {/* STEP 1 */}
                    {currentStep === 1 && (
                        <div>
                            <div style={styles.sectionHeader}>
                                <div style={styles.sectionIconBox}>👤</div>
                                <div><div style={{ fontWeight: 700 }}>Personal Information</div><div style={{ fontSize: '14px', color: '#64748b' }}>Basic Details</div></div>
                            </div>
                            <div style={styles.formGrid}>
                                <div style={styles.formGroup}><label style={styles.label}>Sex</label><select style={styles.select} name="sex" value={formData.sex} onChange={handleChange}><option>Female</option><option>Male</option></select></div>
                                <div style={styles.formGroup}><label style={styles.label}>Age Category</label><select style={styles.select} name="age_category" value={formData.age_category} onChange={handleChange}>{['18-24', '25-29', '30-34', '35-39', '40-44', '45-49', '50-54', '55-59', '60-64', '65-69', '70-74', '75-79', '80+'].map(a => <option key={a}>{a}</option>)}</select></div>
                                <div style={styles.formGroup}><label style={styles.label}>Height (cm)</label><input style={styles.input} type="number" name="height" value={formData.height} onChange={handleChange} /></div>
                                <div style={styles.formGroup}><label style={styles.label}>Weight (kg)</label><input style={styles.input} type="number" name="weight" value={formData.weight} onChange={handleChange} /></div>
                            </div>
                            <div style={{ marginTop: '20px' }}>
                                <label style={styles.label}>BMI (Auto-calculated)</label>
                                <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                                    <span style={{ fontSize: '32px', fontWeight: '800', color: '#1cbccf' }}>{bmi}</span>
                                    <span style={{ color: '#64748b' }}>{bmiStatus.text}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 2 */}
                    {currentStep === 2 && (
                        <div>
                            <div style={styles.sectionHeader}>
                                <div style={styles.sectionIconBox}>🏥</div>
                                <div><div style={{ fontWeight: 700 }}>Health Status</div><div style={{ fontSize: '14px', color: '#64748b' }}>Medical conditions and history</div></div>
                            </div>
                            <div style={styles.formGrid}>
                                <div style={styles.formGroup}><label style={styles.label}>General Health</label><select style={styles.select} name="general_health" value={formData.general_health} onChange={handleChange}><option>Poor</option><option>Fair</option><option>Good</option><option>Very Good</option><option>Excellent</option></select></div>
                                <div style={styles.formGroup}><label style={styles.label}>Last Checkup</label><select style={styles.select} name="checkup" value={formData.checkup} onChange={handleChange}><option>Within the past year</option><option>Within the past 2 years</option><option>Within the past 5 years</option><option>Never</option></select></div>
                                <div style={styles.formGroup}><label style={styles.label}>Regular Exercise</label><select style={styles.select} name="exercise" value={formData.exercise} onChange={handleChange}><option>No</option><option>Yes</option></select></div>
                                <div style={styles.formGroup}><label style={styles.label}>Smoking History</label><select style={styles.select} name="smoking_history" value={formData.smoking_history} onChange={handleChange}><option>No</option><option>Yes</option></select></div>

                                {/* OPTIONAL SECTION */}
                                <div style={styles.optionalDivider}>
                                    <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }}></div>
                                    <span>Optional / Medical History</span>
                                    <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }}></div>
                                </div>

                                <div style={styles.formGroup}><label style={styles.label}>Easily Stressed</label><select style={styles.select} name="diabetes" value={formData.diabetes} onChange={handleChange}><option>No</option><option>Yes</option></select></div>
                                <div style={styles.formGroup}><label style={styles.label}>Arthritis</label><select style={styles.select} name="arthritis" value={formData.arthritis} onChange={handleChange}><option>No</option><option>Yes</option></select></div>
                                <div style={styles.formGroup}><label style={styles.label}>Skin Cancer</label><select style={styles.select} name="skin_cancer" value={formData.skin_cancer} onChange={handleChange}><option>No</option><option>Yes</option></select></div>
                                <div style={styles.formGroup}><label style={styles.label}>Other Cancer</label><select style={styles.select} name="other_cancer" value={formData.other_cancer} onChange={handleChange}><option>No</option><option>Yes</option></select></div>
                                <div style={styles.formGroup}><label style={styles.label}>Depression</label><select style={styles.select} name="depression" value={formData.depression} onChange={handleChange}><option>No</option><option>Yes</option></select></div>
                            </div>
                        </div>
                    )}

                    {/* STEP 3 */}
                    {currentStep === 3 && (
                        <div>
                            <div style={styles.sectionHeader}>
                                <div style={styles.sectionIconBox}>🥗</div>
                                <div><div style={{ fontWeight: 700 }}>Lifestyle & Diet</div><div style={{ fontSize: '14px', color: '#64748b' }}>Daily habits</div></div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                <div>
                                    <div style={styles.sliderRow}><label style={styles.label}>Alcohol Consumption</label><span style={styles.sliderValue}>{formData.alcohol_consumption}</span></div>
                                    <input type="range" name="alcohol_consumption" min="0" max="60" value={formData.alcohol_consumption} onChange={handleChange} style={{ width: '100%', height: '6px', appearance: 'none', borderRadius: '5px', background: getSliderBackground(formData.alcohol_consumption, 60) }} />
                                </div>
                                <div>
                                    <div style={styles.sliderRow}><label style={styles.label}>Fruit Consumption</label><span style={styles.sliderValue}>{formData.fruit_consumption}</span></div>
                                    <input type="range" name="fruit_consumption" min="0" max="120" value={formData.fruit_consumption} onChange={handleChange} style={{ width: '100%', height: '6px', appearance: 'none', borderRadius: '5px', background: getSliderBackground(formData.fruit_consumption, 120) }} />
                                </div>
                                <div>
                                    <div style={styles.sliderRow}><label style={styles.label}>Green Vegetables</label><span style={styles.sliderValue}>{formData.green_vegetables_consumption}</span></div>
                                    <input type="range" name="green_vegetables_consumption" min="0" max="120" value={formData.green_vegetables_consumption} onChange={handleChange} style={{ width: '100%', height: '6px', appearance: 'none', borderRadius: '5px', background: getSliderBackground(formData.green_vegetables_consumption, 120) }} />
                                </div>
                                <div>
                                    <div style={styles.sliderRow}><label style={styles.label}>Fried Food</label><span style={styles.sliderValue}>{formData.fried_potato_consumption}</span></div>
                                    <input type="range" name="fried_potato_consumption" min="0" max="60" value={formData.fried_potato_consumption} onChange={handleChange} style={{ width: '100%', height: '6px', appearance: 'none', borderRadius: '5px', background: getSliderBackground(formData.fried_potato_consumption, 60) }} />
                                </div>
                            </div>
                        </div>
                    )}

                    <div style={styles.footerSection}>
                        <button type="button" style={styles.prevButton} onClick={prevStep}>Back</button>
                        {currentStep < 3 ? (
                            <button type="button" style={styles.nextButton} onClick={nextStep}>Next Step</button>
                        ) : (
                            <button type="submit" style={styles.nextButton}>Analyze My Health</button>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Assessment;