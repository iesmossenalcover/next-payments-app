import { Container } from "@/components/layout/SideBar"
import { JobType, exportPeopleGoogleWorkspace, exportWifiUsers, getJobs, startJob } from "@/lib/apis/payments"
import { CopyGroupStatus, CopyUserGroupsResult, Job, JobStatus } from "@/lib/apis/payments/models";
import { copyUserGroups } from "@/lib/apis/payments/client";
import { useState } from "react";
import { useApiRequest, useStartApiRequest } from "@/lib/hooks/useApiRequest";
import { displayDateTime, plainErrors } from "@/lib/utils";
import Link from "next/link";
import { PageHeader, PageMain } from "@/components/layout/PageHeader";



const SyncPeopleToWorkspace = () => {

    const { data, executeRequest } = useStartApiRequest(getJobs);

    if (!data) return null;

    const { jobs } = data;

    const callback = () => {
        executeRequest();
    }

    return (
        <PageMain>
            <PageHeader title="Sincronització" subtitle="Processos amb Google Workspace i la wifi del centre" />

            {/* Al PC, dues columnes: els processos a l'esquerra i la còpia de grups (que creix amb els resultats) a la dreta. */}
            <div className="grid items-start gap-6 lg:grid-cols-2">
                <div className="space-y-6">
                    <SectionCard
                        icon={ICONS.workspace}
                        title="Google Workspace"
                        description="Executa els passos en ordre. Cada pas mostra l'estat de l'última execució.">
                        <div className="space-y-3">
                            <JobComponent
                                step={1}
                                callback={callback}
                                buttonText="Moure usuaris a old OU"
                                confirmMessage="Confirma que vols moure els usuaris d'OU?"
                                jobType={JobType.MOVE_PEOPLE_GOOGLE_WORKSPACE}
                                lastJob={jobs.find(x => x.type === JobType.MOVE_PEOPLE_GOOGLE_WORKSPACE)}
                            />
                            <ExportUsers step={2} />
                            <JobComponent
                                step={3}
                                callback={callback}
                                buttonText="Afegir usuaris a grups"
                                confirmMessage="Confirma que vols afegir els usuaris al grup?"
                                jobType={JobType.UPDATE_GROUP_MEMBERS_WORKSPACE}
                                lastJob={jobs.find(x => x.type === JobType.UPDATE_GROUP_MEMBERS_WORKSPACE)}
                            />
                            <JobComponent
                                step={4}
                                callback={callback}
                                buttonText="Suspendre usuaris"
                                confirmMessage="Confirma que vols suspendre els usuaris?"
                                jobType={JobType.SUSPEND_GOOGLE_WORKSPACE}
                                lastJob={jobs.find(x => x.type === JobType.SUSPEND_GOOGLE_WORKSPACE)}
                            />
                        </div>
                    </SectionCard>

                    <SectionCard
                        icon={ICONS.wifi}
                        title="Wifi pròpia del centre"
                        description="Exporta els usuaris per donar-los d'alta a la wifi.">
                        <ExportUsersWifi />
                    </SectionCard>
                </div>

                <SectionCard
                    icon={ICONS.groups}
                    title="Copiar grups d'un usuari"
                    description="Afegeix el correu de destí als mateixos grups on és el correu d'origen. Només els grups on l'origen és membre directe (no els que hereta a través d'un altre grup). S'afegeix com a membre i no es treu de cap grup.">
                    <CopyUserGroups />
                </SectionCard>
            </div>
        </PageMain>
    )
}

const ICONS = {
    workspace: "M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z",
    wifi: "M8.288 15.038a5.25 5.25 0 017.424 0M5.106 11.856c3.807-3.808 9.98-3.808 13.788 0M1.924 8.674c5.565-5.565 14.587-5.565 20.152 0M12.53 18.22l-.53.53-.53-.53a.75.75 0 011.06 0z",
    groups: "M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z",
};

// Targeta d'una secció: icona, títol i descripció a la capçalera.
const SectionCard = ({ icon, title, description, children }: { icon: string, title: string, description: string, children: React.ReactNode }) => (
    <section className="card p-6">
        <div className="mb-5 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d={icon} />
                </svg>
            </span>
            <div className="min-w-0">
                <h2 className="section-title">{title}</h2>
                <p className="mt-1 text-sm text-slate-500">{description}</p>
            </div>
        </div>
        {children}
    </section>
);

// Número del pas, en un cercle.
const StepNumber = ({ step }: { step: number }) => (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">{step}</span>
);

interface JobComponentProps {
    step: number,
    confirmMessage: string,
    buttonText: string,
    buttonClasses?: string,
    jobType: JobType,
    lastJob?: Job
    callback: () => void,
}

