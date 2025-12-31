import React, { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export default function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [pass, setPass] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            if (isLogin) {
                await signInWithEmailAndPassword(auth, email, pass);
            } else {
                await createUserWithEmailAndPassword(auth, email, pass);
            }
        } catch (err: any) {
            console.error(err);
            if (err.code === 'auth/invalid-credential') setError('פרטים שגויים');
            else if (err.code === 'auth/email-already-in-use') setError('המייל כבר רשום במערכת');
            else setError('שגיאה בהתחברות: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-8 space-y-6">
                <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-primary to-purple-600 rounded-2xl mx-auto flex items-center justify-center text-3xl shadow-lg mb-4">
                        💸
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">Budget Master</h1>
                    <p className="text-gray-500 text-sm mt-1">ניהול תקציב חכם ופשוט</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="אימייל"
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                        dir="ltr"
                    />
                    <Input
                        label="סיסמה"
                        type="password"
                        value={pass}
                        onChange={e => setPass(e.target.value)}
                        required
                        dir="ltr"
                    />

                    {error && (
                        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl text-center">
                            {error}
                        </div>
                    )}

                    <Button type="submit" isLoading={loading}>
                        {isLogin ? 'התחבר' : 'הרשמה'}
                    </Button>
                </form>

                <div className="text-center text-sm">
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-primary hover:text-primary-dark font-medium"
                    >
                        {isLogin ? 'אין לך משתמש? הירשם כאן' : 'יש לך משתמש? התחבר כאן'}
                    </button>
                </div>
            </div>
            <div className="mt-8 text-xs text-gray-400">
                v2.0 (React Beta)
            </div>
        </div>
    );
}
