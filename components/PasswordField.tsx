"use client";

import { useState } from "react";
import { Eye , EyeOff } from "lucide-react";

export default function PasswordField({
    value,
    onChange,
    placeholder = "Password",
    autoComplete = "current-password",
} : {
    value : string;
    onChange : (value: string) => void;
    placeholder?: string;
    autoComplete?: string;
}) {
    const [visible , setVisible] = useState(false);

    return (
        <div className="relative">
            <input
                type={visible ? "text" : "password"}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                autoComplete={autoComplete}
                className="w-full rounded-lg bg-white/10 px-3 py-2 pr-12 text-white outline-none placeholder:text-white/30 focus:ring-2 focus:ring-white/40"
            />
            
            <button
                type="button"
                onClick={() => setVisible((current) => !current)}
                aria-label={visible ? "Hide password" : "Show password"}
                aria-pressed={visible}
                className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-white/65 hover:bg-white/10 hover:text-white"
            >
                {visible ? (
                    <EyeOff aria-hidden="true" className="h-5 w-5" />
                ) : (
                    <Eye aria-hidden="true" className="h-5 w-5" />
                )}
            </button>
        </div>
    );
}