const JobComponent = ({
    step,
    buttonText,
    confirmMessage,
    jobType,
    lastJob,
    callback,
    buttonClasses = 'btn btn-secondary w-full justify-start'
}: JobComponentProps) => {
    const { errors, isLoading, executeRequest } = useApiRequest(startJob);

    const submit = () => {
        confirmAction(confirmMessage, async () => {
            await executeRequest(jobType);
            callback();
        });
    }

    if (errors) return <div className="flex items-center gap-3"><StepNumber step={step} /><p className="form-error">{plainErrors(errors)}</p></div>;

    const renderLastJob = () => {

        if (!lastJob) return null;

        const { status: jobaStatus, start, end, logId } = lastJob;

        return (
            <div className="flex shrink-0 items-center gap-1">
                {
                    jobaStatus == JobStatus.RUNNING &&
                    <div title="En procés" className="badge badge-amber">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.678 48.678 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3l-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3l-3 3" />
                        </svg>
                    </div>
                }
                {
                    logId &&
                    <Link href={`/admin/tasks/logs/${logId}`} target="_blank" title="Veure el registre" className="btn-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                        </svg>
                    </Link>
                }
                {
                    jobaStatus === JobStatus.FINISHED && end &&
                    <button
                        title={`Fes clic per veure més informació`}
                        className="btn-icon"
                        onClick={() => alert(`${displayDateTime(start, true)}\n${displayDateTime(end, true)}`)}
                        >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6h.008v.008H12v-.008zM12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008zm6.75-4.5h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V15zm0 2.25h.008v.008h-.008v-.008zm2.25-4.5h.008v.008H16.5v-.008zm0 2.25h.008v.008H16.5V15z" />
                        </svg>
                    </button>
                }
            </div>
        );
    }

    return (
        <div className="flex items-center gap-3">
            <StepNumber step={step} />
            <div className="min-w-0 flex-1">
                <button
                    disabled={isLoading || (lastJob && lastJob.status !== JobStatus.FINISHED)}
                    className={buttonClasses}
                    onClick={submit}>{buttonText}</button>
            </div>
            {renderLastJob()}
        </div>
    )
}

const copyStatusInfo: Record<CopyGroupStatus, { label: string, badge: string }> = {
    [CopyGroupStatus.ToAdd]: { label: "S'hi afegirà", badge: "badge-brand" },
    [CopyGroupStatus.Added]: { label: "Afegit", badge: "badge-green" },
    [CopyGroupStatus.AlreadyMember]: { label: "Ja hi era", badge: "badge-gray" },
    [CopyGroupStatus.Error]: { label: "Error", badge: "badge-red" },
};

