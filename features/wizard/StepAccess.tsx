"use client";

import { useState , type ReactNode } from "react";
import { Field , inputclass } from "./WizardShell";
import type { Draft } from "./types";
import { Eye, EyeOff, Globe2, LockKeyhole, ShieldCheck , UsersRound } from "lucide-react";
import type { LucideIcon  } from "lucide-react";




function Choice({ selected , disabled , title , desc , icon : Icon , onClick  } : { 
    selected : boolean ; 
    disabled?: boolean ; 
    title : string ; 
    desc : ReactNode ; 
    icon : LucideIcon;
    onClick : () => void
}) {
    return (
        <button 
            type = "button"
            onClick={onClick}
            disabled={disabled}
            className = {`flex min-h-36 min-w-0 flex-col items-start gap-2 rounded-xl border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${
                selected
                ? "border-white bg-white/10"
                : "border-white/15 hover:border-white/40"
            }`}
        >
            <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-white/80" /> 
            <span className="font-medium text-white">{title}</span>
            <span className="text-sm text-white/60">{desc}</span>
        </button>
    );
}


function PasswordInput({
    value,
    onChange,
} : {
    value : string,
    onChange : (value : string) => void,
}) {
    const [ visible , setVisible ] = useState(false);

    return (
        <div className="relative">
            <input 
                type={visible ? "text" : "password"}
                className={`${inputclass} pr-12`}
                value={value}
                maxLength={72}
                onChange={(event) => onChange(event.target.value)}
                autoComplete="new-password" 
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
                    )
                }
            </button>
        </div>
    );
}


export default function StepAccess({ draft , update } : {draft : Draft ; update : (patch : Partial<Draft>) => void;}) {
    const viewingPrivate = draft.visibility === "private";
    const controlPassword = draft.manageAccess === "password";
    const both = viewingPrivate && controlPassword;
    const oneField = both && draft.samePassword;

    return (
            <div className="space-y-6">
                <section className="space-y-3">
                    <h2 className="font-medium text-white">Who can view the invitation ?</h2>
                     <div className="grid grid-cols-2 gap-3">
                        <Choice
                            selected={!viewingPrivate}
                            title="public"
                            desc="Anyone with the link can open it."
                            icon={Globe2}
                            onClick={() => update({ visibility : "public"})}
                        />
                        <Choice
                            selected={viewingPrivate}
                            title="Guests must enter password first."
                            desc="Password protected"
                            icon={LockKeyhole}
                            onClick={() => update({ visibility : "private" ,manageAccess : "password"})}
                        />
                    </div>
                </section>
                


            <section className="space-y-3">
                <h2 className="font-medium text-white">Manage</h2>
                <div className="grid grid-cols-2 gap-3">
                    <Choice
                        selected={!controlPassword}
                        disabled={viewingPrivate}
                        title="public"
                        desc={
                            viewingPrivate 
                            ? "A password-protected invitation needs a password-protected control panel."
                            : "Anyone can read , edit and delete this project . No Password !"
                        }
                        icon={UsersRound}
                        onClick={() => update({ manageAccess : "public"})}
                    />

                    <Choice
                        selected={controlPassword}
                        title="Password protected"
                        desc="You need a password to open the control centre and change anything."
                        icon={ShieldCheck}
                        onClick={() => update({ manageAccess : "password"})}
                    />
                </div>
                {!controlPassword && (
                    <p className="rounded-lg bg-amber-400/10 p-3 text-sm text-amber-300">
                        Anyone who found this project can edit or delete it.
                    </p>
                )}
            </section>

            {both && (
                <label className="flex items-start gap-2 text-sm text-white/80">
                    <input 
                        type="checkbox"
                        checked = {draft.samePassword}
                        onChange={(e) => update({samePassword : e.target.checked })}
                        className="mt-1"
                    />
                    <span>
                        Use the same password for viewing and the control center.
                        <span className="mt-1 block text-xs text-white/50">
                            Anyone who knows the control-enter password for viewing and the control centre password can edit or delete your invitation 
                        </span>
                    </span>
                </label>
            )}

            {viewingPrivate && (
                <Field
                    label={oneField ? "Password (invitation and control center)" : "Invitation password"}
                    hint="4 to 72 characters. We cant recover it for you"
                >
                    <PasswordInput value={draft.password} onChange={( password ) => update({ password })} /> 
                </Field>
            )}

            {controlPassword && !oneField && (
                <Field
                    label="control-center password"
                    hint="4 to 72 characters. We cant recover it for you."
                >
                    <PasswordInput value={draft.managePassword} onChange={( managePassword ) => update({ managePassword })} /> 
                </Field>
            )}
        </div>
    );
}