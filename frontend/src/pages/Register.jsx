import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export default function Register() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await api.post('/auth/register', { email, password });
            login(res.data.token, res.data.email);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h1 style={styles.title}>Create account</h1>
                <p style={styles.subtitle}>Start checking your passwords</p>

                {error && <p style={styles.error}>{error}</p>}

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.field}>
                        <label style={styles.label}>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            style={styles.input}
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    <div style={styles.field}>
                        <label style={styles.label}>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={styles.input}
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <button type="submit" style={styles.button} disabled={loading}>
                        {loading ? 'Creating account...' : 'Create account'}
                    </button>
                </form>

                <p style={styles.footer}>
                    Already have an account?{' '}
                    <Link to="/login" style={styles.link}>Log in</Link>
                </p>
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
    },
    card: {
        backgroundColor: '#1a1a24',
        padding: '2.5rem',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '420px',
        border: '1px solid rgba(255,255,255,0.08)',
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
        marginBottom: '1.5rem',
    },
    error: {
        backgroundColor: 'rgba(255,92,92,0.1)',
        border: '1px solid rgba(255,92,92,0.3)',
        color: '#ff5c5c',
        padding: '0.75rem',
        borderRadius: '8px',
        fontSize: '0.85rem',
        marginBottom: '1rem',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
    },
    field: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.4rem',
    },
    label: {
        color: '#a0a0a0',
        fontSize: '0.85rem',
    },
    input: {
        padding: '0.75rem 1rem',
        backgroundColor: '#0f0f13',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '8px',
        color: '#f0eee8',
        fontSize: '0.95rem',
        outline: 'none',
    },
    button: {
        padding: '0.8rem',
        backgroundColor: '#c8ff57',
        color: '#0a0a0f',
        border: 'none',
        borderRadius: '8px',
        fontSize: '0.95rem',
        fontWeight: '700',
        cursor: 'pointer',
        marginTop: '0.5rem',
    },
    footer: {
        color: '#7a7878',
        fontSize: '0.85rem',
        textAlign: 'center',
        marginTop: '1.5rem',
    },
    link: {
        color: '#c8ff57',
        textDecoration: 'none',
    },
};