import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { Input } from '../components/input';
import { Button } from '../components/button';
import { Card, CardContent } from '../components/card';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router';

export function Contact() {
  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white">
      <Navbar />

      <section className="relative pt-40 pb-32 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-1/4 left-0 w-96 h-96 bg-primary opacity-5 blur-[100px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-image-purple opacity-10 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-24">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-block px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-primary text-xs font-black uppercase tracking-[0.2em] mb-8"
            >
              📞 {'Get in touch'}
            </motion.div>
            <h1 className="text-6xl md:text-8xl font-black mb-10 tracking-tighter leading-none">
              LET'S <br />
              <span className="bg-image-purple bg-clip-text text-transparent italic">CONNECT</span>
            </h1>
            <p className="text-xl md:text-2xl text-neutral-400 font-medium">
              Have questions? We're here to help you scale your business.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
            <motion.div
              className="lg:col-span-3"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <Card variant="glass" className="p-8 md:p-12 overflow-visible">
                <CardContent className="p-0">
                  <form className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <Input label="Name" placeholder="John Doe" />
                    <Input label="Email" type="email" placeholder="john@resystem.io" />
                    <div className="md:col-span-2">
                      <Input label="Subject" placeholder="How can we help?" />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="block text-xs font-black uppercase tracking-widest text-neutral-400 ml-1">Message</label>
                      <textarea
                        className="w-full px-5 py-4 bg-neutral-900 border-2 border-transparent rounded-[1.25rem] text-white font-bold text-lg transition-all placeholder:text-neutral-600 focus:outline-none focus:border-primary/50 focus:bg-neutral-800 min-h-[200px]"
                        placeholder="Detail your request..."
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Button variant="primary" size="lg" className="w-full h-18 text-lg font-black uppercase tracking-widest gap-3 shadow-xl shadow-primary/20">
                        Send Message
                        <Send className="w-5 h-5" />
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              className="lg:col-span-2 space-y-6"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              {[
                { icon: Mail, label: 'Email Us', val: 'hello@resystem.io', color: 'from-blue-500 to-indigo-600' },
                { icon: Phone, label: 'Call Us', val: '+971 4 123 4567', color: 'from-emerald-500 to-teal-600' },
                { icon: MapPin, label: 'Visit Us', val: 'Dubai Design District, UAE', color: 'from-orange-500 to-red-600' },
              ].map((item, i) => (
                <Card key={i} variant="glass" className="group">
                  <CardContent className="p-8 flex items-center gap-6">
                    <div className={`w-16 h-16 bg-gradient-to-br ${item.color} rounded-2xl flex items-center justify-center flex-shrink-0 shadow-2xl transition-transform group-hover:scale-110`}>
                      <item.icon className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xs font-black uppercase tracking-widest text-neutral-500 mb-1">{item.label}</h3>
                      <p className="text-xl font-black text-white">{item.val}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}

              <div className="p-10 bg-image-purple rounded-[2.5rem] mt-12 relative overflow-hidden group">
                <div className="relative z-10 text-center">
                  <h4 className="text-2xl font-black mb-4">WANT A DEMO?</h4>
                  <p className="text-white/70 font-bold mb-8">See the power of ReSystem in action with a guided tour.</p>
                  <Link to="/demo">
                    <Button variant="ghost" className="bg-white text-purple-700 font-black uppercase tracking-widest h-14 px-8 hover:bg-white/90">Book Now</Button>
                  </Link>
                </div>
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-3xl rounded-full" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
