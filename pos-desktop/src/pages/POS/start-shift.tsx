import { useNavigate } from 'react-router';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/card';
import { Button } from '../../components/button';
import { Input } from '../../components/input';
import { Clock, User } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useState, useEffect } from 'react';
import { apiServices } from '../../services/api';
import { toast } from 'sonner';

export function StartShift() {
  const { t, direction } = useLanguage();
  const navigate = useNavigate();
  const [cash, setCash] = useState('200.00');
  const [isStarting, setIsStarting] = useState(false);
  const user = JSON.parse(localStorage.getItem('pos_user') || '{}');

  useEffect(() => {
      const checkActiveShift = async () => {
          try {
              const res = await apiServices.shifts.current();
              if (res && res.shift) {
                  navigate('/pos');
              }
          } catch (e) {
              console.error('Failed to check active shift', e);
          }
      };
      checkActiveShift();
  }, [navigate]);

  const handleStartShift = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsStarting(true);
      try {
          // 1. Start Shift
          const shiftData = await apiServices.shifts.start({ opening_cash: parseFloat(cash) });
          // 2. Start Cash Drawer with the newly created shift_id
          await apiServices.cashDrawer.start({ shift_id: shiftData.id, opening_balance: parseFloat(cash) });
          
          toast.success('Shift started successfully!');
          navigate('/pos');
      } catch (err: any) {
          toast.error(err.response?.data?.message || 'Failed to start shift');
      } finally {
          setIsStarting(false);
      }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center bg-[var(--background)] p-4 transition-all duration-300 relative overflow-hidden ${direction === 'rtl' ? 'text-right' : 'text-left'}`}>
      {/* Cinematic Background Elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] mix-blend-screen animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-[120px] mix-blend-screen animate-pulse delay-1000" />
      
      <div className="w-full max-w-md relative z-10">
        <Card className="shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-white/10 glass-panel">
          <CardHeader className="text-center pb-2 pt-10">
            <div className="w-24 h-24 bg-gradient-to-br from-primary to-accent rounded-[2rem] mx-auto mb-6 flex items-center justify-center shadow-[0_10px_30px_rgba(255,122,0,0.4)]">
              <Clock className="w-12 h-12 text-white" />
            </div>
            <CardTitle className="text-4xl font-black tracking-tight text-white drop-shadow-md">{t('shift.title')}</CardTitle>
            <p className="text-white/50 mt-2 font-bold uppercase tracking-widest text-[10px]">
              {t('shift.desc')}
            </p>
          </CardHeader>
          <CardContent className="p-8">
            <form className="space-y-6" onSubmit={handleStartShift}>
              <div className="glass p-5 rounded-2xl border border-white/5 shadow-inner">
                <div className={`flex items-center gap-4 ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                  <div className="w-12 h-12 glass rounded-xl flex items-center justify-center text-primary border-white/10 shadow-inner">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div className={direction === 'rtl' ? 'text-right' : 'text-left'}>
                    <p className="font-black text-xl text-white drop-shadow-sm">{user?.name || 'Cashier'}</p>
                    <p className="text-[10px] text-white/50 font-black uppercase tracking-widest">{t('main_pos.cashier')}</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block mb-2 text-[10px] text-white/60 font-black uppercase tracking-widest">{t('pos_auth.branch_label')}</label>
                <div className="relative">
                  <select className={`w-full px-4 h-14 glass border-white/10 rounded-xl text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all appearance-none ${direction === 'rtl' ? 'text-right' : 'text-left'}`}>
                    <option className="bg-[#0B0B0B]">{t('main_pos.branch')}</option>
                    <option className="bg-[#0B0B0B]">Main Branch</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-2 text-[10px] text-white/60 font-black uppercase tracking-widest">{t('shift.cash_label')}</label>
                <Input
                  type="number"
                  placeholder="0.00"
                  value={cash}
                  onChange={(e) => setCash(e.target.value)}
                  className="h-16 text-2xl font-black glass border-white/10 rounded-2xl text-white placeholder:text-white/20 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  required
                />
              </div>

              <div className="glass p-5 rounded-2xl border border-white/5 shadow-inner space-y-3">
                <div className={`flex justify-between items-center text-sm ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                  <span className="text-white/50 font-black text-[10px] uppercase tracking-widest">{t('shift.start_time')}</span>
                  <span className="font-black tracking-wider text-white drop-shadow-sm">{new Date().toLocaleTimeString()}</span>
                </div>
                <div className={`flex justify-between items-center text-sm ${direction === 'rtl' ? 'flex-row-reverse' : ''}`}>
                  <span className="text-white/50 font-black text-[10px] uppercase tracking-widest">{t('shift.date')}</span>
                  <span className="font-black tracking-wider text-white drop-shadow-sm">{new Date().toLocaleDateString()}</span>
                </div>
              </div>

              <Button type="submit" disabled={isStarting} variant="primary" className="w-full h-16 rounded-[2rem] text-xl font-black uppercase tracking-widest shadow-[0_10px_30px_rgba(255,122,0,0.4)] group relative overflow-hidden bg-gradient-to-r from-primary to-accent text-white border-none disabled:opacity-50 disabled:shadow-none transition-all hover:scale-[1.02] mt-8">
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                <span className="relative z-10 drop-shadow-md">
                  {isStarting ? 'Starting...' : t('shift.start_button')}
                </span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
