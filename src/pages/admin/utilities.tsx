import { DangerAlert } from "@/components/Alerts";
import { Container } from "@/components/layout/SideBar";
import { PageHeader, PageMain } from "@/components/layout/PageHeader";
import { payFreeAuthorizedEvents, previewPayFreeAuthorizedEvents } from "@/lib/apis/payments/client";
import { PayFreeAuthorizedEventsResult, Response, hasRole, Roles } from "@/lib/apis/payments/models";
import useUser from "@/lib/hooks/useUser";
import { plainErrors } from "@/lib/utils";
import Head from "next/head";
import { useState } from "react";

// Utilitats per a advancedadmin i superuser: accions massives que es llancen amb un botó.

// CSV amb punt i coma i BOM perquè l'Excel en català l'obri bé (accents i columnes).
const downloadCsv = (filename: string, header: string[], rows: string[][]) => {
    const escape = (v: string) => /[;"\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
    const csv = [header, ...rows].map(r => r.map(x => escape(x ?? "")).join(";")).join("\r\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
};

const timestamp = () => {
    const d = new Date();
    const p = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
};

// Taula i avisos d'un resultat (previsualització o execució).
const ResultDetails = ({ result, preview }: { result: PayFreeAuthorizedEventsResult, preview: boolean }) => (
    <div className="space-y-4">
        {result.skippedEvents.length > 0 &&
            <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
                <p className="mb-2 font-medium">{preview ? "Esdeveniments on no es farà res" : "Esdeveniments on no s'ha fet res"}</p>
                <ul className="space-y-1">
                    {result.skippedEvents.map(x => <li key={x.eventCode}><strong>{x.eventName}</strong> ({x.eventCode}): {x.reason}</li>)}
                </ul>
            </div>}

        {result.paid.length > 0 &&
            <div className="card overflow-x-auto">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Esdeveniment</th>
                            <th>Alumne</th>
                            <th>DNI</th>
                            <th>Grup</th>
                        </tr>
                    </thead>
                    <tbody>
                        {result.paid.map(x => (
                            <tr key={`${x.eventCode}-${x.documentId}`}>
                                {/* Els títols poden ser molt llargs: fan salt de línia en lloc d'eixamplar la taula. */}
                                <td className="min-w-64 whitespace-normal">
                                    <span className="block">{x.eventName}</span>
                                    <span className="block font-mono text-xs text-slate-500">{x.eventCode}</span>
                                </td>
                                <td className="min-w-48 whitespace-normal">{x.personName}</td>
                                <td className="font-mono">{x.documentId}</td>
                                <td>{x.groupName ?? "-"}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>}
    </div>
);

const PayFreeAuthorizedEvents = () => {
    const [busy, setBusy] = useState<"preview" | "run">();
    const [preview, setPreview] = useState<PayFreeAuthorizedEventsResult>();
    const [result, setResult] = useState<PayFreeAuthorizedEventsResult>();
    const [errors, setErrors] = useState<Map<string, string[]>>();

    const call = async (kind: "preview" | "run", action: () => Promise<Response<PayFreeAuthorizedEventsResult>>) => {
        setBusy(kind);
        setErrors(undefined);
        const response = await action();
        setBusy(undefined);
        if (response.errors) {
            setErrors(response.errors as Map<string, string[]>);
            return undefined;
        }
        return response.data;
    };

    const loadPreview = async () => {
        setResult(undefined);
        setPreview(await call("preview", previewPayFreeAuthorizedEvents));
    };

    const run = async () => {
        if (!preview) return;
        if (!confirm(`Marcar com a pagats ${preview.paid.length} ${preview.paid.length === 1 ? "alumne" : "alumnes"}?`)) return;
        const data = await call("run", payFreeAuthorizedEvents);
        if (data) {
            setResult(data);
            setPreview(undefined);
        }
    };

    const download = (r: PayFreeAuthorizedEventsResult, isPreview: boolean) => downloadCsv(
        `${isPreview ? "previsualitzacio" : "pagaments"}-gratuits-${timestamp()}.csv`,
        ["Esdeveniment", "Codi", "Alumne", "DNI", "Grup", "Acció"],
        [
            ...r.paid.map(x => [x.eventName, x.eventCode, x.personName, x.documentId, x.groupName ?? "", isPreview ? "Es passarà a pagat" : "No pagat → pagat"]),
            ...r.skippedEvents.map(x => [x.eventName, x.eventCode, "", "", "", `No es fa res: ${x.reason}`]),
        ]);

    return (
        <section className="card p-6">
            <h2 className="section-title">Pagar esdeveniments gratuïts autoritzats</h2>
            <p className="mb-5 mt-1 max-w-3xl text-sm text-slate-500">
                Als esdeveniments del curs actual amb preu 0 i preu AFA 0 de tipus <strong>sortida a peu</strong> o <strong>amb transport</strong>,
                passa a pagats els alumnes no pagats que tenen l&apos;autorització corresponent. Si un esdeveniment té places limitades i no hi
                caben tots, no se&apos;n marca cap. Primer previsualitza què es farà; en acabar, pots descarregar-ne el resum.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
                <button type="button" className="btn btn-secondary" disabled={!!busy} onClick={loadPreview}>
                    {busy === "preview" ? "Calculant…" : preview ? "Tornar a previsualitzar" : "Previsualitzar"}
                </button>
                <button type="button" className="btn btn-primary" disabled={!!busy || !preview || preview.paid.length === 0} onClick={run}>
                    {busy === "run" ? "Executant…" : "Executar"}
                </button>
            </div>

            {errors && <div className="mt-5"><DangerAlert title="No s'ha pogut fer" text={plainErrors(errors).toString()} /></div>}

            {preview &&
                <div className="mt-6 space-y-4">
                    <div className="flex flex-col gap-3 rounded-xl bg-sky-50 p-4 text-sm text-sky-900 ring-1 ring-sky-200 sm:flex-row sm:items-center sm:justify-between">
                        <p>
                            <strong>Previsualització:</strong> de {preview.eventsReviewed} esdeveniments revisats, es marcaran com a pagats
                            {" "}<strong>{preview.paid.length}</strong> {preview.paid.length === 1 ? "alumne" : "alumnes"}. Encara no s&apos;ha canviat res.
                        </p>
                        {(preview.paid.length > 0 || preview.skippedEvents.length > 0) &&
                            <button type="button" className="btn btn-secondary btn-sm shrink-0" onClick={() => download(preview, true)}>Descarregar previsualització (CSV)</button>}
                    </div>
                    <ResultDetails result={preview} preview={true} />
                </div>}

            {result &&
                <div className="mt-6 space-y-4">
                    <div className="flex flex-col gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900 ring-1 ring-emerald-200 sm:flex-row sm:items-center sm:justify-between">
                        <p>
                            Fet: s&apos;han revisat <strong>{result.eventsReviewed}</strong> esdeveniments i s&apos;han marcat com a pagats
                            {" "}<strong>{result.paid.length}</strong> {result.paid.length === 1 ? "alumne" : "alumnes"}.
                        </p>
                        <button type="button" className="btn btn-secondary btn-sm shrink-0" onClick={() => download(result, false)}>Descarregar resum (CSV)</button>
                    </div>
                    <ResultDetails result={result} preview={false} />
                </div>}
        </section>
    );
};

const Utilities = () => (
    <>
        <Head>
            <title>Utilitats - {process.env.SCHOOL_NAME}</title>
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <link rel="icon" href="/favicon.ico" />
        </Head>
        <PageMain>
            <PageHeader title="Utilitats" subtitle="Accions massives per a l'administració" />
            <div className="space-y-6">
                <PayFreeAuthorizedEvents />
            </div>
        </PageMain>
    </>
);

export default function UtilitiesPage() {
    const { user, loading } = useUser();
    if (loading || !hasRole(user?.role, Roles.AdvancedAdmin)) return null;
    return (
        <Container>
            <Utilities />
        </Container>
    );
}
