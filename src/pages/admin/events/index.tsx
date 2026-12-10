import { Container } from "@/components/layout/SideBar";
import { Pagination, SortAccessors, Table, useSort, useTableView } from "@/components/table";
import { getEventsView } from "@/lib/apis/payments";
import Head from "next/head";
import { PageHeader, PageMain } from "@/components/layout/PageHeader";
import { Spinner } from "@/components/Loading";
import Link from "next/link";
import { useRouter } from "next/router";
import { deleteEvent, exportSummaryRequest, sendDailyEventsEmail } from '@/lib/apis/payments/client'
import { EventType, hasRole, Roles } from "@/lib/apis/payments/models";
import { EventTypeBadge, eventTypeOptions } from "@/components/events/EventTypeInfo";
import useUser from "@/lib/hooks/useUser";
import useDebounce from "@/lib/hooks/useDebounce";
import { displayDate, displayTime, normalize, plainErrors } from "@/lib/utils";
import { useApiRequest, useStartApiRequest } from "@/lib/hooks/useApiRequest";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const tableHeaders = {
    id: "Id",
    code: "Codi",
    name: "Nom",
    type: "Tipus",
    date: "Data",
    price: "Preu",
    amipaPrice: "Preu AFA",
    from: "Publicació",
    to: "Expiració",
    active: "Actiu",
    calendar: "Calendari",
    actions: "Accions",
};

// Les dates es guarden tal com arriben de l'API (ISO) per poder-les ordenar; es formaten als renderers.
interface TableRow {
    id: number,
    code: string,
    name: string,
    type?: EventType,
    date: string,
    price: number,
    amipaPrice: number,
    from: string,
    to?: string,
    active: boolean,
    calendar: boolean,
    actions: "",
};

const visibleFields: (keyof TableRow)[] = [
    "code",
    "name",
    "type",
    "date",
    "price",
    "amipaPrice",
    "from",
    "to",
    "active",
    "calendar",
    "actions"
];

const sortableFields: (keyof TableRow)[] = ["code", "name", "type", "date", "price", "amipaPrice", "from", "to", "active", "calendar"];

const PAGE_SIZE = 50;

type DateFilter = "all" | "startToday" | "publishToday" | "expireToday" | "future" | "active";

const dateFilterOptions: { value: DateFilter, label: string }[] = [
    { value: "all", label: "Mostrar tots" },
    { value: "startToday", label: "Comencen avui" },
    { value: "publishToday", label: "Es publiquen avui" },
    { value: "expireToday", label: "Expiren avui" },
    { value: "future", label: "Futurs" },
    { value: "active", label: "Actius" },
];

// Compara el dia en hora local (les dates arriben en ISO UTC).
const isToday = (date?: string) => {
    if (!date) return false;
    const d = new Date(date);
    const now = new Date();
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
}

const isDateFilter = (value: string): value is DateFilter => dateFilterOptions.some(x => x.value === value);

const queryString = (value: string | string[] | undefined) => typeof value === "string" ? value : "";

const matchesDateFilter = (x: TableRow, filter: DateFilter) => {
    switch (filter) {
        case "startToday": return isToday(x.date);
        case "publishToday": return isToday(x.from);
        case "expireToday": return isToday(x.to);
        case "future": return new Date(x.date).getTime() > Date.now();
        case "active": return x.active;
        default: return true;
    }
}

const timestamp = (date?: string) => date ? new Date(date).getTime() : undefined;

const typeLabel = (type?: EventType) => eventTypeOptions.find(x => x.value === type)?.label;

const sortAccessors: SortAccessors<TableRow> = {
    type: x => typeLabel(x.type),
    date: x => timestamp(x.date),
    from: x => timestamp(x.from),
    to: x => timestamp(x.to),
    active: x => x.active ? 0 : 1,
    calendar: x => x.calendar ? 0 : 1,
};

