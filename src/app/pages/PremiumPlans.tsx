import { useState } from "react";
import { motion } from "motion/react";
import {
  Check,
  Star,
  Zap,
  Crown,
  Shield,
  Sparkles,
  ArrowRight,
  Infinity,
  Users,
  BookOpen,
  Code,
  Brain,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/ui/accordion";
import { toast } from "sonner";
import { useSessionTracker } from "../hooks/useSessionTracker";

const plans = [
  {
    id: "free",
    name: "Free",
    icon: Shield,
    monthlyPrice: 0,
    annualPrice: 0,
    description: "Perfect for getting started with your learning journey",
    color: "from-slate-500 to-gray-500",
    features: [
      "5 Courses Access",
      "Basic AI Tutor Chat",
      "Community Forum Access",
      "Weekly Progress Reports",
      "1 Skill Roadmap",
      "Basic Quiz Dashboard",
      "Email Support",
    ],
    highlightedFeatures: [
      { icon: BookOpen, label: "5 Courses" },
      { icon: Brain, label: "Basic AI Chat" },
      { icon: Users, label: "Community" },
    ],
  },
  {
    id: "pro",
    name: "Pro",
    icon: Crown,
    monthlyPrice: 9.99,
    annualPrice: 7.99,
    description: "Unlock the full potential of your learning experience",
    color: "from-primary via-accent to-secondary",
    popular: true,
    features: [
      "Unlimited Courses Access",
      "Advanced AI Tutor & Debugging",
      "Priority Community Support",
      "Daily Progress Analytics",
      "All Skill Roadmaps",
      "Smart Quiz & Mock Interviews",
      "Voice Assistant Access",
      "AI Resume Builder",
      "Premium Certificates",
    ],
    highlightedFeatures: [
      { icon: Infinity, label: "Unlimited Courses" },
      { icon: Brain, label: "Advanced AI" },
      { icon: Code, label: "AI Debugging" },
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    icon: Sparkles,
    monthlyPrice: 29.99,
    annualPrice: 24.99,
    description: "Team and organization-level features for maximum productivity",
    color: "from-amber-500 via-yellow-500 to-orange-500",
    features: [
      "Everything in Pro",
      "Team Management Dashboard",
      "Custom Learning Paths",
      "API Access & Integrations",
      "Dedicated Account Manager",
      "Custom Certificates & Branding",
      "Advanced Analytics & Reports",
      "Priority 24/7 Support",
      "Early Access to New Features",
      "White-label Options",
    ],
    highlightedFeatures: [
      { icon: Users, label: "Team Mgmt" },
      { icon: Zap, label: "API Access" },
      { icon: Sparkles, label: "White-label" },
    ],
  },
];

const testimonials = [
  {
    name: "Priya Sharma",
    role: "CS Student, IIT Delhi",
    avatar: "PS",
    rating: 5,
    text: "The Pro plan completely transformed my coding journey. The AI debugging assistant saved me hours every week. Best investment in my education!",
    plan: "Pro",
  },
  {
    name: "Rahul Verma",
    role: "Full-Stack Developer",
    avatar: "RV",
    rating: 5,
    text: "Enterprise plan is incredible for our team. The custom learning paths helped onboard 3 new developers in record time. Absolutely worth it.",
    plan: "Enterprise",
  },
  {
    name: "Ananya Patel",
    role: "Data Science Enthusiast",
    avatar: "AP",
    rating: 5,
    text: "Started with Free, upgraded to Pro within a week. The mock interviews and AI resume builder gave me a real edge in my job search.",
    plan: "Pro",
  },
  {
    name: "Karthik Nair",
    role: "ML Engineer, Startup Founder",
    avatar: "KN",
    rating: 5,
    text: "The advanced analytics and mentoring features on Enterprise plan are game-changing for upskilling my entire engineering team.",
    plan: "Enterprise",
  },
];

const featureComparison = [
  { feature: "Course Access", free: "5 Courses", pro: "Unlimited", enterprise: "Unlimited" },
  { feature: "AI Tutor", free: "Basic", pro: "Advanced", enterprise: "Advanced + Custom" },
  { feature: "Skill Roadmaps", free: "1", pro: "Unlimited", enterprise: "Unlimited + Custom" },
  { feature: "Mock Interviews", free: "—", pro: "Unlimited", enterprise: "Unlimited + Custom" },
  { feature: "Voice Assistant", free: "—", pro: "✓", enterprise: "✓" },
  { feature: "AI Resume Builder", free: "—", pro: "✓", enterprise: "✓ + Branding" },
  { feature: "Progress Analytics", free: "Weekly", pro: "Daily", enterprise: "Real-time + Export" },
  { feature: "Certificates", free: "Basic", pro: "Premium", enterprise: "Custom + White-label" },
  { feature: "Team Features", free: "—", pro: "—", enterprise: "✓" },
  { feature: "API Access", free: "—", pro: "—", enterprise: "✓" },
  { feature: "Priority Support", free: "Email", pro: "Priority", enterprise: "24/7 Dedicated" },
  { feature: "Beta Features", free: "—", pro: "—", enterprise: "Early Access" },
];

const faqs = [
  {
    question: "Can I switch plans at any time?",
    answer: "Yes! You can upgrade or downgrade your plan at any time. When upgrading, you'll be charged the prorated difference. When downgrading, the change takes effect at the end of your current billing cycle.",
  },
  {
    question: "Is there a free trial for Pro or Enterprise?",
    answer: "Yes, we offer a 14-day free trial for both Pro and Enterprise plans. No credit card required to start. You can explore all features and decide if it's the right fit before committing.",
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept all major credit cards (Visa, MasterCard, American Express), UPI payments, net banking, and popular wallets. Enterprise plans also support bank transfers and invoice-based billing.",
  },
  {
    question: "What happens to my data if I downgrade?",
    answer: "Your data is always safe. If you downgrade, you'll retain access to your progress, completed courses, and certificates. Some premium features like detailed analytics history will be limited but never deleted.",
  },
  {
    question: "Do you offer student discounts?",
    answer: "Absolutely! Verified students get 50% off Pro plan and 40% off Enterprise plan. Simply verify your student email address during signup or in your account settings.",
  },
  {
    question: "What is the money-back guarantee?",
    answer: "We offer a 30-day money-back guarantee on all paid plans. If you're not satisfied with the experience, contact our support team within 30 days of purchase for a full refund, no questions asked.",
  },
];

const stats = [
  { label: "Active Learners", value: "50K+" },
  { label: "Courses Completed", value: "1.2M+" },
  { label: "Success Rate", value: "94%" },
  { label: "Satisfaction", value: "4.9/5" },
];

export function PremiumPlans() {
  useSessionTracker("premium-plans");
  const [isAnnual, setIsAnnual] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const handleSelectPlan = (planId: string, planName: string) => {
    setSelectedPlan(planId);
    if (planId === "free") {
      toast.info("You're already on the Free plan!");
    } else {
      toast.success(`Great choice! Upgrading to ${planName}... 🎉`);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-12 min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-12"
      >
        <div className="text-center space-y-4 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-gradient-to-br from-primary/10 via-accent/5 to-transparent rounded-full blur-3xl pointer-events-none" />
          <Badge className="bg-gradient-to-r from-primary to-accent border-0 text-xs font-bold px-4 py-1.5">
            <Sparkles className="h-3 w-3 mr-1" />
            PREMIUM PLANS
          </Badge>
          <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-foreground via-foreground to-muted-foreground bg-clip-text text-transparent relative z-10">
            Invest in Your Future
          </h1>
          <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto leading-relaxed relative z-10">
            Choose the perfect plan to accelerate your learning. Join thousands of learners who transformed their careers.
          </p>
          <div className="flex items-center justify-center gap-6 pt-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-lg md:text-xl font-black text-primary">{stat.value}</p>
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <span className={`text-sm font-bold transition-colors ${!isAnnual ? "text-foreground" : "text-muted-foreground"}`}>
            Monthly
          </span>
          <button
            onClick={() => setIsAnnual(!isAnnual)}
            className={`relative w-14 h-7 rounded-full transition-all duration-300 cursor-pointer ${
              isAnnual
                ? "bg-gradient-to-r from-primary to-accent shadow-lg shadow-primary/25"
                : "bg-muted border border-border"
            }`}
          >
            <div
              className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-md transition-transform duration-300 ${
                isAnnual ? "translate-x-7.5" : "translate-x-0.5"
              }`}
            />
          </button>
          <span className={`text-sm font-bold transition-colors ${isAnnual ? "text-foreground" : "text-muted-foreground"}`}>
            Annual
          </span>
          {isAnnual && (
            <Badge className="bg-green-500/15 text-green-500 border-green-500/20 text-[10px] font-bold">
              Save up to 20%
            </Badge>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {plans.map((plan, idx) => {
            const Icon = plan.icon;
            const price = isAnnual ? plan.annualPrice : plan.monthlyPrice;
            const isCurrentPlan = plan.id === "free";
            const isPopular = plan.popular;

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.15, duration: 0.5 }}
                className="relative"
              >
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                    <Badge className="bg-gradient-to-r from-primary to-accent border-0 text-[10px] font-bold px-4 py-1 shadow-lg shadow-primary/25">
                      <Star className="h-3 w-3 mr-1 fill-current" />
                      MOST POPULAR
                    </Badge>
                  </div>
                )}
                <Card
                  className={`h-full border-border/50 bg-card/65 backdrop-blur-md rounded-3xl transition-all duration-300 hover:shadow-xl ${
                    isPopular
                      ? "border-primary/40 shadow-lg shadow-primary/10 scale-[1.02] relative overflow-visible"
                      : "hover:border-primary/20"
                  } ${selectedPlan === plan.id ? "ring-2 ring-primary/50" : ""}`}
                >
                  <CardHeader className="p-6 pb-0">
                    <div className="flex items-center justify-between">
                      <div className={`p-2.5 rounded-2xl bg-gradient-to-br ${plan.color} text-white shadow-lg`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      {isCurrentPlan && (
                        <Badge variant="outline" className="border-green-500/20 text-green-500 bg-green-500/5 text-[10px] font-bold">
                          Current Plan
                        </Badge>
                      )}
                    </div>
                    <div className="mt-4 space-y-1">
                      <CardTitle className="text-xl font-black">{plan.name}</CardTitle>
                      <p className="text-muted-foreground text-xs leading-relaxed">{plan.description}</p>
                    </div>
                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="text-4xl font-black">${price}</span>
                      <span className="text-muted-foreground text-sm font-medium">
                        /mo{isAnnual && price > 0 ? ", billed annually" : ""}
                      </span>
                    </div>
                    {isAnnual && plan.monthlyPrice > 0 && (
                      <p className="text-[11px] text-muted-foreground">
                        <span className="line-through">${plan.monthlyPrice}/mo</span>
                        <span className="text-green-500 font-bold ml-1">
                          Save ${(plan.monthlyPrice - plan.annualPrice).toFixed(2)}/mo
                        </span>
                      </p>
                    )}
                  </CardHeader>
                  <CardContent className="p-6 space-y-6">
                    <div className="flex gap-2 flex-wrap">
                      {plan.highlightedFeatures.map((hf) => {
                        const HfIcon = hf.icon;
                        return (
                          <div
                            key={hf.label}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted/40 border border-border/40 text-[10px] font-semibold text-muted-foreground"
                          >
                            <HfIcon className="h-3 w-3 text-primary" />
                            {hf.label}
                          </div>
                        );
                      })}
                    </div>
                    <Button
                      onClick={() => handleSelectPlan(plan.id, plan.name)}
                      className={`w-full rounded-2xl font-bold text-sm h-11 cursor-pointer ${
                        isPopular
                          ? "bg-gradient-to-r from-primary to-accent hover:opacity-90 text-white shadow-lg shadow-primary/25"
                          : isCurrentPlan
                            ? "bg-green-500/10 text-green-500 hover:bg-green-500/15 border border-green-500/20"
                            : ""
                      }`}
                      variant={isPopular ? "default" : isCurrentPlan ? "outline" : "outline"}
                    >
                      {isCurrentPlan ? "Current Plan" : isPopular ? "Upgrade Now" : "Get Started"}
                      {!isCurrentPlan && <ArrowRight className="h-4 w-4" />}
                    </Button>
                    <div className="space-y-2.5">
                      {plan.features.map((feature) => (
                        <div key={feature} className="flex items-start gap-2.5 text-xs">
                          <Check className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                          <span className="text-foreground/80">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          <div className="flex items-center justify-center gap-3 mb-6">
            <Shield className="h-5 w-5 text-green-500" />
            <Badge className="bg-green-500/10 text-green-500 border-green-500/20 text-xs font-bold">
              30-Day Money-Back Guarantee
            </Badge>
          </div>
          <Card className="border-border/50 bg-card/65 backdrop-blur-md rounded-3xl overflow-hidden">
            <CardHeader className="p-6">
              <CardTitle className="text-xl font-black flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                Feature Comparison
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-border/50">
                      <th className="px-6 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wider">Feature</th>
                      <th className="px-6 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wider text-center">Free</th>
                      <th className="px-6 py-3 text-xs font-bold text-primary uppercase tracking-wider text-center bg-primary/5">Pro</th>
                      <th className="px-6 py-3 text-xs font-bold text-muted-foreground uppercase tracking-wider text-center">Enterprise</th>
                    </tr>
                  </thead>
                  <tbody>
                    {featureComparison.map((row, idx) => (
                      <tr
                        key={row.feature}
                        className={`border-b border-border/30 last:border-0 ${idx % 2 === 0 ? "bg-muted/20" : ""}`}
                      >
                        <td className="px-6 py-3 text-xs font-semibold text-foreground">{row.feature}</td>
                        <td className="px-6 py-3 text-xs text-center text-muted-foreground">{row.free}</td>
                        <td className="px-6 py-3 text-xs text-center font-semibold text-primary bg-primary/[0.02]">{row.pro}</td>
                        <td className="px-6 py-3 text-xs text-center text-muted-foreground">{row.enterprise}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="space-y-6"
        >
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-black">
              <Sparkles className="h-6 w-6 text-primary inline mr-2" />
              Why Go Premium?
            </h2>
            <p className="text-muted-foreground text-sm max-w-lg mx-auto">
              Unlock features designed to supercharge your learning and career growth.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Brain, title: "AI-Powered Learning", desc: "Get personalized study plans and instant doubt resolution with our advanced AI tutor.", color: "from-purple-500 to-pink-500" },
              { icon: Code, title: "Code Playground", desc: "Practice coding in-browser with real-time execution, debugging, and AI suggestions.", color: "from-blue-500 to-cyan-500" },
              { icon: BookOpen, title: "Unlimited Courses", desc: "Access our entire library of courses across programming, AI, design, and more.", color: "from-emerald-500 to-teal-500" },
              { icon: Users, title: "Expert Mentoring", desc: "Connect 1-on-1 with industry professionals for personalized career guidance.", color: "from-orange-500 to-amber-500" },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + idx * 0.1, duration: 0.4 }}
                >
                  <Card className="h-full border-border/50 bg-card/65 backdrop-blur-md rounded-2xl p-5 hover:border-primary/20 transition-all duration-300 hover:shadow-lg group">
                    <div className={`p-3 rounded-2xl bg-gradient-to-br ${item.color} text-white shadow-lg w-fit mb-4 group-hover:scale-110 transition-transform`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-sm font-black mb-2">{item.title}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="space-y-6"
        >
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-black">Loved by Learners</h2>
            <p className="text-muted-foreground text-sm">See what our community has to say about their experience.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {testimonials.map((t, idx) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + idx * 0.1, duration: 0.4 }}
              >
                <Card className="h-full border-border/50 bg-card/65 backdrop-blur-md rounded-2xl p-5 hover:border-primary/20 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-black shrink-0">
                      {t.avatar}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold">{t.name}</p>
                      <p className="text-[10px] text-muted-foreground">{t.role}</p>
                    </div>
                    <Badge variant="outline" className="ml-auto border-border/50 text-[9px] font-bold shrink-0">
                      {t.plan}
                    </Badge>
                  </div>
                  <div className="flex gap-0.5 mb-2">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{t.text}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.5 }}
          className="max-w-3xl mx-auto space-y-4"
        >
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-black">Frequently Asked Questions</h2>
            <p className="text-muted-foreground text-sm">Everything you need to know about our plans.</p>
          </div>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, idx) => (
              <AccordionItem key={idx} value={`faq-${idx}`} className="border-border/40">
                <AccordionTrigger className="text-sm font-bold text-left hover:text-primary hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-xs text-muted-foreground leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0, duration: 0.5 }}
        >
          <Card className="relative overflow-hidden border-border/50 bg-gradient-to-r from-primary/10 via-accent/5 to-secondary/10 rounded-3xl p-8 md:p-12 text-center">
            <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-primary/15 to-transparent rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-60 h-60 bg-gradient-to-tr from-accent/10 to-transparent rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 space-y-4">
              <Shield className="h-10 w-10 text-green-500 mx-auto" />
              <h2 className="text-2xl md:text-3xl font-black">
                30-Day Money-Back Guarantee
              </h2>
              <p className="text-muted-foreground text-sm max-w-lg mx-auto leading-relaxed">
                Try any paid plan risk-free. If you're not completely satisfied within the first 30 days, we'll give you a full refund. No questions asked.
              </p>
              <div className="flex items-center justify-center gap-4 pt-2">
                <Button
                  onClick={() => {
                    setSelectedPlan("pro");
                    toast.success("Redirecting to Pro plan checkout... 🎉");
                  }}
                  className="bg-gradient-to-r from-primary to-accent hover:opacity-90 text-white rounded-2xl font-bold px-8 cursor-pointer shadow-lg shadow-primary/25"
                >
                  Start Free Trial
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => toast.info("Contact us at support@academy.com")}
                  className="rounded-2xl font-bold px-6 cursor-pointer"
                >
                  Talk to Sales
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}
