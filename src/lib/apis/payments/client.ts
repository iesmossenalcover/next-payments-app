import { BatchUploadSummary, Identity, PersonActiveEventsVm, Person, PersonRow, Response, SigninResponse, CreateOrderResponse, EventRow, Event, GetOrderInfo, EventPeople, EventPaymentsVm, SetEventPeoplePaidVm, AdminInfo, AppConfig, EventSummaryVm, SyncPersonResponse, UpdatePasswordResponse, GroupRow, Group, GroupType, GroupTypeRow, Course, CreateOrderCommand, StartJobResponse, GetJobsResponse, JobType, GetLogResponse, OuGroupRelationRow, OuGroupRelationPage, OuGroupRelation, PersonPaymentsVm, EventRequest, EventRequestData, EventRequestStatus, EventRequestSummary, CalendarItem, GroupPerson, CreateEventFromRequestResult, PayFreeAuthorizedEventsResult, CopyUserGroupsResult } from "./models"
import { deleteJson, get, postJson, putJson, toFile } from "./baseclient"
import { Selector } from "@/components/Selector"
import { ApiResult } from "@/lib/hooks/useApiRequest"

const API_BASE_URL = process.env.API_BASE_URL

export const signin = async (username: string, password: string): Promise<SigninResponse> => {
    const body = { username, password }
    const response = await postJson(`${API_BASE_URL}/api/signin`, body)
    return (await response.json() as SigninResponse)
}

export const signout = async (): Promise<void> => {
    await postJson(`${API_BASE_URL}/api/signout`)
}

export const signinOAuth =async (token: string): Promise<SigninResponse> => {
    const response = await postJson(`${API_BASE_URL}/api/oauth`, { token })
    return (await response.json() as SigninResponse)
}

export const getIdentity = async (): Promise<Identity | undefined> => {

    const response = await get(`${API_BASE_URL}/api/identity`)
    if (response.ok) {
        return await response.json() as Identity
    }

    return undefined;
}

export const getPeopleView = async (courseId?: number): Promise<PersonRow[]> => {

    let query = `${API_BASE_URL}/api/people`;
    if (courseId) {
        query += `?courseId=${courseId}`;
    }
    const response = await get(query)
    if (response.ok) {
        return await response.json() as PersonRow[]
    }

    return [];
}

export const getPersonPayments = async (personId: number): Promise<ApiResult<PersonPaymentsVm>> => {

    const response = await get(`${API_BASE_URL}/api/people/${personId}/payments`);
    const data = await response.json() as ApiResult<PersonPaymentsVm>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }

    return data;
}

export const filterPeopleQuery = async (q: string): Promise<PersonRow[]> => {
    const response = await get(`${API_BASE_URL}/api/people/filter?query=${q}`)
    return await response.json() as PersonRow[];
}

export const createCourse = async (c: Course): Promise<ApiResult<number>> => {
    const response = await postJson(`${API_BASE_URL}/api/courses`, c);
    const data = await response.json() as ApiResult<number>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }

    return data;
}

