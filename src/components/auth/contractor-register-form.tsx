"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, Check, ChevronDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  contractorRegisterAction,
  confirmContractorRegisterOtpAction,
  resendContractorRegisterOtpAction,
} from "@/actions/auth/contractor-register";
import { cn } from "@/lib/utils";
import { ukPostcodeSchema } from "@/lib/uk-postcode";
import { TRADE_GROUPS, OTHER_TRADE, tradeSpecializations } from "@/lib/trades";
import { GoogleAuthSection } from "@/components/auth/google-auth-section";
import { SignupOtpStep } from "@/components/auth/signup-otp-step";

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Must contain at least one uppercase letter")
  .regex(/[a-z]/, "Must contain at least one lowercase letter")
  .regex(/[0-9]/, "Must contain at least one number")
  .regex(/[^A-Za-z0-9]/, "Must contain at least one special character");

const ContractorRegisterSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters").max(100),
    companyName: z.string().min(2, "Company name must be at least 2 characters").max(150),
    email: z.string().email("Invalid email address"),
    phone: z.string().min(10, "Please enter a valid phone number"),
    postcode: ukPostcodeSchema,
    specialization: z.array(z.string()).min(1, "Select at least one specialization"),
    licenseNumber: z.string().optional(),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ContractorRegisterInput = z.infer<typeof ContractorRegisterSchema>;

