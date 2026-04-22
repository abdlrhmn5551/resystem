import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { Input } from '../components/input';
import { Button } from '../components/button';
import { Card, CardContent } from '../components/card';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { Lock, Mail, ArrowRight } from 'lucide-react';

export function Login() {
  const { t, direction } = useLanguage();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.auth.login({ email, password });
      toast.success(t('auth.login_success') || 'Login successful');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.message || t('auth.login_error') || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center bg-[#0B0B0B] text-white p-6 relative overflow-hidden ${direction === 'rtl' ? 'font-cairo' : 'font-inter'}`}>
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 blur-[150px] rounded-full" />
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-image-purple opacity-20 blur-[120px] rounded-full" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg relative z-10"
      >
        <Link to="/" className="inline-flex items-center gap-2 mb-12 group">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 rotate-3 group-hover:rotate-0 transition-transform">
            <span className="text-white font-black italic">RS</span>
          </div>
          <span className="font-black text-xl tracking-tighter uppercase text-white/50 group-hover:text-white transition-colors">ReSystem</span>
        </Link>

        <Card variant="obsidian" className="p-1 md:p-2 overflow-visible">
          <CardContent className="p-8 md:p-12">
            <div className="mb-10 text-center md:text-left">
              <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tighter uppercase leading-none">
                WELCOME <br />
                <span className="bg-image-purple bg-clip-text text-transparent italic">BACK</span>
              </h1>
              <p className="text-neutral-500 font-bold text-lg">
                Enter your credentials to access your dashboard.
              </p>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Input
                  label={t('auth.email')}
                  type="email"
                  placeholder="your@email.com"
                  icon={<Mail className="w-5 h-5" />}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Input
                  label={t('auth.password')}
                  type="password"
                  placeholder="••••••••"
                  icon={<Lock className="w-5 h-5" />}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative">
                    <input type="checkbox" className="peer sr-only" />
                    <div className="w-5 h-5 border-2 border-white/10 rounded-md bg-white/5 peer-checked:bg-primary peer-checked:border-primary transition-all" />
                  </div>
                  <span className="text-xs font-black uppercase tracking-widest text-neutral-500 group-hover:text-neutral-300 transition-colors">{t('auth.remember')}</span>
                </label>
                <Link to="/forgot-password" className="text-xs font-black uppercase tracking-widest text-primary hover:text-primary-bright transition-colors">
                  {t('auth.forgot')}
                </Link>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full h-18 text-lg font-black uppercase tracking-widest gap-3 shadow-2xl shadow-primary/20 mt-4 group"
                disabled={loading}
              >
                {loading ? t('auth.signing_in') || 'Signing in...' : t('auth.sign_in')}
                {!loading && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
              </Button>
            </form>

            <div className={`mt-12 text-center text-xs font-black uppercase tracking-[0.2em]`}>
              <span className="text-neutral-500">{t('auth.no_account')} </span>
              <Link to="/register" className="text-primary hover:text-primary-bright transition-colors decoration-2 underline-offset-4 hover:underline">
                {t('auth.sign_up')}
              </Link>
            </div>
          </CardContent>
        </Card>

        <p className="mt-8 text-center text-neutral-600 font-bold text-xs">
          By continuing, you agree to our Terms of Service.
        </p>
      </motion.div>
    </div>
  );
}

