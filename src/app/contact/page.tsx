// app/contact/page.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, Mail, Phone, MapPin, CheckCircle2, AtSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const eventTypes = [
  { value: "wedding", label: "Wedding" },
  { value: "portrait", label: "Portrait Session" },
  { value: "brand", label: "Brand / Commercial" },
  { value: "documentary", label: "Documentary" },
  { value: "other", label: "Something Else" },
];

export default function ContactPage() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "", eventType: "wedding", eventDate: "" });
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
        setForm({ name: "", email: "", phone: "", message: "", eventType: "wedding", eventDate: "" });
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
    <div className="min-h-screen pt-28">
      <section className="section px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-16 items-start">
          {/* Left */}
          <div>
            <p className="eyebrow mb-4">Book Your Session</p>
            <h1 className="font-cinematic text-5xl sm:text-6xl lg:text-7xl text-foreground mb-8">
              Let&apos;s create
              <br />
              <span className="text-gradient">something amazing</span>
              <br />
              together
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed mb-14 max-w-sm">
              Tell me about your event and I&apos;ll get back to you within 24 hours
              with availability and pricing.
            </p>

            <div className="space-y-6">
              {contactInfo.map(({ icon: Icon, label, value, href }) => (
                <div key={label} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-brand-soft border border-border flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
                    {href ? (
                      <a href={href} className="text-sm font-medium text-foreground hover:text-primary transition-colors">
                        {value}
                      </a>
                    ) : (
                      <p className="text-sm font-medium text-foreground">{value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: form + image */}
          <div className="space-y-8">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl card-elevated">
              <Image src="/about1.jpeg" alt="Aravindh" fill className="object-cover object-top" />
            </div>

            {sent ? (
              <div className="flex flex-col items-center justify-center py-14 text-center rounded-3xl bg-gradient-brand-soft border border-border">
                <CheckCircle2 className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-lg font-semibold mb-2">Message Sent!</h3>
                <p className="text-muted-foreground text-sm">We&apos;ll get back to you soon.</p>
                <Button onClick={() => setSent(false)} variant="link" className="text-primary mt-4 text-sm">
                  Send another
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-7 rounded-3xl card-elevated">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="eventType" className="text-xs text-muted-foreground">Event Type</Label>
                    <Select
                      value={form.eventType}
                      onValueChange={(v) => setForm({ ...form, eventType: v })}
                    >
                      <SelectTrigger id="eventType" className="bg-muted border-border rounded-xl">
                        <SelectValue placeholder="Select event type" />
                      </SelectTrigger>
                      <SelectContent>
                        {eventTypes.map((t) => (
                          <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="eventDate" className="text-xs text-muted-foreground">Preferred Date</Label>
                    <Input
                      id="eventDate"
                      type="date"
                      value={form.eventDate}
                      onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                      className="bg-muted border-border rounded-xl"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-xs text-muted-foreground">Your Name</Label>
                  <Input
                    id="name"
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    className="bg-muted border-border rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-xs text-muted-foreground">E-Mail</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                    className="bg-muted border-border rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="text-xs text-muted-foreground">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    required
                    className="bg-muted border-border rounded-xl"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="message" className="text-xs text-muted-foreground">Tell me about your event</Label>
                  <Textarea
                    id="message"
                    placeholder="Venue, guest count, vibe you're going for..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    required
                    rows={4}
                    className="bg-muted border-border rounded-xl resize-none"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-gradient border-0 text-sm font-semibold h-12 rounded-xl group"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Sending...
                    </span>
                  ) : (
                    <>Send Message <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" /></>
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
          <h2 className="font-cinematic text-3xl sm:text-4xl text-white">Let&apos;s tell your story</h2>
        </div>
      </section>
    </div>
  );
}