const YesNoBadge = ({ value }: { value: boolean }) => (
    <span className={`badge ${value ? "badge-green" : "badge-gray"}`}>
        {value && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
        {value ? "Si" : "No"}
    </span>
);

// Data i hora en dues línies perquè la columna ocupi menys.
const DateTimeCell = ({ date }: { date: string }) => (
    <>
        <span className="block">{displayDate(date)}</span>
        <span className="block text-xs text-slate-500">{displayTime(date)}</span>
    </>
);

const Events = () => {
    const { data: events, isLoading, executeRequest } = useApiRequest(getEventsView);

    const [codeFilter, setCodeFilter] = useState("");
    const [nameFilter, setNameFilter] = useState("");
    const [typeFilter, setTypeFilter] = useState("");
    const [dateFilter, setDateFilter] = useState<DateFilter>("all");
    const { sort, toggleSort } = useSort<TableRow>();

    const debouncedCode = useDebounce(codeFilter, 200);
    const debouncedName = useDebounce(nameFilter, 200);
    const code = normalize(debouncedCode);
    const name = normalize(debouncedName);

    // Els filtres es desen a la URL (?code=&name=&type=&date=) perquè en tornar enrere
    // des d'un esdeveniment es recuperin. Amb l'export estàtic la query només és
    // disponible quan el router està llest, per això es llegeix una sola vegada (durant el render,
    // com recomana React per derivar estat, en lloc d'un efecte).
    const router = useRouter();
    const [filtersFromUrl, setFiltersFromUrl] = useState(false);

    if (router.isReady && !filtersFromUrl) {
        const { code, name, type, date } = router.query;
        const dateValue = queryString(date);
        setFiltersFromUrl(true);
        setCodeFilter(queryString(code));
        setNameFilter(queryString(name));
        setTypeFilter(queryString(type));
        setDateFilter(isDateFilter(dateValue) ? dateValue : "all");
    }

    useEffect(() => {
        // S'espera que el text escrit s'hagi estabilitzat; així, en carregar des de la URL,
        // no s'esborra momentàniament el codi/nom abans que el debounce l'agafi.
        if (!filtersFromUrl || debouncedCode !== codeFilter || debouncedName !== nameFilter) return;
        const query: Record<string, string> = {};
        if (debouncedCode) query.code = debouncedCode;
        if (debouncedName) query.name = debouncedName;
        if (typeFilter) query.type = typeFilter;
        if (dateFilter !== "all") query.date = dateFilter;

        const current = new URLSearchParams(window.location.search).toString();
        const next = new URLSearchParams(query).toString();
        if (current !== next) {
            router.replace({ pathname: router.pathname, query }, undefined, { shallow: true, scroll: false });
        }
    }, [filtersFromUrl, debouncedCode, debouncedName, codeFilter, nameFilter, typeFilter, dateFilter, router]);
    const hasFilters = codeFilter !== "" || nameFilter !== "" || typeFilter !== "" || dateFilter !== "all";

    useEffect(() => {
        // Sempre tots els del curs (també els caducats): la taula ja és paginada i ordenada per data.
        executeRequest(true);
    }, [executeRequest])

    const rows = useMemo((): TableRow[] => {
        if (!events) return [];

        return events.map(x => ({
            id: x.id,
            code: x.code,
            name: x.name,
            type: x.type,
            date: x.date,
            price: x.price,
            amipaPrice: x.amipaPrice,
            from: x.publishDate,
            to: x.unpublishDate || undefined,
            active: x.isActive,
            calendar: !!x.calendarEventId,
            actions: ""
        }));
    }, [events]);

    const filter = useCallback((x: TableRow) =>
        (!code || normalize(x.code).includes(code))
        && (!name || normalize(x.name).includes(name))
        && (typeFilter === "" || x.type === Number(typeFilter))
        && matchesDateFilter(x, dateFilter),
        [code, name, typeFilter, dateFilter]);

    const view = useTableView(rows, { filter, sort, sortAccessors, pageSize: PAGE_SIZE });
    const tableRef = useRef<HTMLDivElement>(null);

    // En canviar de pàgina des del peu, es torna a l'inici de la taula.
    const onPageChange = (page: number) => {
        view.setPage(page);
        if (tableRef.current && tableRef.current.getBoundingClientRect().top < 0) {
            tableRef.current.scrollIntoView({ block: "start" });
        }
    }

    const clearFilters = () => {
        setCodeFilter("");
        setNameFilter("");
        setTypeFilter("");
        setDateFilter("all");
    }

    const onDeleteEvent = useCallback(async (item: TableRow) => {
        const del = confirm(`Eliminar esdeveniment codi: ${item.code}, nom: ${item.name} ?`);
        if (del) {
            const response = await deleteEvent(item.id);
            if (response.errors) {
                alert("No s'ha pogut eliminar.")
            }
            else {
                executeRequest(true);
            }
        }
    }, [executeRequest]);

    const customRenderer = useMemo(() => ({
        code: (item: TableRow) => <span className="badge badge-gray font-mono">{item.code}</span>,
        name: (item: TableRow) => <span className="block min-w-48 whitespace-normal break-words font-medium text-slate-900">{item.name}</span>,
        type: (item: TableRow) => <EventTypeBadge type={item.type} />,
        date: (item: TableRow) => displayDate(item.date),
        price: (item: TableRow) => `${item.price} €`,
        amipaPrice: (item: TableRow) => `${item.amipaPrice} €`,
        from: (item: TableRow) => <DateTimeCell date={item.from} />,
        to: (item: TableRow) => item.to ? <DateTimeCell date={item.to} /> : '-',
        active: (item: TableRow) => <YesNoBadge value={item.active} />,
        calendar: (item: TableRow) => <YesNoBadge value={item.calendar} />,
        actions: (item: TableRow) => {
            return (
                <div className="flex justify-end gap-1">
                    <Link title="Editar" className='btn-icon' href={`/admin/events/${item.id}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="h-5 w-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                        </svg>
                    </Link>
                    <Link title="Persones" className='btn-icon' href={`/admin/events/${item.code}/people`}>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="h-5 w-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                        </svg>

                    </Link>
                    <Link title="Pagaments" className='btn-icon' href={`/admin/events/${item.code}/payments`}>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="h-5 w-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                        </svg>
                    </Link>
                    <button
                        title="Eliminar"
                        className='btn-icon btn-icon-danger'
                        onClick={() => onDeleteEvent(item)}>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="h-5 w-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                        </svg>
                    </button>
                </div>
            );
        },
    }), [onDeleteEvent]);

    const listEvents = () => {
        return (
            <div ref={tableRef} className='card overflow-x-auto'>
                {/* La columna del nom (la segona) s'emporta tot l'espai sobrant i la resta s'ajusta al contingut.
                    El padding es redueix en pantalles més petites per evitar l'scroll horitzontal. */}
                <Table
                    headers={tableHeaders}
                    items={view.items}
                    renderers={customRenderer}
                    tableClass='data-table [&_td]:px-2 [&_th]:px-2 min-[1360px]:[&_td]:px-3 min-[1360px]:[&_th]:px-3 min-[1440px]:[&_td]:px-4 min-[1440px]:[&_th]:px-4 [&_th:nth-child(2)]:w-full'
                    visibleFields={visibleFields}
                    sortableFields={sortableFields}
                    sort={sort}
                    onSort={toggleSort}
                />
                {view.total === 0 && (
                    <div className="flex flex-col items-center gap-3 py-12 text-sm text-slate-500">
                        {hasFilters ? "Cap esdeveniment coincideix amb els filtres." : "No hi ha esdeveniments."}
                        {hasFilters && <button className="btn btn-secondary" onClick={clearFilters}>Netejar filtres</button>}
                    </div>
                )}
                <Pagination
                    className="border-t border-slate-100 px-4 py-3"
                    page={view.page}
                    pageCount={view.pageCount}
                    pageSize={view.pageSize}
                    total={view.total}
                    onPageChange={onPageChange} />
            </div>
        )
    }

    const countText = () => {
        if (!events) return "";
        const total = `${events.length} ${events.length === 1 ? "esdeveniment" : "esdeveniments"}`;
        return view.total === events.length ? total : `${view.total} de ${total}`;
    }

    return (

        <>
            <Head>
                <title>Esdeveniments - {process.env.SCHOOL_NAME}</title>
                <meta name="description" content="Generated by create next app" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <link rel="icon" href="/favicon.ico" />
            </Head>
            <PageMain full>
                <PageHeader
                    title="Esdeveniments"
                    subtitle="Activitats i cobraments del curs"
                    actions={<>
                        <ExportSummary />
                        <SendDailyEmail />
                        <Link className='btn btn-primary' href="/admin/events/create">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-4 w-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                            </svg>
                            Nou esdeveniment
                        </Link>
                    </>} />

                <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[10rem_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
                    <input
                        type="search"
                        aria-label="Filtrar per codi"
                        placeholder="Codi"
                        className="form-input font-mono"
                        data-active={codeFilter !== "" || undefined}
                        value={codeFilter}
                        onChange={e => setCodeFilter(e.currentTarget.value)} />
                    <input
                        type="search"
                        aria-label="Filtrar per nom"
                        placeholder="Cerca per nom"
                        className="form-input"
                        data-active={nameFilter !== "" || undefined}
                        value={nameFilter}
                        onChange={e => setNameFilter(e.currentTarget.value)} />
                    <select
                        aria-label="Filtrar per tipus"
                        className="form-input"
                        data-active={typeFilter !== "" || undefined}
                        value={typeFilter}
                        onChange={e => setTypeFilter(e.currentTarget.value)}>
                        <option value="">Tots els tipus</option>
                        {eventTypeOptions.map(x => <option key={x.value} value={x.value}>{x.label}</option>)}
                    </select>
                    <select
                        aria-label="Filtrar per data"
                        className="form-input"
                        data-active={dateFilter !== "all" || undefined}
                        value={dateFilter}
                        onChange={e => setDateFilter(e.currentTarget.value as DateFilter)}>
                        {dateFilterOptions.map(x => <option key={x.value} value={x.value}>{x.label}</option>)}
                    </select>
                    {hasFilters && <button className="btn btn-secondary" onClick={clearFilters}>Netejar</button>}
                </div>

                <div className="mb-4">
                    <p className="text-sm text-slate-500">{countText()}</p>
                </div>

                {!events && isLoading ? <div className="flex justify-center py-16"><Spinner /></div> : listEvents()}
            </PageMain>
        </>
    );
}

const ExportSummary = () => {
    const { data, errors, isLoading, executeRequest } = useApiRequest(exportSummaryRequest);

    const submit = async () => {
        const ok = await executeRequest();

    }

    if (errors) return <div className="text-sm text-red-600">{plainErrors(errors)}</div>;
    if (data) return <div className="badge badge-green py-1.5 text-sm">Executat correctament</div>;

    return (
        <button
            disabled={isLoading}
            className='btn btn-secondary'
            onClick={submit}>
            {isLoading ? <Spinner className="h-4 w-4 text-slate-500" /> :
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                </svg>}
            Exportar estadístiques
        </button>
    )
}

const SendDailyEmail = () => {
    const { user, loading } = useUser();
    const { data, errors, isLoading, executeRequest } = useApiRequest(sendDailyEventsEmail);

    if (loading || !hasRole(user?.role, Roles.SuperUser)) return null;

    const submit = async () => {
        const send = confirm("Enviar el correu diari d'esdeveniments?");
        if (send) {
            await executeRequest();
        }
    }

    if (errors) return <div className="text-sm text-red-600">{plainErrors(errors)}</div>;
    if (data) return <div className="badge badge-green py-1.5 text-sm">Correu enviat correctament</div>;

    return (
        <button
            disabled={isLoading}
            className='btn btn-secondary'
            onClick={submit}>
            {isLoading ? <Spinner className="h-4 w-4 text-slate-500" /> :
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-4 w-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                </svg>}
            {isLoading ? "Enviant..." : "Enviar correu diari"}
        </button>
    )
}

export default function EventsPage() {
    return (
        <Container>
            <Events />
        </Container>
    )
};