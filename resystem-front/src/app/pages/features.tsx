import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { Card, CardContent } from '../components/card';
import { motion } from 'framer-motion';
import {
  ShoppingCart,
  BarChart3,
  Users,
  Package,
  Clock,
  Shield,
  Smartphone,
  Cloud,
  Zap,
  CreditCard,
  MessageSquare,
  Settings,
} from 'lucide-react';

export function Features() {
  const features = [
    {
      icon: ShoppingCart,
      title: 'Point of Sale',
      desc: 'Lightning-fast order processing with intuitive interface designed for speed and accuracy.',
      color: 'from-orange-500 to-red-500'
    },
    {
      icon: BarChart3,
      title: 'Advanced Analytics',
      desc: 'Real-time insights into sales, inventory, and performance with customizable dashboards.',
      color: 'from-blue-500 to-purple-500'
    },
    {
      icon: Users,
      title: 'Customer Management',
      desc: 'Build customer relationships with profiles, order history, and loyalty programs.',
      color: 'from-emerald-500 to-teal-500'
    },
    {
      icon: Package,
      title: 'Inventory Control',
      desc: 'Track stock levels, automate reordering, and reduce waste with smart inventory management.',
      color: 'from-amber-500 to-orange-600'
    },
    {
      icon: Clock,
      title: 'Table Management',
      desc: 'Optimize seating, track table status, and manage reservations effortlessly.',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: Shield,
      title: 'Security & Compliance',
      desc: 'Enterprise-grade security with role-based access control and audit logs.',
      color: 'from-blue-600 to-cyan-500'
    },
    {
      icon: Smartphone,
      title: 'Mobile Ready',
      desc: 'Works seamlessly on tablets and mobile devices for on-the-go management.',
      color: 'from-rose-500 to-orange-500'
    },
    {
      icon: Cloud,
      title: 'Cloud Sync',
      desc: 'Data syncs across all devices in real-time with automatic backups.',
      color: 'from-sky-500 to-blue-600'
    },
    {
      icon: Zap,
      title: 'Offline Mode',
      desc: 'Continue operations even without internet - syncs when connection is restored.',
      color: 'from-yellow-400 to-orange-500'
    },
    {
      icon: CreditCard,
      title: 'Payment Processing',
      desc: 'Accept all payment methods including cards, mobile wallets, and cash.',
      color: 'from-indigo-500 to-purple-600'
    },
    {
      icon: MessageSquare,
      title: 'Kitchen Display',
      desc: 'Real-time order updates to kitchen with priority management and timing.',
      color: 'from-teal-400 to-emerald-500'
    },
    {
      icon: Settings,
      title: 'Customizable',
      desc: 'Tailor the system to your specific needs with flexible configuration options.',
      color: 'from-neutral-500 to-neutral-700'
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white">
      <Navbar />

      <section className="relative pt-40 pb-32 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-image-purple opacity-10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-primary opacity-10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center max-w-4xl mx-auto mb-24">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-block px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-primary text-xs font-black uppercase tracking-[0.2em] mb-8"
            >
              ⚡ {'Capabilities'}
            </motion.div>
            <h1 className="text-6xl md:text-8xl font-black mb-10 tracking-tighter leading-none">
              POWERFUL <br />
              <span className="bg-image-purple bg-clip-text text-transparent italic">FEATURES</span>
            </h1>
            <p className="text-xl md:text-2xl text-neutral-400 font-medium max-w-2xl mx-auto">
              Everything you need to run a successful restaurant, all in one place.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Card variant="glass" hover className="h-full group">
                  <CardContent className="p-10">
                    <div className={`w-16 h-16 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center mb-8 shadow-2xl transition-transform group-hover:scale-110 duration-500`}>
                      <feature.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-black mb-4 uppercase tracking-tight">{feature.title}</h3>
                    <p className="text-neutral-500 font-bold leading-relaxed">{feature.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
