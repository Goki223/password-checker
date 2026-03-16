import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';

const scoreConfig = {
    0: { label: 'Very weak',   color: '#ff5c5c' },
    1: { label: 'Weak',        color: '#ff5c5c' },
    2: { label: 'Fair',        color: '#ffb347' },
    3: { label: 'Strong',      color: '#c8ff57' },
    4: { label: 'Very strong', color: '#57ff9a' },
};

export default function Dashboard() {
    const [passwords, setPasswords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [editLabel, setEditLabel] = useState('');
    const [error, setError] = useState('');
    const { email, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchPasswords();
    }, []);

    const fetchPasswords = async () => {
        try {
            const res = await api.get('/passwords');
            setPasswords(res.data);
        } catch (err) {
            setError('Failed to load passwords.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/passwords/${id}`);
            setPasswords(passwords.filter((p) => p.id !== id));
        } catch (err) {
            setError('Failed to delete.');
        }
    };

    const handleEditStart = (entry) => {
        setEditingId(entry.id);
        setEditLabel(entry.label);
    };

    const handleEditSave = async (id) => {
        try {
            const res = await api.put(`/passwords/${id}`, { label: editLabel });
            setPasswords(passwords.map((p) => p.id === id ? res.data : p));
            setEditingId(null);
        } catch (err) {
            setError('Failed to update.');
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div style={styles.container}>
            <div style={styles.inner}>

                <div style={styles.header}>
                    <div>
                        <h1 style={styles.title}>Dashboard</h1>
                        <p style={styles.subtitle}>{email}</p>
                    </div>
                    <div style={styles.headerBtns}>
                        <button onClick={() => navigate('/checker')} style={styles.primaryBtn}>
                            + New check
                        </button>
                        <button onClick={handleLogout} style={styles.ghostBtn}>
                            Log out
                        </button>
                    </div>
                </div>

                {error && <p style={styles.error}>{error}</p>}

                {loading && (
                    <p style={styles.muted}>Loading...</p>
                )}

                {!loading && passwords.length === 0 && (
                    <div style={styles.empty}>
                        <p style={styles.emptyText}>No saved passwords yet.</p>
                        <button onClick={() => navigate('/checker')} style={styles.primaryBtn}>
                            Check your first password
                        </button>
                    </div>
                )}

                {!loading && passwords.length > 0 && (
                    <div style={styles.list}>
                        {passwords.map((entry) => {
                            const config = scoreConfig[entry.strengthScore];
                            const isEditing = editingId === entry.id;

                            return (
                                <div key={entry.id} style={styles.card}>
                                    <div style={styles.cardTop}>

                                        {isEditing ? (
                                            <input
                                                value={editLabel}
                                                onChange={(e) => setEditLabel(e.target.value)}
                                                style={styles.editInput}
                                                autoFocus
                                            />
                                        ) : (
                                            <span style={styles.cardLabel}>{entry.label}</span>
                                        )}

                                        <span style={{ ...styles.scoreBadge, color: config.color, borderColor: config.color }}>
                      {config.label}
                    </span>
                                    </div>

                                    <p style={styles.cardFeedback}>{entry.feedback}</p>

                                    <div style={styles.cardBottom}>
                    <span style={styles.cardDate}>
                      {new Date(entry.createdAt).toLocaleDateString()}
                    </span>

                                        <div style={styles.cardActions}>
                                            {isEditing ? (
                                                <>
                                                    <button onClick={() => handleEditSave(entry.id)} style={styles.actionBtn}>
                                                        Save
                                                    </button>
                                                    <button onClick={() => setEditingId(null)} style={styles.ghostActionBtn}>
                                                        Cancel
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button onClick={() => handleEditStart(entry)} style={styles.actionBtn}>
                                                        Rename
                                                    </button>
                                                    <button onClick={() => handleDelete(entry.id)} style={styles.deleteBtn}>
                                                        Delete
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: '100vh',
        backgroundColor: '#0f0f13',
        padding: '2rem 1rem',
    },
    inner: {
        maxWidth: '680px',
        margin: '0 auto',
    },
    header: {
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
    headerBtns: {
        display: 'flex',
        gap: '0.75rem',
    },
    primaryBtn: {
        backgroundColor: '#c8ff57',
        color: '#0a0a0f',
        border: 'none',
        borderRadius: '8px',
        padding: '0.6rem 1.2rem',
        fontWeight: '700',
        fontSize: '0.85rem',
        cursor: 'pointer',
    },
    ghostBtn: {
        backgroundColor: 'transparent',
        color: '#a0a0a0',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '8px',
        padding: '0.6rem 1.2rem',
        fontSize: '0.85rem',
        cursor: 'pointer',
    },
    error: {
        color: '#ff5c5c',
        fontSize: '0.85rem',
        marginBottom: '1rem',
    },
    muted: {
        color: '#7a7878',
        fontSize: '0.9rem',
    },
    empty: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1rem',
        padding: '4rem 0',
    },
    emptyText: {
        color: '#7a7878',
        fontSize: '0.95rem',
    },
    list: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
    },
    card: {
        backgroundColor: '#1a1a24',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '12px',
        padding: '1.25rem 1.5rem',
    },
    cardTop: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '0.5rem',
    },
    cardLabel: {
        color: '#f0eee8',
        fontWeight: '700',
        fontSize: '1rem',
    },
    scoreBadge: {
        fontSize: '0.75rem',
        fontWeight: '700',
        border: '1px solid',
        borderRadius: '20px',
        padding: '0.2rem 0.75rem',
    },
    cardFeedback: {
        color: '#7a7878',
        fontSize: '0.85rem',
        lineHeight: '1.5',
        marginBottom: '1rem',
    },
    cardBottom: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardDate: {
        color: '#555',
        fontSize: '0.78rem',
    },
    cardActions: {
        display: 'flex',
        gap: '0.5rem',
    },
    actionBtn: {
        backgroundColor: 'transparent',
        border: '1px solid rgba(255,255,255,0.1)',
        color: '#a0a0a0',
        borderRadius: '6px',
        padding: '0.35rem 0.75rem',
        fontSize: '0.8rem',
        cursor: 'pointer',
    },
    ghostActionBtn: {
        backgroundColor: 'transparent',
        border: 'none',
        color: '#555',
        fontSize: '0.8rem',
        cursor: 'pointer',
        padding: '0.35rem 0.5rem',
    },
    deleteBtn: {
        backgroundColor: 'transparent',
        border: '1px solid rgba(255,92,92,0.3)',
        color: '#ff5c5c',
        borderRadius: '6px',
        padding: '0.35rem 0.75rem',
        fontSize: '0.8rem',
        cursor: 'pointer',
    },
    editInput: {
        backgroundColor: '#0f0f13',
        border: '1px solid rgba(200,255,87,0.3)',
        borderRadius: '6px',
        color: '#f0eee8',
        padding: '0.35rem 0.75rem',
        fontSize: '0.95rem',
        outline: 'none',
        flex: 1,
        marginRight: '1rem',
    },
};