const PASSWORD_REQUIREMENTS = [
  { label: "8+ characters", test: (p: string) => p.length >= 8 },
  { label: "Uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { label: "Lowercase letter", test: (p: string) => /[a-z]/.test(p) },
  { label: "Number", test: (p: string) => /[0-9]/.test(p) },
  { label: "Special character", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

const SPECIALIZATIONS = tradeSpecializations();

export function ContractorRegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [otpEmail, setOtpEmail] = useState<string | null>(null);
  const [selectedSpecs, setSelectedSpecs] = useState<string[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<ContractorRegisterInput>({
    resolver: zodResolver(ContractorRegisterSchema),
    defaultValues: {
      name: "",
      companyName: "",
      email: "",
      phone: "",
      postcode: "",
      specialization: [],
      licenseNumber: "",
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = useWatch({ control, name: "password", defaultValue: "" });

  function toggleSpec(label: string) {
    const updated = selectedSpecs.includes(label)
      ? selectedSpecs.filter((s) => s !== label)
      : [...selectedSpecs, label];
    setSelectedSpecs(updated);
    setValue("specialization", updated, { shouldValidate: true });
  }

  function onSubmit(data: ContractorRegisterInput) {
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const result = await contractorRegisterAction(data);
      if (result.success && result.data?.step === "otp") {
        setOtpEmail(result.data.email);
        setSuccess(result.message);
      } else if (result.success) {
        setSuccess(result.message);
        router.push("/login");
      } else {
        setError(result.message);
      }
    });
  }

  if (otpEmail) {
    return (
      <SignupOtpStep
        email={otpEmail}
        onBack={() => {
          setOtpEmail(null);
          setSuccess(null);
          setError(null);
        }}
        onConfirm={async (otp) => {
          const res = await confirmContractorRegisterOtpAction({
            email: otpEmail,
            otp,
          });
          if (res.success) {
            setSuccess(res.message);
            router.push("/login");
            return { success: true, message: res.message };
          }
          return { success: false, message: res.message };
        }}
        onResend={async () => {
          const res = await resendContractorRegisterOtpAction(otpEmail);
          return { success: res.success, message: res.message };
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Register Your Company</h2>
        <p className="mt-1.5 text-sm text-gray-500">
          Join HomeCreww as a trader and grow your construction business
        </p>
      </div>

      <GoogleAuthSection
        intent="trader"
        callbackUrl="/construction/dashboard"
        label="Sign up with Google"
      />

      {success && (
        <div className="flex items-start gap-3 rounded-xl bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="flex items-start gap-3 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Name + Company */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-gray-700 font-medium text-sm">Contact person name</Label>
            <Input id="name" placeholder="James Smith" disabled={isPending}
              className={cn("h-10 rounded-xl border-gray-200 focus-visible:ring-orange-500 text-sm", errors.name && "border-red-400")}
              {...register("name")} />
            {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="companyName" className="text-gray-700 font-medium text-sm">Company name</Label>
            <Input id="companyName" placeholder="Smith Builders Ltd" disabled={isPending}
              className={cn("h-10 rounded-xl border-gray-200 focus-visible:ring-orange-500 text-sm", errors.companyName && "border-red-400")}
              {...register("companyName")} />
            {errors.companyName && <p className="text-xs text-red-500">{errors.companyName.message}</p>}
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-gray-700 font-medium text-sm">Business email</Label>
          <Input id="email" type="email" placeholder="contact@company.com" autoComplete="email" disabled={isPending}
            className={cn("h-10 rounded-xl border-gray-200 focus-visible:ring-orange-500 text-sm", errors.email && "border-red-400")}
            {...register("email")} />
          {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
        </div>

        {/* Phone + Postcode */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="phone" className="text-gray-700 font-medium text-sm">Phone number</Label>
            <Input id="phone" type="tel" placeholder="+44 7700 900123" disabled={isPending}
              className={cn("h-10 rounded-xl border-gray-200 focus-visible:ring-orange-500 text-sm", errors.phone && "border-red-400")}
              {...register("phone")} />
            {errors.phone && <p className="text-xs text-red-500">{errors.phone.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="postcode" className="text-gray-700 font-medium text-sm">
              Postcode <span className="text-red-500">*</span>
            </Label>
            <Input
              id="postcode"
              type="text"
              autoComplete="postal-code"
              placeholder="e.g. SW1A 1AA"
              disabled={isPending}
              className={cn(
                "h-10 rounded-xl border-gray-200 focus-visible:ring-orange-500 text-sm uppercase",
                errors.postcode && "border-red-400"
              )}
              {...register("postcode")}
            />
            {errors.postcode && (
              <p className="text-xs text-red-500">{errors.postcode.message}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="licenseNumber" className="text-gray-700 font-medium text-sm">
            License / Registration no. <span className="text-gray-400 font-normal">(optional)</span>
          </Label>
          <Input id="licenseNumber" placeholder="e.g. UK-CON-2024-0012" disabled={isPending}
            className="h-10 rounded-xl border-gray-200 focus-visible:ring-orange-500 text-sm"
            {...register("licenseNumber")} />
        </div>

        {/* Specializations — multi-select dropdown */}
        <div className="space-y-1.5 relative" ref={dropdownRef}>
          <div className="flex items-center justify-between">
            <Label className="text-gray-700 font-medium text-sm">Specialization(s)</Label>
            {selectedSpecs.length > 0 && (
              <span className="text-xs font-semibold text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full">
                {selectedSpecs.length} selected
              </span>
            )}
          </div>

          {/* Trigger button */}
          <button
            type="button"
            disabled={isPending}
            onClick={() => setDropdownOpen((v) => !v)}
            className={cn(
              "w-full min-h-10 rounded-xl border bg-white px-3 py-2 text-sm text-left flex items-center justify-between gap-2 transition-all focus:outline-none focus:ring-2 focus:ring-orange-500",
              errors.specialization ? "border-red-400" : "border-gray-200 hover:border-orange-300",
              dropdownOpen && "ring-2 ring-orange-500 border-transparent"
            )}
          >
            <div className="flex flex-wrap gap-1.5 flex-1">
              {selectedSpecs.length === 0 ? (
                <span className="text-gray-400">Select specialization(s)…</span>
              ) : (
                selectedSpecs.map((s) => {
                  const spec = SPECIALIZATIONS.find((sp) => sp.label === s);
                  return (
                    <span key={s}
                      className="inline-flex items-center gap-1 bg-orange-100 text-orange-700 text-xs font-medium px-2 py-0.5 rounded-lg">
                      {spec?.emoji} {s}
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); toggleSpec(s); }}
                        className="ml-0.5 hover:text-orange-900"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  );
                })
              )}
            </div>
            <ChevronDown className={cn("w-4 h-4 text-gray-400 shrink-0 transition-transform", dropdownOpen && "rotate-180")} />
          </button>

          {/* Dropdown list */}
          {dropdownOpen && (
            <div className="absolute z-50 top-full left-0 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
              <div className="max-h-72 overflow-y-auto">
                {TRADE_GROUPS.map((group) => (
                  <div key={group.main}>
                    <p className="sticky top-0 z-10 bg-slate-50 px-4 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                      {group.main}
                    </p>
                    {group.subs.map((label) => {
                      const spec = SPECIALIZATIONS.find((sp) => sp.label === label)!;
                      const selected = selectedSpecs.includes(label);
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() => toggleSpec(label)}
                          className={cn(
                            "w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-colors",
                            selected
                              ? "bg-orange-50 text-orange-700"
                              : "text-gray-700 hover:bg-gray-50"
                          )}
                        >
                          <div
                            className={cn(
                              "w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors",
                              selected
                                ? "bg-orange-500 border-orange-500"
                                : "border-gray-300"
                            )}
                          >
                            {selected && <Check className="w-3 h-3 text-white" />}
                          </div>
                          <span>{spec.emoji}</span>
                          <span className="flex-1">{label}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
                {(() => {
                  const selected = selectedSpecs.includes(OTHER_TRADE);
                  return (
                    <button
                      type="button"
                      onClick={() => toggleSpec(OTHER_TRADE)}
                      className={cn(
                        "w-full flex items-center gap-3 border-t border-gray-100 px-4 py-2.5 text-sm text-left transition-colors",
                        selected
                          ? "bg-orange-50 text-orange-700"
                          : "text-gray-700 hover:bg-gray-50"
                      )}
                    >
                      <div
                        className={cn(
                          "w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors",
                          selected
                            ? "bg-orange-500 border-orange-500"
                            : "border-gray-300"
                        )}
                      >
                        {selected && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <span>➕</span>
                      <span className="flex-1">{OTHER_TRADE}</span>
                    </button>
                  );
                })()}
              </div>
              <div className="border-t border-gray-100 px-4 py-2.5 flex items-center justify-between bg-gray-50/50">
                <span className="text-xs text-gray-400">{selectedSpecs.length} selected</span>
                <button type="button" onClick={() => setDropdownOpen(false)}
                  className="text-xs font-semibold text-orange-600 hover:text-orange-700 transition-colors">
                  Done
                </button>
              </div>
            </div>
          )}

          <input type="hidden" {...register("specialization")} />
          {errors.specialization && (
            <p className="text-xs text-red-500">{errors.specialization.message}</p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-gray-700 font-medium text-sm">Password</Label>
          <div className="relative">
            <Input id="password" type={showPassword ? "text" : "password"}
              placeholder="Create a strong password" disabled={isPending}
              className={cn("h-10 rounded-xl border-gray-200 focus-visible:ring-orange-500 pr-10 text-sm", errors.password && "border-red-400")}
              {...register("password")} />
            <button type="button" onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-red-500">{errors.password.message}</p>}
          {passwordValue && (
            <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
              {PASSWORD_REQUIREMENTS.map((req) => {
                const met = req.test(passwordValue);
                return (
                  <span key={req.label} className={cn("inline-flex items-center gap-1 text-xs", met ? "text-green-600" : "text-gray-400")}>
                    <div className={cn("w-2 h-2 rounded-full shrink-0", met ? "bg-green-500" : "bg-gray-300")} />
                    {req.label}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Confirm Password */}
        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword" className="text-gray-700 font-medium text-sm">Confirm password</Label>
          <div className="relative">
            <Input id="confirmPassword" type={showConfirm ? "text" : "password"}
              placeholder="Repeat your password" disabled={isPending}
              className={cn("h-10 rounded-xl border-gray-200 focus-visible:ring-orange-500 pr-10 text-sm", errors.confirmPassword && "border-red-400")}
              {...register("confirmPassword")} />
            <button type="button" onClick={() => setShowConfirm((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.confirmPassword && <p className="text-xs text-red-500">{errors.confirmPassword.message}</p>}
        </div>

        {/* Submit */}
        <Button type="submit" disabled={isPending}
          className="w-full bg-orange-500 hover:bg-orange-600 text-white h-11 rounded-xl font-semibold mt-1 transition-colors">
          {isPending ? (
            <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Sending OTP…</>
          ) : (
            "Continue — verify email"
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500">
        Already registered?{" "}
        <Link href="/login" className="text-orange-600 hover:text-orange-700 font-semibold">Sign in</Link>
      </p>
      <p className="text-center text-xs text-gray-400">
        Are you a customer?{" "}
        <Link href="/customer/register" className="text-blue-600 hover:text-blue-700 font-semibold">Customer portal →</Link>
      </p>
    </div>
  );
}
