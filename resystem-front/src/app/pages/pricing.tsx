import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { Button } from '../components/button';
import { Card, CardContent } from '../components/card';
import { Check, Zap, Rocket } from 'lucide-react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';

export function Pricing() {
  const plans = [
    {
      name: 'Starter',
      price: '$49',
      period: '/month',
      desc: 'Perfect for small cafes and food trucks',
      icon: Zap,
      features: [
        'Single location',
        'Up to 3 users',
        'Basic POS features',
        'Sales reports',
        'Email support',
        'Cloud backup',
      ],
    },
    {
      name: 'Professional',
      price: '$149',
      period: '/month',
      desc: 'Ideal for growing restaurants',
      icon: Rocket,
      features: [
        'Up to 3 locations',
        'Up to 15 users',
        'Advanced POS features',
        'Advanced analytics',
        'Priority support',
        'Kitchen display system',
        'Inventory management',
        'Customer loyalty program',
      ],
      popular: true,
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      desc: 'For restaurant chains and franchises',
      icon: GlobeIcon,
      features: [
        'Unlimited locations',
        'Unlimited users',
        'Custom integrations',
        'Dedicated account manager',
        '24/7 phone support',
        'Advanced security',
        'Custom training',
        'SLA guarantee',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white">
      <Navbar />

      <section className="relative pt-40 pb-32 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/20 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-[600px] h-[600px] bg-image-purple opacity-10 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-24">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-block px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-primary text-xs font-black uppercase tracking-[0.2em] mb-6"
            >
              💎 {'Flexible Plans'}
            </motion.div>
            <h1 className="text-6xl md:text-7xl font-black mb-10 tracking-tighter">
              SIMPLE <br />
              <span className="bg-image-purple bg-clip-text text-transparent italic">TRANSPARENT</span>
            </h1>
            <p className="text-xl text-neutral-400 font-medium">
              Choose the plan that's right for your business. All plans include a 14-day free trial.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan, i) => {
              const Icon = plan.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card
                    variant={plan.popular ? 'obsidian' : 'glass'}
                    className={`h-full flex flex-col relative group transition-transform hover:scale-[1.02] duration-500 ${plan.popular ? 'border-primary/50 shadow-2xl shadow-primary/10' : ''}`}
                  >
                    {plan.popular && (
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white px-6 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl">
                        Most Popular
                      </div>
                    )}

                    <CardContent className="p-10 flex flex-col h-full">
                      <div className="flex items-center justify-between mb-8">
                        <div>
                          <h3 className="text-2xl font-black mb-2 uppercase tracking-tight">{plan.name}</h3>
                          <p className="text-neutral-500 text-sm font-medium">{plan.desc}</p>
                        </div>
                        <div className={`w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-primary`}>
                          <Icon className="w-7 h-7" />
                        </div>
                      </div>

                      <div className="mb-10">
                        <span className="text-5xl font-black tracking-tighter">{plan.price}</span>
                        <span className="text-neutral-500 font-black uppercase tracking-widest text-xs ml-2">{plan.period}</span>
                      </div>

                      <ul className="space-y-4 mb-12 flex-1">
                        {plan.features.map((feature, j) => (
                          <li key={j} className="flex items-start gap-3">
                            <div className="w-5 h-5 rounded-md bg-primary/10 flex items-center justify-center mt-0.5">
                              <Check className="w-3 h-3 text-primary stroke-[4px]" />
                            </div>
                            <span className="text-neutral-400 text-sm font-bold">{feature}</span>
                          </li>
                        ))}
                      </ul>

                      <Link to="/register">
                        <Button
                          variant={plan.popular ? 'primary' : 'ghost'}
                          className={`w-full h-16 text-sm font-black uppercase tracking-widest rounded-2xl ${!plan.popular ? 'border border-white/10 hover:bg-white/5' : ''}`}
                        >
                          Get Started
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-24 text-center">
            <p className="text-neutral-600 text-xs font-black uppercase tracking-[0.3em]">
              All plans include free updates and no hidden fees
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function GlobeIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}