const CopyUserGroups = () => {
    const [source, setSource] = useState("");
    const [target, setTarget] = useState("");
    const [busy, setBusy] = useState<"preview" | "run">();
    const [result, setResult] = useState<CopyUserGroupsResult>();
    const [isPreview, setIsPreview] = useState(false);
    const [errors, setErrors] = useState<Map<string, string[]>>();

    const call = async (dryRun: boolean) => {
        setBusy(dryRun ? "preview" : "run");
        setErrors(undefined);
        const response = await copyUserGroups(source.trim(), target.trim(), dryRun);
        setBusy(undefined);
        if (response.errors) {
            setErrors(response.errors as Map<string, string[]>);
            setResult(undefined);
            return;
        }
        setResult(response.data);
        setIsPreview(dryRun);
    }

    // Si es canvia algun correu, la previsualització ja no val.
    const changeEmail = (setter: (v: string) => void, value: string) => {
        setter(value);
        if (isPreview) setResult(undefined);
    }

    const toAdd = result?.groups.filter(x => x.status === CopyGroupStatus.ToAdd).length ?? 0;
    const canRun = isPreview && !!result && toAdd > 0;

    const run = () => {
        if (!result) return;
        if (!confirm(`Afegir ${result.targetEmail} a ${toAdd} ${toAdd === 1 ? "grup" : "grups"}?`)) return;
        call(false);
    }

    const fieldError = (key: string) => errors?.has(key) ? <p className="form-error">{(errors.get(key) as string[]).join(", ")}</p> : null;
    const otherErrors = errors ? Array.from(errors.entries()).filter(([k]) => k !== "sourceEmail" && k !== "targetEmail").flatMap(([, v]) => v) : [];

    return (
        <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label className="form-label" htmlFor="copySource">Correu d&apos;origen</label>
                    <input id="copySource" type="email" className="form-input" placeholder="origen@domini.cat" value={source}
                        onChange={e => changeEmail(setSource, e.currentTarget.value)} />
                    {fieldError("sourceEmail")}
                </div>
                <div>
                    <label className="form-label" htmlFor="copyTarget">Correu de destí</label>
                    <input id="copyTarget" type="email" className="form-input" placeholder="desti@domini.cat" value={target}
                        onChange={e => changeEmail(setTarget, e.currentTarget.value)} />
                    {fieldError("targetEmail")}
                </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
                <button type="button" className="btn btn-secondary" disabled={!!busy || !source.trim() || !target.trim()} onClick={() => call(true)}>
                    {busy === "preview" ? "Consultant…" : "Previsualitzar"}
                </button>
                <button type="button" className="btn btn-primary" disabled={!!busy || !canRun} onClick={run}>
                    {busy === "run" ? "Copiant…" : "Copiar grups"}
                </button>
            </div>
            {otherErrors.length > 0 && <p className="form-error">{otherErrors.join(", ")}</p>}

            {result &&
                <div className="space-y-3">
                    <p className={`rounded-xl p-4 text-sm ring-1 ${isPreview ? "bg-sky-50 text-sky-900 ring-sky-200" : "bg-emerald-50 text-emerald-900 ring-emerald-200"}`}>
                        {result.groups.length === 0
                            ? <>{result.sourceEmail} no és membre directe de cap grup.</>
                            : isPreview
                                ? <><strong>Previsualització:</strong> {result.sourceEmail} és a {result.groups.length} {result.groups.length === 1 ? "grup" : "grups"}; {result.targetEmail} s&apos;afegirà a <strong>{toAdd}</strong>. Encara no s&apos;ha canviat res.</>
                                : <>Fet: {result.targetEmail} s&apos;ha afegit a <strong>{result.groups.filter(x => x.status === CopyGroupStatus.Added).length}</strong> {result.groups.filter(x => x.status === CopyGroupStatus.Added).length === 1 ? "grup" : "grups"}.
                                    {result.groups.some(x => x.status === CopyGroupStatus.Error) && " Alguns han donat error (vegeu la llista)."}</>}
                    </p>
                    {result.groups.length > 0 &&
                        <ul className="divide-y divide-slate-100 rounded-lg ring-1 ring-slate-200">
                            {result.groups.map(g => (
                                <li key={g.groupEmail} className="flex flex-col gap-1 px-3 py-2 text-sm sm:flex-row sm:items-center sm:justify-between">
                                    <span className="min-w-0">
                                        <span className="block font-medium text-slate-900">{g.groupName}</span>
                                        <span className="block break-all text-xs text-slate-500">{g.groupEmail}</span>
                                        {g.error && <span className="block text-xs text-red-600">{g.error}</span>}
                                    </span>
                                    <span className={`badge ${copyStatusInfo[g.status].badge} self-start sm:self-center`}>{copyStatusInfo[g.status].label}</span>
                                </li>
                            ))}
                        </ul>}
                </div>}
        </div>
    );
}

const ExportUsersWifi = () => {
    const { data, errors, isLoading, executeRequest } = useApiRequest(exportWifiUsers);

    const submit = () => {
        confirmAction("Confirma que vols exportar les dades Wifi dels usuaris?", executeRequest);
    }

    if (errors) return <p className="form-error">{plainErrors(errors)}</p>;
    if (data) return <span className="badge badge-green py-1.5 text-sm">Executat correctament</span>;

    return (
        <div>
            <button
                disabled={isLoading}
                className='btn btn-secondary w-full justify-start'
                onClick={submit}>Exportar usuaris wifi CSV</button>
        </div>
    )
}

const ExportUsers = ({ step }: { step: number }) => {
    const { data, errors, isLoading, executeRequest } = useApiRequest(exportPeopleGoogleWorkspace);

    const submit = () => {
        confirmAction("Confirma que vols exportar i actualitzar el correu dels usuaris?", executeRequest);
    }

    return (
        <div className="flex items-center gap-3">
            <StepNumber step={step} />
            <div className="min-w-0 flex-1">
                {errors ? <p className="form-error">{plainErrors(errors)}</p>
                    : data ? <span className="badge badge-green py-1.5 text-sm">Executat correctament</span>
                        : <button
                            disabled={isLoading}
                            className='btn btn-secondary w-full justify-start'
                            onClick={submit}>Exportar usuaris CSV</button>}
            </div>
        </div>
    )
}

const confirmAction = (message: string, request: () => unknown) => {
    const result = confirm(message);
    if (result) {
        request();
    }
}


export default function SyncPeopleToWorkspacePage() {
    return (
        <Container>
            <SyncPeopleToWorkspace />
        </Container>
    )
};