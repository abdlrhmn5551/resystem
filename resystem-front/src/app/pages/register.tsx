import { Link } from 'react-router';
import { Input } from '../components/input';
import { Button } from '../components/button';
import { Card, CardContent } from '../components/card';
import { useLanguage } from '../context/LanguageContext';
import { motion } from 'framer-motion';
import { Store, User, Mail, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';
import { toast } from 'sonner';
import { useState } from 'react';
import { useNavigate } from 'react-router';

export function Register() {
  const { t, direction } = useLanguage();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    restaurant_name: '',
    name: '',
    email: '',
    password: '',
    password_confirmation: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.auth.register(formData);
      toast.success(t('auth.register_success') || 'Account synchronized');
      navigate('/login');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Synchronization failure');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center bg-[#0B0B0B] text-white p-6 relative overflow-hidden ${direction === 'rtl' ? 'font-cairo' : 'font-inter'}`}>
      {/* Background Ambience */}
      <div className="absolute top-0 right-0 w-full h-full pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] bg-primary/5 blur-[160px] rounded-full" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-image-purple opacity-20 blur-[120px] rounded-full" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl relative z-10 my-12"
      >
        <Link to="/" className="inline-flex items-center gap-2 mb-12 group">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 rotate-3 group-hover:rotate-0 transition-transform">
            <span className="text-white font-black italic">RS</span>
          </div>
          <span className="font-black text-xl tracking-tighter uppercase text-white/50 group-hover:text-white transition-colors">ReSystem</span>
        </Link>

        <Card variant="obsidian" className="p-1 md:p-2 overflow-visible">
          <CardContent className="p-8 md:p-14">
            <div className="mb-12 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest mb-6">
                <ShieldCheck className="w-3 h-3" />
                Secure Onboarding
              </div>
              <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tighter uppercase leading-none">
                START YOUR <br />
                <span className="bg-image-purple bg-clip-text text-transparent italic">JOURNEY</span>
              </h1>
              <p className="text-neutral-500 font-bold text-lg max-w-md">
                Join thousands of restaurants scaling with ReSystem.
              </p>
            </div>

            <form className="space-y-8" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Input
                  label={t('auth.restaurant_name')}
                  placeholder="The Chef's Palette"
                  icon={<Store className="w-5 h-5" />}
                  value={formData.restaurant_name}
                  onChange={(e) => setFormData({ ...formData, restaurant_name: e.target.value })}
                  required
                />
                <Input
                  label={t('auth.your_name')}
                  placeholder="Alex Rivera"
                  icon={<User className="w-5 h-5" />}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
                <div className="md:col-span-2">
                  <Input
                    label={t('auth.email')}
                    placeholder="alex@example.com"
                    icon={<Mail className="w-5 h-5" />}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                <Input
                  label={t('auth.password')}
                  type="password"
                  placeholder="••••••••"
                  icon={<Lock className="w-5 h-5" />}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
                <Input
                  label={t('auth.confirm_password')}
                  type="password"
                  placeholder="••••••••"
                  icon={<Lock className="w-5 h-5" />}
                  value={formData.password_confirmation}
                  onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                  required
                />
              </div>

              <div className="flex flex-col gap-6">
                <Button variant="primary" size="lg" className="h-16 w-full text-lg group italic" disabled={loading}>
                  {loading ? 'SYNCHRONIZING...' : t('auth.create_account')}
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                </Button>
                <label className="flex items-start gap-4 cursor-pointer group">
                  <div className="relative mt-1">
                    <input type="checkbox" className="peer sr-only" />
                    <div className="w-6 h-6 border-2 border-white/10 rounded-lg bg-white/5 peer-checked:bg-primary peer-checked:border-primary transition-all flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full opacity-0 peer-checked:opacity-100 transition-opacity" />
                    </div>
                  </div>
                  <span className="text-xs font-black uppercase tracking-widest text-neutral-500 group-hover:text-neutral-300 transition-colors leading-relaxed">
                    {t('auth.terms')}
                  </span>
                </label>

                <Link to="/dashboard" className="block">
                  <Button variant="primary" size="lg" className="w-full h-20 text-xl font-black uppercase tracking-widest gap-4 shadow-2xl shadow-primary/20 group">
                    {t('auth.create_account')}
                    <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                  </Button>
                </Link>
              </div>
            </form>

            <div className={`mt-12 text-center text-xs font-black uppercase tracking-[0.2em]`}>
              <span className="text-neutral-500">{t('auth.have_account')} </span>
              <Link to="/login" className="text-primary hover:text-primary-bright transition-colors decoration-2 underline-offset-4 hover:underline">
                {t('auth.sign_in')}
              </Link>
            </div>
          </CardContent>
        </Card>

        <div className="mt-12 grid grid-cols-3 gap-8">
          {[
            { val: '14 Days', label: 'Free Trial' },
            { val: '24/7', label: 'Support' },
            { val: '100%', label: 'Secure' }
          ].map((stat, i) => (
            <div key={i} className="text-center">
              <div className="text-lg font-black text-white">{stat.val}</div>
              <div className="text-[10px] font-black text-neutral-600 uppercase tracking-widest">{stat.label}</div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

