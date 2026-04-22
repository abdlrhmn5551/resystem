import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/card';
import { Button } from '../../components/button';
import { Input } from '../../components/input';
import { useLanguage } from '../../context/LanguageContext';
import { apiServices } from '../../services/api';
import { toast } from 'sonner';

export function POSLogin() {
  const { t, direction } = useLanguage();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiServices.auth.login({ email, password });
      toast.success(t('pos_auth.login_success') || 'Login successful');
      navigate('/start-shift');
    } catch (error: any) {
      toast.error(error.response?.data?.message || t('pos_auth.login_error') || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center bg-[var(--background)] p-4 transition-all duration-300 ${direction === 'rtl' ? 'text-right' : 'text-left'}`}>
      <Card className="w-full max-w-md shadow-2xl border-none bg-[var(--card)]/50 backdrop-blur-md">
        <CardHeader className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] rounded-2xl mx-auto mb-6 shadow-lg shadow-[var(--primary)]/20 animate-pulse" />
          <CardTitle className="text-3xl font-black tracking-tight">{t('pos_auth.login_title')}</CardTitle>
          <p className="text-[var(--muted-foreground)] mt-2 font-medium">
            {t('pos_auth.login_desc')}
          </p>
        </CardHeader>
        <CardContent>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <Input
              label={t('pos_auth.id_label')}
              placeholder={t('pos_auth.id_placeholder')}
              className="rounded-xl border-2 focus:border-[var(--primary)] transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label={t('pos_auth.pin_label')}
              type="password"
              placeholder={t('pos_auth.pin_placeholder')}
              className="rounded-xl border-2 focus:border-[var(--primary)] transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full h-14 rounded-xl font-black text-lg shadow-lg shadow-[var(--primary)]/20"
              disabled={loading}
            >
              {loading ? 'Logging in...' : t('nav.login')}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <a href="#" className="text-[var(--primary)] font-bold hover:underline transition-all">
              {t('pos_auth.forgot_pin')}
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