export const updateCourse = async (c: Course): Promise<Response<void>> => {
    const response = await putJson(`${API_BASE_URL}/api/courses/${c.id}`, c);
    const data = await response.json() as Response<void>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const getCourseById = async (id: number): Promise<ApiResult<Course>> => {
    const response = await get(`${API_BASE_URL}/api/courses/${id}`);
    const data = await response.json() as ApiResult<Course>;
    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const getCourses = async (): Promise<Course[]> => {
    const query = `${API_BASE_URL}/api/courses`;
    const response = await get(query)
    return await response.json() as Course[];
}

export const setActiveCourse = async (id: number): Promise<ApiResult<void>> => {
    const query = `${API_BASE_URL}/api/courses/${id}/active`;
    const response = await putJson(query, {})
    const data = await response.json() as ApiResult<void>;
    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const getCoursesSelector = async (): Promise<Selector | undefined> => {
    const query = `${API_BASE_URL}/api/courses/selector`;
    const response = await get(query)
    if (response.ok) {
        return await response.json() as Selector
    }

    return undefined;
}

export const getGroupsSelector = async (): Promise<Selector> => {

    const query = `${API_BASE_URL}/api/groups/selector`;
    const response = await get(query)
    if (response.ok) {
        return await response.json() as Selector
    }

    throw new Error();
}

export const getPersonById = async (id: number): Promise<ApiResult<Person>> => {
    const response = await get(`${API_BASE_URL}/api/people/${id}`);
    const data = await response.json() as Response<Person>;
    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const createPerson = async (person: Person): Promise<ApiResult<number>> => {
    const response = await postJson(`${API_BASE_URL}/api/people`, person);
    const data = await response.json() as ApiResult<number>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const deletePerson = async (id: number): Promise<Response<number>> => {
    const response = await deleteJson(`${API_BASE_URL}/api/people/${id}`);
    const data = await response.json() as Response<number>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }

    return data;
}

export const syncPersonGoogleWorkspace = async (id: number): Promise<Response<SyncPersonResponse>> => {
    const response = await postJson(`${API_BASE_URL}/api/googleworkspace/people/sync/${id}`, {});
    const data = await response.json() as Response<SyncPersonResponse>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const updatePasswordGoogleWorkspace = async (id: number): Promise<Response<UpdatePasswordResponse>> => {
    const response = await postJson(`${API_BASE_URL}/api/googleworkspace/people/${id}/password`);
    const data = await response.json() as Response<UpdatePasswordResponse>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const updateUOGoogleWorkspace = async (id: number): Promise<Response<UpdatePasswordResponse>> => {
    const response = await postJson(`${API_BASE_URL}/api/googleworkspace/people/${id}/ou`);
    const data = await response.json() as Response<UpdatePasswordResponse>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

// todo
export const exportPeople = async () => {
    const response = await get(`${API_BASE_URL}/api/people/export`);
    await toFile(response);
}

export const downloadTemplate = async () => {
    const response = await get(`${API_BASE_URL}/api/tasks/people`);
    await toFile(response);
}

export const exportPeopleGoogleWorkspace = async () => {
    const response = await get(`${API_BASE_URL}/api/googleworkspace/people/export`);
    await toFile(response);
}

export const getJobs = async (): Promise<GetJobsResponse> => {
    const response = await get(`${API_BASE_URL}/api/processes`);
    return await response.json() as GetJobsResponse;
}

export const getProcessLog = async (logId: number): Promise<Response<GetLogResponse>> => {
    const response = await get(`${API_BASE_URL}/api/processes/logs/${logId}`);
    const data = await response.json() as Response<GetLogResponse>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const startJob = async (type: JobType): Promise<Response<StartJobResponse>> => {
    const response = await postJson(`${API_BASE_URL}/api/processes`, { type });
    const data = await response.json() as Response<StartJobResponse>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const sendDailyEventsEmail = async (): Promise<Response<void>> => {
    const response = await postJson(`${API_BASE_URL}/api/events/daily-email`);

    const text = await response.text();
    const data = (text ? JSON.parse(text) : {}) as Response<void>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    else if (!response.ok) {
        data.errors = new Map([["error", ["No s'ha pogut enviar el correu."]]]);
    }

    return data;
}

export const exportSummaryRequest = async () => {
    const response = await get(`${API_BASE_URL}/api/events/export`);
    await toFile(response);
}

export const exportWifiUsers = async () => {
    const response = await get(`${API_BASE_URL}/api/wifi/export`);
    await toFile(response);
}

export const updatePerson = async (person: Person): Promise<Response<number>> => {
    const response = await putJson(`${API_BASE_URL}/api/people/${person.id}`, person);
    const data = await response.json() as Response<number>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const batchUpload = async (formData: FormData): Promise<ApiResult<BatchUploadSummary>> => {

    const request: RequestInit = {
        method: "POST",
        credentials: 'include',
        body: formData,
    };

    const response = await fetch(`${API_BASE_URL}/api/tasks/people`, request);
    const data = await response.json() as ApiResult<BatchUploadSummary>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }

    return data;
}

export const getPersonActiveEvents = async (documentId: string): Promise<Response<PersonActiveEventsVm>> => {
    const response = await postJson(`${API_BASE_URL}/api/events/active`, { documentId });
    const data = await response.json() as Response<PersonActiveEventsVm>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const createOrder = async (cmd: CreateOrderCommand): Promise<Response<CreateOrderResponse>> => {
    const response = await postJson(`${API_BASE_URL}/api/orders`, cmd);
    const data = await response.json() as Response<CreateOrderResponse>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }

    return data;
}

export const getGroupsView = async (): Promise<GroupRow[]> => {

    let query = `${API_BASE_URL}/api/groups`;
    const response = await get(query)
    if (response.ok) {
        return await response.json() as GroupRow[]
    }

    return [];
}

export const createGroup = async (group: Group): Promise<ApiResult<number>> => {
    const response = await postJson(`${API_BASE_URL}/api/groups`, group);
    const data = await response.json() as ApiResult<number>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const updateGroup = async (group: Group): Promise<Response<number>> => {
    const response = await putJson(`${API_BASE_URL}/api/groups/${group.id}`, group);
    const data = await response.json() as Response<number>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const deleteGroup = async (id: number): Promise<Response<number>> => {
    const response = await deleteJson(`${API_BASE_URL}/api/groups/${id}`);
    const data = await response.json() as Response<number>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const getGroupById = async (id: number): Promise<ApiResult<Group>> => {
    const response = await get(`${API_BASE_URL}/api/groups/${id}`);
    const data = await response.json() as Response<Group>;
    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

// Group types
export const getGroupTypesSelector = async (): Promise<Selector> => {
    const response = await get(`${API_BASE_URL}/api/group-types/selector`);
    if (response.ok) {
        return await response.json() as Selector
    }

    throw new Error();
}

export const getGroupTypesView = async (): Promise<GroupTypeRow[]> => {
    const response = await get(`${API_BASE_URL}/api/group-types`);
    if (response.ok) {
        return await response.json() as GroupTypeRow[]
    }

    return [];
}

export const getGroupTypeById = async (id: number): Promise<Response<GroupType>> =>
    readResponse<GroupType>(await get(`${API_BASE_URL}/api/group-types/${id}`));

export const createGroupType = async (groupType: GroupType): Promise<Response<number>> =>
    readResponse<number>(await postJson(`${API_BASE_URL}/api/group-types`, groupType));

export const updateGroupType = async (groupType: GroupType): Promise<Response<number>> =>
    readResponse<number>(await putJson(`${API_BASE_URL}/api/group-types/${groupType.id}`, groupType));

export const deleteGroupType = async (id: number): Promise<Response<number>> =>
    readResponse<number>(await deleteJson(`${API_BASE_URL}/api/group-types/${id}`));

// Events
export const getEventsView = async (showAll: boolean): Promise<EventRow[]> => {

    let query = `${API_BASE_URL}/api/events${showAll ? '?showExpired=true' : ''}`;
    const response = await get(query)
    if (response.ok) {
        return await response.json() as EventRow[]
    }

    return [];
}

export const getEventById = async (id: number): Promise<Response<Event>> => {
    const response = await get(`${API_BASE_URL}/api/events/${id}`);
    const data = await response.json() as Response<Event>;
    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const updateEvent = async (event: Event): Promise<Response<number>> => {
    const response = await putJson(`${API_BASE_URL}/api/events/${event.id}`, event);
    const data = await response.json() as Response<number>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const syncEventGoogleWorkspace = async (id: number): Promise<Response<{ eventId: string }>> => {
    const response = await postJson(`${API_BASE_URL}/api/googleworkspace/events/${id}/sync`, {});
    const data = await response.json() as Response<{ eventId: string }>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const deleteEventGoogleWorkspace = async (id: number): Promise<Response<number>> => {
    const response = await deleteJson(`${API_BASE_URL}/api/googleworkspace/events/${id}`);
    const data = await response.json() as Response<number>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

//OuGroupRelation
export const getOuGroupRelationsView = async (): Promise<OuGroupRelationRow[]> => {

    let query = `${API_BASE_URL}/api/ougrouprelations`;
    const response = await get(query)
    if (response.ok) {
        return await response.json() as OuGroupRelationRow[]
    }

    return [];
}

export const getOuGroupRelationById = async (id: number): Promise<Response<OuGroupRelationPage>> => {
    const response = await get(`${API_BASE_URL}/api/ougrouprelations/${id}`);
    const data = await response.json() as Response<OuGroupRelationPage>;
    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const updateOuGroupRelation = async (ouRelation: OuGroupRelation): Promise<Response<number>> => {
    const response = await putJson(`${API_BASE_URL}/api/ougrouprelations/${ouRelation.id}`, ouRelation);
    const data = await response.json() as Response<number>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const createOuGroupRelation = async (ouGroupRelation: OuGroupRelation): Promise<Response<number>> => {
    const response = await postJson(`${API_BASE_URL}/api/ougrouprelations`, ouGroupRelation);
    const data = await response.json() as Response<number>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const deleteOuGroupRelation = async (id: number): Promise<Response<number>> => {
    const response = await deleteJson(`${API_BASE_URL}/api/ougrouprelations/${id}`);
    const data = await response.json() as Response<number>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }

    return data;
}

export const createEvent = async (event: Event): Promise<Response<string>> => {
    const response = await postJson(`${API_BASE_URL}/api/events`, event);
    const data = await response.json() as Response<string>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const deleteEvent = async (id: number): Promise<Response<number>> => {
    const response = await deleteJson(`${API_BASE_URL}/api/events/${id}`);
    const data = await response.json() as Response<number>;

    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }

    return data;
}

export const getOrderInfo = async (merchantParameters: string, singature: string, singatureVersion: string) => {
    const response = await get(`${API_BASE_URL}/api/order/info?merchantParameters=${merchantParameters}&signature=${singature}&signatureVersion=${singatureVersion}`);
    const data = await response.json() as Response<GetOrderInfo>;
    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const getEventPeople = async (eventCode: string) => {
    const response = await get(`${API_BASE_URL}/api/events/${eventCode}/people`);
    const data = await response.json() as Response<EventPeople>;
    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const setEventPeople = async (code: string, peopleIds: number[]) => {
    const response = await postJson(`${API_BASE_URL}/api/events/${code}/people`, { peopleIds });
    const data = await response.json() as Response<EventPeople>;
    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const getEventPayments = async (code: string) => {
    const response = await get(`${API_BASE_URL}/api/events/${code}/payments`);
    const data = await response.json() as Response<EventPaymentsVm>;
    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const getEventSummary = async (code: string) => {
    const response = await get(`${API_BASE_URL}/api/events/${code}/summary`);
    const data = await response.json() as Response<EventSummaryVm>;
    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const getAdminInfo = async () => {
    const response = await get(`${API_BASE_URL}/api/admin`);
    const data = await response.json() as AdminInfo;

    return data;
}

export const setAppConfig = async (config: AppConfig) => {
    const response = await putJson(`${API_BASE_URL}/api/config`, config);
    const data = await response.json() as Response<number>;
    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

// Marca com a pagats tots els pendents autoritzats. El servidor decideix qui ho està.
export const setAllAuthorizedPaid = async (eventCode: string) => {
    const response = await postJson(`${API_BASE_URL}/api/events/${eventCode}/payments`);
    const data = await response.json() as Response<SetEventPeoplePaidVm>;
    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

export const setPayment = async (id: number, paid: boolean, quantity?: number) => {
    const response = await putJson(`${API_BASE_URL}/api/events/${id}/payment`, { paid, quantity });
    const data = await response.json() as Response<number>;
    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}
// Event requests (sol·licituds d'esdeveniments)
const withErrorsMap = async <T,>(response: globalThis.Response): Promise<Response<T>> => {
    const data = await response.json() as Response<T>;
    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

// Professor: només les seves
export const getMyEventRequests = async (): Promise<EventRequestSummary[]> => {
    const response = await get(`${API_BASE_URL}/api/event-requests/mine`);
    return response.ok ? await response.json() as EventRequestSummary[] : [];
}

export const getMyEventRequest = async (id: number): Promise<Response<EventRequest>> =>
    withErrorsMap<EventRequest>(await get(`${API_BASE_URL}/api/event-requests/mine/${id}`));

export const submitEventRequest = async (data: EventRequestData): Promise<Response<number>> =>
    withErrorsMap<number>(await postJson(`${API_BASE_URL}/api/event-requests`, data));

// Corregir (en correcció) o fer canvis a una aprovada dins del termini. En tots dos casos torna a revisió.
export const editMyEventRequest = async (id: number, data: EventRequestData): Promise<Response<number>> =>
    withErrorsMap<number>(await putJson(`${API_BASE_URL}/api/event-requests/mine/${id}`, data));

// Admin
// Sense curs, les del curs actual.
export const getEventRequests = async (status?: EventRequestStatus, courseId?: number): Promise<EventRequestSummary[]> => {
    const params = new URLSearchParams();
    if (status !== undefined) params.set("status", String(status));
    if (courseId !== undefined) params.set("courseId", String(courseId));
    const query = params.toString() ? `?${params.toString()}` : "";
    const response = await get(`${API_BASE_URL}/api/event-requests${query}`);
    return response.ok ? await response.json() as EventRequestSummary[] : [];
}

export const getEventRequest = async (id: number): Promise<Response<EventRequest>> =>
    withErrorsMap<EventRequest>(await get(`${API_BASE_URL}/api/event-requests/${id}`));

export const editEventRequest = async (id: number, data: EventRequestData): Promise<Response<number>> =>
    withErrorsMap<number>(await putJson(`${API_BASE_URL}/api/event-requests/${id}`, data));

export const approveEventRequest = async (id: number, changesDeadline: string, syncToCalendar: boolean): Promise<Response<number>> =>
    withErrorsMap<number>(await postJson(`${API_BASE_URL}/api/event-requests/${id}/approve`, { changesDeadline, syncToCalendar }));

export const requestEventRequestCorrection = async (id: number, reason: string): Promise<Response<number>> =>
    withErrorsMap<number>(await postJson(`${API_BASE_URL}/api/event-requests/${id}/request-correction`, { reason }));

export const rejectEventRequest = async (id: number, reason: string): Promise<Response<number>> =>
    withErrorsMap<number>(await postJson(`${API_BASE_URL}/api/event-requests/${id}/reject`, { reason }));

export const deleteEventRequest = async (id: number): Promise<Response<number>> =>
    withErrorsMap<number>(await postJson(`${API_BASE_URL}/api/event-requests/${id}/delete`));

// Si en aprovar es va triar, el servidor també el crea a Google Calendar.
export const createEventFromRequest = async (id: number, event: Event): Promise<Response<CreateEventFromRequestResult>> =>
    withErrorsMap<CreateEventFromRequestResult>(await postJson(`${API_BASE_URL}/api/event-requests/${id}/create-event`, event));

// Esdeveniments i sol·licituds en curs entre dues dates (per al calendari del formulari).
export const getEventCalendar = async (from: Date, to: Date): Promise<CalendarItem[]> => {
    const query = `from=${encodeURIComponent(from.toISOString())}&to=${encodeURIComponent(to.toISOString())}`;
    const response = await get(`${API_BASE_URL}/api/event-requests/calendar?${query}`);
    return response.ok ? await response.json() as CalendarItem[] : [];
}

// Alumnes d'un grup al curs actual (per triar destinataris a la sol·licitud).
export const getEventRequestGroupPeople = async (groupId: number): Promise<GroupPerson[]> => {
    const response = await get(`${API_BASE_URL}/api/event-requests/groups/${groupId}/people`);
    return response.ok ? await response.json() as GroupPerson[] : [];
}

// Llegeix la resposta d'un endpoint que retorna Response<T>. Si el servidor respon un error sense JSON
// (404 perquè l'endpoint no existeix en aquella versió, 401/403 sense permís, 500...) retorna un error llegible.
const readResponse = async <T,>(response: globalThis.Response): Promise<Response<T>> => {
    const text = await response.text();
    if (!response.ok && !text) {
        const message = response.status === 404 ? "Aquesta funcionalitat no existeix al servidor (cal desplegar la versió nova del backend)."
            : response.status === 401 || response.status === 403 ? "No tens permís per fer aquesta acció."
                : `Error del servidor (${response.status}).`;
        return { errors: new Map([["", [message]]]) } as unknown as Response<T>;
    }
    const data = JSON.parse(text) as Response<T>;
    if (data.errors) {
        data.errors = new Map(Object.entries(data.errors));
    }
    return data;
}

// Utilitat: als esdeveniments gratuïts a peu o amb transport, marca com a pagats els alumnes autoritzats.
export const payFreeAuthorizedEvents = async (): Promise<Response<PayFreeAuthorizedEventsResult>> =>
    readResponse<PayFreeAuthorizedEventsResult>(await postJson(`${API_BASE_URL}/api/utilities/pay-free-authorized-events`));

// Previsualització: el mateix càlcul sense canviar res.
export const previewPayFreeAuthorizedEvents = async (): Promise<Response<PayFreeAuthorizedEventsResult>> =>
    readResponse<PayFreeAuthorizedEventsResult>(await get(`${API_BASE_URL}/api/utilities/pay-free-authorized-events/preview`));

// Copia a targetEmail els grups de Google dels quals sourceEmail és membre directe. dryRun = previsualització.
export const copyUserGroups = async (sourceEmail: string, targetEmail: string, dryRun: boolean): Promise<Response<CopyUserGroupsResult>> =>
    readResponse<CopyUserGroupsResult>(await postJson(`${API_BASE_URL}/api/googleworkspace/groups/copy`, { sourceEmail, targetEmail, dryRun }));
