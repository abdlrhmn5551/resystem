import { Link } from 'react-router';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/card';
import { Button } from '../../components/button';
import { Input } from '../../components/input';
import { useLanguage } from '../../context/LanguageContext';

export function POSLogin() {
  const { t, direction } = useLanguage();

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
          <form className="space-y-5">
            <Input
              label={t('pos_auth.id_label')}
              placeholder={t('pos_auth.id_placeholder')}
              className="rounded-xl border-2 focus:border-[var(--primary)] transition-all"
            />
            <Input
              label={t('pos_auth.pin_label')}
              type="password"
              placeholder={t('pos_auth.pin_placeholder')}
              className="rounded-xl border-2 focus:border-[var(--primary)] transition-all"
            />
            <div>
              <label className="block mb-2 text-sm font-bold">{t('pos_auth.branch_label')}</label>
              <select className={`w-full px-4 py-3 bg-[var(--muted)]/50 border-2 border-transparent rounded-xl focus:outline-none focus:border-[var(--primary)] focus:bg-[var(--background)] transition-all appearance-none ${direction === 'rtl' ? 'text-right' : 'text-left'}`}>
                <option>{t('main_pos.branch')}</option>
                <option>Downtown Branch</option>
                <option>Airport Branch</option>
              </select>
            </div>
            <Link to="/pos/start-shift">
              <Button variant="primary" size="lg" className="w-full h-14 rounded-xl font-black text-lg shadow-lg shadow-[var(--primary)]/20">
                {t('nav.login')}
              </Button>
            </Link>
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
