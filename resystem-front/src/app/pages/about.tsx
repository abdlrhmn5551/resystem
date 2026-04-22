import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { Card, CardContent } from '../components/card';
import { motion } from 'framer-motion';
import { Users, Target, Heart } from 'lucide-react';

export function About() {
  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white">
      <Navbar />

      <section className="relative pt-40 pb-32 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-primary opacity-5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-[700px] h-[700px] bg-image-purple opacity-10 blur-[130px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center max-w-4xl mx-auto mb-24">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-block px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-primary text-xs font-black uppercase tracking-[0.2em] mb-8"
            >
              📖 {'Our Story'}
            </motion.div>
            <h1 className="text-6xl md:text-8xl font-black mb-10 tracking-tighter leading-none">
              BORN FROM <br />
              <span className="bg-image-purple bg-clip-text text-transparent italic">PASSION</span>
            </h1>
            <p className="text-xl md:text-2xl text-neutral-400 font-medium max-w-2xl mx-auto leading-relaxed">
              We're on a mission to empower restaurants with cutting-edge technology that feels like second nature.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-32">
            {[
              { icon: Target, title: 'Our Mission', desc: 'To empower restaurant owners with tools that simplify operations and drive exponential growth.', color: 'from-orange-500 to-red-500' },
              { icon: Heart, title: 'Our Values', desc: 'Innovation, transparency, and a relentless focus on customer success drive everything we do.', color: 'from-purple-500 to-pink-500' },
              { icon: Users, title: 'Our Team', desc: 'A collective of designers and engineers obsessed with creating the perfect hospitality experience.', color: 'from-blue-500 to-indigo-600' },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card variant="glass" className="h-full group">
                  <CardContent className="p-10 text-center flex flex-col items-center">
                    <div className={`w-16 h-16 bg-gradient-to-br ${item.color} rounded-2xl flex items-center justify-center mb-8 shadow-2xl transition-transform group-hover:scale-110 duration-500`}>
                      <item.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-black mb-4 uppercase tracking-tight">{item.title}</h3>
                    <p className="text-neutral-500 font-bold leading-relaxed">{item.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <motion.div
            className="max-w-4xl mx-auto glass rounded-[3rem] p-12 md:p-20 border-white/5"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-black mb-10 uppercase tracking-tighter italic text-primary">REDEFINING INDUSTRY STANDARDS</h2>
            <div className="space-y-8 text-neutral-300 text-lg font-medium leading-relaxed">
              <p>
                ReSystem was founded by a team of hospitality veterans and software architects who realized that the heartbeat of any restaurant—its POS—was often its weakest link.
              </p>
              <p>
                We didn't just want to build another tool. We wanted to build a philosophy. A system that integrates seamlessly into the high-pressure environment of a kitchen while providing the clean, data-driven insights needed in the boardroom.
              </p>
              <p>
                Today, ReSystem powers thousands of tables worldwide. We remain committed to the craftsmen of the culinary world, building the digital backbone they deserve.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
