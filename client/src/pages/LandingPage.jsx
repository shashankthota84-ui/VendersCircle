// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Award, CheckCircle2, Gavel, Leaf, MapPin, PackageCheck,
  ShieldCheck, Sprout, Store, TrendingDown, Truck, Users, Zap,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import Card from '../components/Card';
import Badge from '../components/Badge';
import ProgressBar from '../components/ProgressBar';
import api from '../services/api';
import { formatINR } from '../utils/formatters';

const DEMO_PREVIEW_GROUPS = [
  { _id: 'demo-rice', product: 'Aged Sona Masoori Rice (Grade A)', category: 'Grains & Pulses', currentQuantity: 450, targetQuantity: 600, unit: 'kg', targetPrice: 46, deliveryLocation: 'Indiranagar Hub, Bengaluru', participantsCount: 3, isSample: true },
  { _id: 'demo-oil', product: 'Cold-Pressed Groundnut Cooking Oil', category: 'Cooking Oils', currentQuantity: 310, targetQuantity: 400, unit: 'L', targetPrice: 165, deliveryLocation: 'Jayanagar Cluster, Bengaluru', participantsCount: 3, isSample: true },
  { _id: 'demo-coffee', product: 'Chikmagalur Arabica Coffee Beans', category: 'Coffee & Beverages', currentQuantity: 95, targetQuantity: 150, unit: 'kg', targetPrice: 495, deliveryLocation: 'Koramangala 4th Block', participantsCount: 2, isSample: true },
];

const STEPS = [
  { step: 'Step 1', title: 'Create a group purchase', desc: 'Post what your business needs with target quantity and price.', icon: Sprout },
  { step: 'Step 2', title: 'Businesses join', desc: 'Nearby shops add their quantities to build bulk bargaining power.', icon: Users },
  { step: 'Step 3', title: 'Suppliers compete', desc: 'Verified suppliers submit competitive bids with delivery timelines.', icon: Gavel },
  { step: 'Step 4', title: 'Choose the best deal', desc: 'Compare price, delivery, rating, reliability, and score to pick the winner.', icon: Award },
  { step: 'Step 5', title: 'Track delivery', desc: 'Follow order milestones from confirmation straight to your doorstep.', icon: Truck },
];

const BENEFITS = [
  { title: 'Better Prices', desc: 'Unlock wholesale tiers by pooling orders with peer businesses.', icon: TrendingDown },
  { title: 'Trusted Suppliers', desc: 'Admin-verified agricultural and wholesale partners with real ratings.', icon: ShieldCheck },
  { title: 'Group Purchasing', desc: 'Turn small individual needs into collective bulk orders effortlessly.', icon: Users },
  { title: 'Transparent Bidding', desc: 'Weighted scoring balances price, delivery speed, reliability, and distance.', icon: Gavel },
  { title: 'Faster Procurement', desc: 'Direct buyer-supplier chat and notifications eliminate phone tag.', icon: Zap },
  { title: 'Business Community', desc: 'Built for independent restaurants, grocers, cafes, bakeries, and farms.', icon: Store },
];

