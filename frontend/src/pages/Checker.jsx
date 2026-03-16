import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import zxcvbn from 'zxcvbn';
import api from '../api';

const scoreConfig = {
    0: { label: 'Very weak', color: '#ff5c5c', width: '5%' },
    1: { label: 'Weak',      color: '#ff5c5c', width: '25%' },
    2: { label: 'Fair',      color: '#ffb347', width: '50%' },
    3: { label: 'Strong',    color: '#c8ff57', width: '75%' },
    4: { label: 'Very strong', color: '#57ff9a', width: '100%' },
};

export default function Checker() {
    const [password, setPassword] = useState('');
    const [label, setLabel] = useState('');
    const [show, setShow] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const result = password ? zxcvbn(password) : null;
    const score = result ? result.score : 0;
    const config = scoreConfig[score];

    const feedback = result
        ? [
        ...(result.feedback.warning ? [result.feedback.warning] : []),
        ...result.feedback.suggestions,
    ].join(' ') || 'Looks good!'
        : '';

    const handleSave = async () => {
        if (!password || !label) {
            setError('Please enter both a label and a password before saving.');
            return;
        }
        setError('');
        setSaving(true);
        try {
            await api.post('/passwords', {
                label,
                password,
                strengthScore: score,
                feedback,
            });
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to save.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>

                <div style={styles.topRow}>
                    <div>
                        <h1 style={styles.title}>Password checker</h1>
                        <p style={styles.subtitle}>Analyze and save your passwords</p>
                    </div>
                    <button onClick={() => navigate('/dashboard')} style={styles.navBtn}>
                        Dashboard →
                    </button>
                </div>

                <div style={styles.field}>
                    <label style={styles.label}>Password to analyze</label>
                    <div style={styles.inputWrap}>
                        <input
                            type={show ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => { setPassword(e.target.value); setSaved(false); }}
                            style={styles.input}
                            placeholder="Type a password..."
                        />
                        <button onClick={() => setShow(!show)} style={styles.eyeBtn}>
                            {show ? 'Hide' : 'Show'}
                        </button>
                    </div>
                </div>

                {result && (
                    <>
                        <div style={styles.meterWrap}>
                            <div style={styles.meterTrack}>
                                <div style={{
                                    ...styles.meterFill,
                                    width: config.width,
                                    backgroundColor: config.color,
                                }} />
                            </div>
                            <span style={{ ...styles.scoreLabel, color: config.color }}>
                {config.label}
              </span>
                        </div>

                        <div style={styles.statsRow}>
                            <div style={styles.stat}>
                                <span style={styles.statValue}>{result.guesses_log10.toFixed(1)}</span>
                                <span style={styles.statLabel}>log₁₀ guesses</span>
                            </div>
                            <div style={styles.stat}>
                                <span style={styles.statValue}>{password.length}</span>
                                <span style={styles.statLabel}>characters</span>
                            </div>
                            <div style={styles.stat}>
                                <span style={styles.statValue}>{score} / 4</span>
                                <span style={styles.statLabel}>score</span>
                            </div>
                        </div>

                        {feedback && (
                            <div style={styles.feedbackBox}>
                                <p style={styles.feedbackText}>{feedback}</p>
                            </div>
                        )}

                        <div style={styles.field}>
                            <label style={styles.label}>Save as</label>
                            <input
                                type="text"
                                value={label}
                                onChange={(e) => setLabel(e.target.value)}
                                style={styles.input}
                                placeholder="e.g. Gmail account"
                            />
                        </div>

                        {error && <p style={styles.error}>{error}</p>}

                        <button
                            onClick={handleSave}
                            style={{
                                ...styles.saveBtn,
                                backgroundColor: saved ? '#57ff9a' : '#c8ff57',
                            }}
                            disabled={saving}
                        >
                            {saving ? 'Saving...' : saved ? 'Saved ✓' : 'Save password record'}
                        </button>
                    </>
                )}

                {!result && (
                    <div style={styles.empty}>
                        Start typing a password above to analyze it
                    </div>
                )}

            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0f0f13',
        padding: '2rem 1rem',
    },
    card: {
        backgroundColor: '#1a1a24',
        padding: '2.5rem',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '520px',
        border: '1px solid rgba(255,255,255,0.08)',
    },
    topRow: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '2rem',
    },
    title: {
        color: '#f0eee8',
        fontSize: '1.6rem',
        fontWeight: '700',
        marginBottom: '0.25rem',
    },
    subtitle: {
        color: '#7a7878',
        fontSize: '0.9rem',
    },
    navBtn: {
        backgroundColor: 'transparent',
        border: '1px solid rgba(255,255,255,0.1)',
        color: '#a0a0a0',
        padding: '0.5rem 1rem',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '0.85rem',
    },
    field: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.4rem',
        marginBottom: '1rem',
    },
    label: {
        color: '#a0a0a0',
        fontSize: '0.85rem',
    },
    inputWrap: {
        position: 'relative',
        display: 'flex',
    },
    input: {
        flex: 1,
        padding: '0.75rem 1rem',
        backgroundColor: '#0f0f13',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '8px',
        color: '#f0eee8',
        fontSize: '0.95rem',
        outline: 'none',
    },
    eyeBtn: {
        position: 'absolute',
        right: '0.75rem',
        top: '50%',
        transform: 'translateY(-50%)',
        background: 'none',
        border: 'none',
        color: '#7a7878',
        cursor: 'pointer',
        fontSize: '0.8rem',
    },
    meterWrap: {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        marginBottom: '1.2rem',
    },
    meterTrack: {
        flex: 1,
        height: '6px',
        backgroundColor: 'rgba(255,255,255,0.08)',
        borderRadius: '3px',
        overflow: 'hidden',
    },
    meterFill: {
        height: '100%',
        borderRadius: '3px',
        transition: 'width 0.3s ease, background-color 0.3s ease',
    },
    scoreLabel: {
        fontSize: '0.85rem',
        fontWeight: '700',
        minWidth: '80px',
        textAlign: 'right',
    },
    statsRow: {
        display: 'flex',
        gap: '1rem',
        marginBottom: '1.2rem',
    },
    stat: {
        flex: 1,
        backgroundColor: '#0f0f13',
        borderRadius: '8px',
        padding: '0.75rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.25rem',
    },
    statValue: {
        color: '#f0eee8',
        fontSize: '1.1rem',
        fontWeight: '700',
    },
    statLabel: {
        color: '#7a7878',
        fontSize: '0.75rem',
    },
    feedbackBox: {
        backgroundColor: 'rgba(200,255,87,0.06)',
        border: '1px solid rgba(200,255,87,0.15)',
        borderRadius: '8px',
        padding: '0.75rem 1rem',
        marginBottom: '1.2rem',
    },
    feedbackText: {
        color: '#c8ff57',
        fontSize: '0.85rem',
        lineHeight: '1.5',
    },
    error: {
        color: '#ff5c5c',
        fontSize: '0.85rem',
        marginBottom: '0.75rem',
    },
    saveBtn: {
        width: '100%',
        padding: '0.8rem',
        backgroundColor: '#c8ff57',
        color: '#0a0a0f',
        border: 'none',
        borderRadius: '8px',
        fontSize: '0.95rem',
        fontWeight: '700',
        cursor: 'pointer',
    },
    empty: {
        color: '#7a7878',
        fontSize: '0.9rem',
        textAlign: 'center',
        padding: '2rem 0',
    },
};