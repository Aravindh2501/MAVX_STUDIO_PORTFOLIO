"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, Mail, Phone, MapPin, CheckCircle2, AtSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function ContactPage() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSent(true);
        setForm({ name: "", email: "", message: "" });
        toast({ title: "Message sent!", description: "We'll be in touch soon.", variant: "success" });
      } else {
        toast({ title: "Error", description: "Failed to send message.", variant: "destructive" });
      }
    } finally {
      setLoading(false);
    }
  };

 const contactInfo = [
  {
    icon: Mail,
    label: "Email",
    value: "madvows.photography@gmail.com",
    href: "mailto:madvows.photography@gmail.com",
  },
  {
    icon: Phone,
    label: "Phone",
    value: "+91 73058 62640",
    href: "tel:+917305862640",
  },
  {
    icon: AtSign,
    label: "Instagram",
    value: "@mad.shot.dairy",
    href: "https://www.instagram.com/mad.shot.dairy/",
  },
  {
    icon: MapPin,
    label: "Location",
    value: "Chennai, Tamil Nadu, India",
    href: null,
  },
];

  return (
    <div className="min-h-screen pt-16">
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-16 items-start">
          {/* Left */}
          <div>
            <h1 className="font-cinematic text-4xl sm:text-5xl lg:text-6xl text-foreground mb-4 leading-tight">
              LET&apos;S CREATE<br />SOMETHING AMAZING<br />TOGETHER
            </h1>
            <p className="text-muted-foreground text-sm mb-10">
              Have a project in mind?<br />Let&apos;s bring your story to life.
            </p>

            <div className="space-y-6">
              {contactInfo.map(({ icon: Icon, label, value, href }) => (
                <div key={label} className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-3.5 h-3.5 text-[#BA7517]" />
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground tracking-wider uppercase mb-0.5">{label}</p>
                    {href ? (
                      <a href={href} className="text-sm text-foreground hover:text-[#BA7517] transition-colors">
                        {value}
                      </a>
                    ) : (
                      <p className="text-sm text-foreground">{value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: form + image */}
          <div className="space-y-8">
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
              <Image
                src="/about1.jpeg"
                alt="Aravindh"
                fill
                className="object-cover object-top"
              />
            </div>

            {sent ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <CheckCircle2 className="w-12 h-12 text-[#BA7517] mb-4" />
                <h3 className="text-lg font-semibold mb-2">Message Sent!</h3>
                <p className="text-muted-foreground text-sm">We&apos;ll get back to you soon.</p>
                <Button onClick={() => setSent(false)} variant="link" className="text-[#BA7517] mt-4 text-xs uppercase tracking-wider">
                  Send another
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-xs uppercase tracking-wider text-muted-foreground">Your Name</Label>
                  <Input
                    id="name"
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    className="bg-muted border-border"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-xs uppercase tracking-wider text-muted-foreground">E-Mail</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                    className="bg-muted border-border"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="message" className="text-xs uppercase tracking-wider text-muted-foreground">Message</Label>
                  <Textarea
                    id="message"
                    placeholder="Tell me about your project"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    required
                    rows={4}
                    className="bg-muted border-border resize-none"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#BA7517] hover:bg-[#D99030] text-white text-xs tracking-[0.15em] uppercase font-semibold h-11 group"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Sending...
                    </span>
                  ) : (
                    <>Send Message <ArrowRight className="w-3.5 h-3.5 ml-2 group-hover:translate-x-1 transition-transform" /></>
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="relative py-32">
        <Image
          src="https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1600&q=80"
          alt="Let's tell your story"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative z-10 text-center px-4">
          <h2 className="font-cinematic text-3xl sm:text-4xl text-white">LET&apos;S TELL YOUR STORY</h2>
        </div>
      </section>
    </div>
  );
}
