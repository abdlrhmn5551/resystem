import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Zap, Shield, BarChart3, Users, Smartphone, Globe } from 'lucide-react';
import { Button } from '../components/button';
import { Card, CardContent } from '../components/card';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { useLanguage } from '../context/LanguageContext';

export function Landing() {
  const { t, direction } = useLanguage();

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  };

  const stagger = {
    initial: { opacity: 0 },
    whileInView: { opacity: 1 },
    viewport: { once: true },
    transition: { staggerChildren: 0.1 }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white selection:bg-primary selection:text-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[800px] bg-image-purple opacity-20 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/4 right-0 w-96 h-96 bg-primary opacity-10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div
            className="text-center max-w-5xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="inline-block px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-primary text-xs font-black uppercase tracking-[0.2em] mb-8"
            >
              🚀 {t('hero.new_version') || 'The Future of POS'}
            </motion.div>

            <h1 className="text-6xl md:text-8xl font-black mb-10 leading-[1.1] tracking-tighter">
              {t('hero.title_part1') || 'REIMAGINE YOUR'} <br />
              <span className="bg-image-purple bg-clip-text text-transparent italic">
                {t('hero.title_part2') || 'RESTAURANT'}
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-neutral-400 mb-12 max-w-2xl mx-auto font-medium leading-relaxed">
              {t('hero.desc') || 'Scale faster with ReSystem. The only all-in-one platform for modern hospitality business.'}
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Link to="/register">
                <Button variant="primary" size="lg" className="h-16 px-10 text-lg group">
                  {t('hero.get_started') || 'Start Free Today'}
                  {direction === 'rtl' ? (
                    <ArrowLeft className="w-6 h-6 group-hover:-translate-x-2 transition-transform" />
                  ) : (
                    <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                  )}
                </Button>
              </Link>
              <Link to="/dashboard/overview">
                <Button variant="ghost" size="lg" className="h-16 px-10 text-lg border border-white/10">
                  {t('hero.demo') || 'Live Preview'}
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Feature Showcase */}
          <motion.div
            className="mt-24 relative"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
          >
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0B0B0B] to-transparent z-10" />
            <div className="glass rounded-[3rem] p-4 border-white/10 shadow-2xl relative overflow-hidden">
              <div className="bg-[#0B0B0B] rounded-[2.5rem] p-8 md:p-12 min-h-[500px] flex items-center justify-center border border-white/5">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 w-full max-w-4xl opacity-50">
                  {[Zap, Shield, BarChart3, Users].map((Icon, i) => (
                    <div key={i} className="aspect-square bg-white/5 rounded-3xl animate-pulse" />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-12"
            variants={stagger}
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true }}
          >
            {[
              { label: 'Users', value: '10K+' },
              { label: 'Orders', value: '2M+' },
              { label: 'Uptime', value: '99.9%' },
              { label: 'Countries', value: '15+' },
            ].map((stat, i) => (
              <motion.div key={i} className="text-center" variants={fadeIn}>
                <h4 className="text-4xl md:text-5xl font-black text-white mb-2">{stat.value}</h4>
                <p className="text-xs font-black uppercase tracking-widest text-primary">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Main Features */}
      <section className="py-32 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-24">
            <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-6">
              EVERYTHING YOU NEED TO <br />
              <span className="text-neutral-600 italic">DOMINATE THE MARKET</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Smartphone,
                title: t('feat.pos') || 'Modern POS',
                desc: 'Lightning fast sales processing on any device.',
                color: 'from-orange-500 to-red-500'
              },
              {
                icon: Globe,
                title: t('feat.online') || 'Digital Menu',
                desc: 'QR code menus with direct ordering and payment.',
                color: 'from-blue-500 to-purple-500'
              },
              {
                icon: BarChart3,
                title: t('feat.analytics') || 'Deep Analytics',
                desc: 'Understand your business with powerful data insights.',
                color: 'from-emerald-500 to-teal-500'
              },
            ].map((feat, i) => (
              <motion.div
                key={i}
                variants={fadeIn}
                initial="initial"
                whileInView="whileInView"
                viewport={{ once: true }}
              >
                <Card variant="glass" hover className="h-full group">
                  <CardContent className="p-12 flex flex-col items-center text-center">
                    <div className={`w-20 h-20 rounded-3xl bg-gradient-to-br ${feat.color} flex items-center justify-center mb-8 shadow-2xl transition-transform group-hover:scale-110 duration-500`}>
                      <feat.icon className="w-10 h-10 text-white" />
                    </div>
                    <h3 className="text-2xl font-black mb-4">{feat.title}</h3>
                    <p className="text-neutral-500 font-medium leading-relaxed">{feat.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="glass rounded-[3.5rem] p-12 md:p-24 text-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-image-purple opacity-0 group-hover:opacity-10 transition-opacity duration-1000" />
            <h2 className="text-4xl md:text-7xl font-black mb-12 tracking-tighter leading-none">
              READY TO <br />
              <span className="text-primary italic">TRANSFORM?</span>
            </h2>
            <Link to="/register">
              <Button variant="primary" size="lg" className="h-20 px-12 text-xl shadow-[0_0_50px_rgba(255,122,0,0.3)]">
                {t('cta.start') || 'Get Started Now'}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
