"use client";

import { useState } from "react";
import { Lock, Eye, EyeOff, ShieldAlert, CheckCircle2 } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { setSessionPassword } from "@/lib/session";
import { cn } from "@/lib/utils";

interface PasswordModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  title?: string;
  description?: string;
  confirmLabel?: string;
  variant?: "default" | "destructive";
}

export function PasswordModal({
  open, onClose, onSuccess,
  title = "Enter Password",
  description = "This action is protected. Please enter your password.",
  confirmLabel = "Confirm",
  variant = "default",
}: PasswordModalProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleConfirm = async () => {
    if (!password) { setError("Please enter your password."); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data.success) {
        setSessionPassword(password); // store for subsequent API calls
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          setPassword("");
          setError("");
          onSuccess();
        }, 600);
      } else {
        setError("Incorrect password. Please try again.");
        setPassword("");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setPassword(""); setError(""); setSuccess(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md border-border bg-card">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center",
              variant === "destructive" ? "bg-destructive/10" : "bg-[#BA7517]/10"
            )}>
              {success ? (
                <CheckCircle2 className="w-5 h-5 text-[#BA7517]" />
              ) : variant === "destructive" ? (
                <ShieldAlert className="w-5 h-5 text-destructive" />
              ) : (
                <Lock className="w-5 h-5 text-[#BA7517]" />
              )}
            </div>
            <DialogTitle className="text-base font-semibold">
              {success ? "Verified!" : title}
            </DialogTitle>
          </div>
          <DialogDescription className="text-sm text-muted-foreground pl-[52px]">
            {success ? "Access granted. Proceeding..." : description}
          </DialogDescription>
        </DialogHeader>

        {!success && (
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="modal-password" className="text-xs uppercase tracking-wider text-muted-foreground">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="modal-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  onKeyDown={(e) => e.key === "Enter" && handleConfirm()}
                  placeholder="Enter password..."
                  className={cn(
                    "pr-10 bg-background border-border",
                    error && "border-destructive focus-visible:ring-destructive"
                  )}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {error && (
                <p className="flex items-center gap-1.5 text-xs text-destructive">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                  {error}
                </p>
              )}
            </div>
            <div className="flex gap-3 pt-1">
              <Button variant="outline" onClick={handleClose} className="flex-1" disabled={loading}>
                Cancel
              </Button>
              <Button
                onClick={handleConfirm}
                disabled={loading || !password}
                className={cn(
                  "flex-1",
                  variant === "destructive"
                    ? "bg-destructive hover:bg-destructive/90 text-white"
                    : "bg-[#BA7517] hover:bg-[#D99030] text-white"
                )}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Verifying...
                  </span>
                ) : confirmLabel}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