export default function LandingPage() {
  const [liveGroups, setLiveGroups] = useState([]);
  const [isLiveDb, setIsLiveDb] = useState(false);

  useEffect(() => {
    api.get('/public/showcase')
      .then(({ data }) => {
        if (data.isLiveDb && data.groupOrders?.length) {
          setLiveGroups(data.groupOrders);
          setIsLiveDb(true);
        }
      })
      .catch(() => {});
  }, []);

  const previewItems = liveGroups.length > 0 ? liveGroups : DEMO_PREVIEW_GROUPS;

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-forest/10 bg-gradient-to-b from-mint/45 via-cream to-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <Badge tone="green" icon={Leaf}>Agricultural &amp; Wholesale Group Purchasing Ecosystem</Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-extrabold text-forest-dark leading-[1.12] tracking-tight">
              Buy Together. Save More. <span className="text-forest">Grow Together.</span>
            </h1>
            <p className="text-base sm:text-lg text-ink-muted leading-relaxed max-w-xl">
              VendorCircle helps small businesses combine their purchasing power, discover trusted suppliers and secure better deals.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link to="/register"><Button size="lg">Start a Group Buy <ArrowRight className="w-4 h-4" /></Button></Link>
              <Link to="/suppliers"><Button size="lg" variant="outline">Explore Suppliers</Button></Link>
            </div>
            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-semibold text-forest-dark">
              {['Transparent Bid Scoring', 'Verified Local Suppliers', 'Order Milestone Tracking'].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-leaf" /> {t}
                </span>
              ))}
            </div>
          </div>

          {/* Hero Flow Card */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-3xl border border-forest/15 shadow-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-leaf">Group Procurement Flow</span>
                  <h3 className="text-base font-extrabold text-forest-dark">From 3 Small Kitchens to 1 Wholesale Deal</h3>
                </div>
                <span className="w-10 h-10 rounded-2xl bg-mint text-forest flex items-center justify-center"><Sprout className="w-5 h-5" /></span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {[['SpiceRoute Bistro', '100 kg'], ['Annapurna Mart', '150 kg'], ['GreenBite Hotel', '200 kg']].map(([name, qty]) => (
                  <div key={name} className="rounded-2xl bg-cream border border-forest/10 p-3 text-center">
                    <Store className="w-4 h-4 text-forest mx-auto mb-1" />
                    <p className="text-[11px] font-bold text-forest-dark truncate">{name}</p>
                    <p className="text-xs font-extrabold text-leaf mt-0.5">{qty}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-center gap-2 text-xs font-bold text-forest">
                <div className="h-px flex-1 bg-mint" />
                <span className="px-3 py-1 rounded-full bg-mint text-forest-dark">Combined Group Order → 450 kg Rice</span>
                <div className="h-px flex-1 bg-mint" />
              </div>

              <div className="rounded-2xl bg-mint/40 border border-leaf/20 p-4 space-y-2">
                <div className="flex justify-between text-xs font-bold text-forest-dark">
                  <span>Competing Supplier Bids</span>
                  <Badge tone="forest">Score Ranked</Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    ['GreenLeaf Agro', '₹44/kg', '2 days • Score 94/100', true],
                    ['Deccan Harvest', '₹42/kg', '4 days • Score 88/100', false],
                    ['KisanFresh', '₹46/kg', '1 day • Score 85/100', false],
                  ].map(([sup, price, meta, best]) => (
                    <div key={sup} className={`bg-white rounded-xl p-2.5 ${best ? 'border-2 border-forest shadow-xs' : 'border border-forest/10'}`}>
                      <p className="text-[11px] font-bold text-forest-dark">{sup}</p>
                      <p className={`text-sm font-extrabold ${best ? 'text-forest' : 'text-ink'}`}>{price}</p>
                      <p className="text-[10px] text-ink-muted">{meta}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-forest-dark text-white px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center"><Truck className="w-5 h-5 text-leaf-fresh" /></div>
                  <div>
                    <p className="text-xs font-bold">Best Supplier Selected &amp; Dispatched</p>
                    <p className="text-[11px] text-mint/80">18% bulk savings • Live status tracking</p>
                  </div>
                </div>
                <PackageCheck className="w-5 h-5 text-leaf-fresh shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How VendorCircle Works */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <Badge tone="soil">Simple 5-Step Workflow</Badge>
          <h2 className="text-3xl font-extrabold text-forest-dark mt-3">How VendorCircle Works</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {STEPS.map(({ step, title, desc, icon: Icon }) => (
            <Card key={step} hover>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-soil">{step}</span>
                <div className="w-10 h-10 rounded-xl bg-mint text-forest flex items-center justify-center"><Icon className="w-5 h-5" /></div>
              </div>
              <h3 className="font-bold text-base text-forest-dark">{title}</h3>
              <p className="text-xs text-ink-muted mt-1.5 leading-relaxed">{desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Why VendorCircle */}
      <section id="why-vendorcircle" className="bg-white border-y border-forest/10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <Badge tone="green">Built for Sustainable Commerce</Badge>
            <h2 className="text-3xl font-extrabold text-forest-dark mt-3">Why VendorCircle?</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {BENEFITS.map(({ title, desc, icon: Icon }) => (
              <Card key={title} hover className="bg-cream/50">
                <div className="w-11 h-11 rounded-2xl bg-mint text-forest flex items-center justify-center mb-4"><Icon className="w-5 h-5" /></div>
                <h3 className="font-bold text-lg text-forest-dark">{title}</h3>
                <p className="text-sm text-ink-muted mt-1.5 leading-relaxed">{desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Marketplace Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <Badge tone={isLiveDb ? 'forest' : 'soil'}>{isLiveDb ? 'Live Database Records' : 'Sample Marketplace Preview'}</Badge>
            <h2 className="text-3xl font-extrabold text-forest-dark mt-2">Active Group Purchasing Circles</h2>
          </div>
          <Link to="/marketplace"><Button variant="secondary">Browse Full Marketplace <ArrowRight className="w-4 h-4" /></Button></Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {previewItems.slice(0, 3).map((item) => (
            <Card key={item._id} hover className="flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="green">{item.category}</Badge>
                  <span className="text-xs font-bold text-forest">Target {formatINR(item.targetPrice)}/{item.unit}</span>
                </div>
                <h3 className="font-bold text-lg text-forest-dark line-clamp-1">{item.product}</h3>
                <p className="text-xs text-ink-muted flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-soil" /> {item.deliveryLocation}</p>
                <ProgressBar value={item.currentQuantity} max={item.targetQuantity} showLabel />
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-forest/10 text-xs">
                <span className="text-ink-muted inline-flex items-center gap-1"><Users className="w-3.5 h-3.5 text-leaf" /> {item.participants?.length || item.participantsCount || 2} businesses</span>
                <Link to={item.isSample ? '/register' : `/group-orders/${item._id}`}>
                  <Button size="sm" variant="outline">{item.isSample ? 'Join Circle' : 'View Group'}</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Demo Benchmarks */}
      <section className="bg-forest-dark text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs uppercase tracking-widest text-leaf-fresh font-bold mb-8">Sample Ecosystem Impact Benchmarks (Demo Preview)</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            {[['2,450+', 'Small Businesses (Demo Goal)'], ['680+', 'Agricultural Suppliers (Demo Goal)'], ['₹1.8Cr+', 'Group Purchases (Sample Volume)'], ['4.8 / 5', 'Avg Supplier Rating (Sample)']].map(([val, lbl]) => (
              <div key={lbl} className="rounded-2xl bg-white/5 border border-white/10 p-6">
                <p className="text-3xl sm:text-4xl font-extrabold text-leaf-fresh">{val}</p>
                <p className="text-xs sm:text-sm text-mint/85 mt-1.5">{lbl}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="rounded-3xl bg-gradient-to-r from-forest-dark via-forest to-leaf p-8 sm:p-12 text-white text-center shadow-card">
          <Sprout className="w-10 h-10 text-mint mx-auto mb-3" />
          <h2 className="text-3xl font-extrabold">Ready to grow your business together?</h2>
          <p className="text-sm sm:text-base text-mint/90 max-w-xl mx-auto mt-2 mb-6">
            Start a purchasing circle in 60 seconds or connect your farm/wholesale catalog to local buyers.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/register"><Button size="lg" className="bg-white text-forest-dark hover:bg-mint">Join VendorCircle <ArrowRight className="w-4 h-4" /></Button></Link>
            <Link to="/login"><Button size="lg" variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10">Try Demo Accounts</Button></Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
