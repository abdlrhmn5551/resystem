import { Link } from 'react-router';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/card';
import { Button } from '../../components/button';
import { Input } from '../../components/input';
import { Clock, User } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export function StartShift() {
  const { t, direction } = useLanguage();

  return (
    <div className={`min-h-screen flex items-center justify-center bg-[var(--background)] p-4 transition-all duration-300 ${direction === 'rtl' ? 'text-right' : 'text-left'}`}>
      <Card className="w-full max-w-md shadow-2xl border-none bg-[var(--card)]/50 backdrop-blur-md">
        <CardHeader className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-lg shadow-[var(--primary)]/20">
            <Clock className="w-10 h-10 text-white" />
          </div>
          <CardTitle className="text-3xl font-black tracking-tight">{t('shift.title')}</CardTitle>
          <p className="text-[var(--muted-foreground)] mt-2 font-medium">
            {t('shift.desc')}
          </p>
        </CardHeader>
        <CardContent>
          <form className="space-y-6">
            <div className="bg-[var(--muted)]/50 p-5 rounded-2xl border border-[var(--border)]">
              <div className={`flex items-center gap-4 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                <div className="w-12 h-12 bg-[var(--primary)]/10 rounded-xl flex items-center justify-center text-[var(--primary)]">
                  <User className="w-6 h-6" />
                </div>
                <div className={direction === 'rtl' ? 'text-right' : 'text-left'}>
                  <p className="font-black text-lg">John Doe</p>
                  <p className="text-sm text-[var(--muted-foreground)] font-bold">{t('main_pos.cashier')}</p>
                </div>
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm font-bold">{t('pos_auth.branch_label')}</label>
              <select className={`w-full px-4 py-3 bg-[var(--muted)]/50 border-2 border-transparent rounded-xl focus:outline-none focus:border-[var(--primary)] focus:bg-[var(--background)] transition-all appearance-none ${direction === 'rtl' ? 'text-right' : 'text-left'}`}>
                <option>{t('main_pos.branch')}</option>
                <option>Downtown Branch</option>
                <option>Airport Branch</option>
              </select>
            </div>

            <Input
              label={t('shift.cash_label')}
              type="number"
              placeholder="0.00"
              defaultValue="200.00"
              className="rounded-xl border-2 focus:border-[var(--primary)] transition-all"
            />

            <div className="bg-[var(--muted)]/30 p-5 rounded-2xl border-2 border-dashed border-[var(--border)] space-y-3">
              <div className={`flex justify-between items-center text-sm ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                <span className="text-[var(--muted-foreground)] font-bold">{t('shift.start_time')}</span>
                <span className="font-black tracking-wider">14:30:00</span>
              </div>
              <div className={`flex justify-between items-center text-sm ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                <span className="text-[var(--muted-foreground)] font-bold">{t('shift.date')}</span>
                <span className="font-black tracking-wider">March 2, 2026</span>
              </div>
            </div>

            <Link to="/pos">
              <Button variant="primary" size="lg" className="w-full h-14 rounded-xl font-black text-lg shadow-lg shadow-[var(--primary)]/20 transition-all">
                {t('shift.start_button')}
              </Button>
            </Link>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
