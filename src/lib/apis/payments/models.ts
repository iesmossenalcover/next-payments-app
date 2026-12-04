import { Selector, SelectorOption } from "@/components/Selector";

export enum SigninStatus {
    Ok = 1,
    Error = 2,
}

export interface SigninResponse {
    status: SigninStatus,
    errorMessage: string | undefined
}

export enum ResponseCode {
    Success = 0,
    BadRequest = 1,
    NotFound = 2,
    InternalError = 3
}

export interface Response<T> {
    code: ResponseCode,
    errors?: Map<string, string[]>,
    data?: T,
}

export const Roles = {
    SuperUser: "superuser",
    AdvancedAdmin: "advancedadmin",
    Admin: "admin",
    Reader: "reader",
} as const;

export type Role = typeof Roles[keyof typeof Roles];

// Mayor número = más privilegios
const RolePriority: Record<Role, number> = {
    [Roles.Reader]: 1,
    [Roles.Admin]: 2,
    [Roles.AdvancedAdmin]: 3,
    [Roles.SuperUser]: 4,
};

export const getRolePriority = (role?: string): number =>
    role ? RolePriority[role as Role] ?? 0 : 0;

// true si el rol del usuario tiene igual o más prioridad que el requerido
export const hasRole = (role: string | undefined, required: Role): boolean =>
    getRolePriority(role) >= RolePriority[required];

export interface Identity {
    id: number,
    username: string,
    givenName: string,
    role?: string,
}

export interface Course {
    id: number,
    name: string,
    startDate?: string,
    endDate?: string,
    active: boolean,
}

export interface PersonRow {
    id: number,
    documentId: string,
    firstName: string,
    lastName: string,
    groupId?: number,
    groupName?: string,
    amipa?: boolean,
    academicRecordNumber?: number,
    walkingAuthorization?: boolean,
    transportAuthorization?: boolean
}

export interface PersonActiveEventsVm {
    events: PersonActiveEvent[],
    person: {
        documentId: string,
        fullName: string,
        enrolled: boolean,
        enrollmentSubjectsInfo?: string,
        groupDescription?: string,
    },
}

export interface PersonActiveEvent {
    code: string,
    name: string,
    date: string,
    // Només ve informat si l'esdeveniment es pot pagar: sense autorització el servidor no envia el preu.
    price?: number,
    displayQuantitySelector: boolean,
    maxQuantity: number,
    currencySymbol: string,
    selectable: boolean,
    missingAuthorization?: string,
}

export interface SelectedEvent {
    code: string;
    quantity?: number;
}

export enum PaymentMethod {
    Card = 0,
    Bizum = 1,
}

export interface CreateOrderCommand {
    documentId: string,
    events: SelectedEvent[],
    paymentMethod: PaymentMethod,
}

// Dades del formulari que s'ha d'enviar per POST a la passarel·la de Redsys.
export interface RedsysForm {
    url: string,
    merchantParameters: string,
    signatureVersion: string,
    signature: string,
}

// Només un dels dos camps ve informat: payment si l'ordre s'ha de pagar per Redsys,
// o confirmation si era gratuïta (import 0) i el servidor ja l'ha confirmada.
export interface CreateOrderResponse {
    payment?: RedsysForm,
    confirmation?: GetOrderInfo,
}

export interface SyncPersonResponse {
    email: string,
    password?: string,
}

export interface StartJobResponse {
    ok: boolean
}


export interface FileResponse {
    fileType: string,
    fileName: string
}

export interface UpdatePasswordResponse {
    password: string,
}

export interface GetOrderInfo {
    personName: string,
    personDocumentId: string,
    events: GetOrderInfoEvent[],
    displayEnrollment: boolean,
    enrollmentSubjectsInfo?: string,
    groupDescription?: string,
}

export interface GetOrderInfoEvent {
    code: string;
    name: string;
    quantity: number,
    price: number;
    currency: string;
}



export interface Group {
    id: number,
    name: string,
    description?: string,
}

export interface Person {
    id: number,
    name: string,
    email?: string,
    documentId: string,
    surname1: string,
    surname2?: string,
    groupId?: number,
    academicRecordNumber?: number,
    amipa: boolean,
    enrolled: boolean,
    schoolAlert?: string,
    subjectsInfo?: string,
    walkingAuthorization: boolean,
    transportAuthorization: boolean,
}

export interface BatchUploadSummary {
    peopleCreated: number,
    peopleUpdated: number,
}

export interface EventRow {
    id: number,
    code: string,
    name: string,
    price: number,
    amipaPrice: number,
    courseId: number,
    date: string,
    publishDate: string,
    unpublishDate: string,
    isActive: boolean,
    enrollment: boolean,
    amipa: boolean,
    type: EventType,
    calendarEventId?: string,
}

export interface GroupRow {
    id: number,
    name: string,
    description: string,
}

export interface AdminInfo {
    currentCurs: string,
    events: number,
    activeEvents: number,
    eventsEndToday: number,
    grups: number,
    people: number,
    todayPayments: number,
    appConfig: AppConfig

}

export interface AppConfig {
    displayEnrollment: boolean,
}


export enum EventType {
    Other = 0,
    Walking = 1,
    Transport = 2,
    Trip = 3,
    Workshop = 4,
}

export interface Event {
    id: number,
    code: string,
    description: string,
    name: string,
    date: string,
    endDate?: string,
    price: number,
    amipaPrice: number,
    maxQuantity: number,
    publishDate: string,
    unpublishDate?: string,
    enrollment: boolean,
    amipa: boolean,
    type?: EventType,
    calendarEventId?: string,
    location?: string,
    maxCapacity?: number,
    notifyExtracurricular: boolean,
}


// Event people
export interface EventPerson {
    id: number,
    documentId: string,
    fullName: string,
    academicRecordNumber?: number,
    inEvent: boolean,
}

export interface EventPeopleGroup {
    id: number,
    name: string,
    description?: string,
    people: EventPerson[]
}

export interface EventPeople {
    id: number,
    code: string,
    name: string,
    date: string,
    peopleGroups: EventPeopleGroup[]
}


export interface PaymentsEvent {
    id: number,
    code: string,
    name: string,
    price: number,
    amipaPrice: number,
    date: string,
    publishDate: string,
    unpublishDate?: string,
    isActive: boolean,
    isEnrollment: boolean,
    isAmpia: boolean,
    type: EventType,
    quantitySelector: boolean,
    maxQuantity?: number,
    maxCapacity?: number
}

export interface EventPaymentsVm {
    event: PaymentsEvent,
    summary: PaymentSummary
    paidEvents: EventPayment[]
    unPaidEvents: EventPayment[]
}

export interface PaymentSummary {
    totalCount: number
    amipaCount: number
    noAmipaCount: number
    totalPaidCount: number
    amipaPaidCount: number
    paidCount: number
    totalPaid: number
    amipaPaid: number
    noAmipaPaid: number
    notAuthorizedCount: number
    notAuthorizedPaidCount: number
    // Places ocupades: suma de les quantitats pagades.
    paidPlaces: number
}

// Copiar els grups de Google d'un correu a un altre.
export enum CopyGroupStatus {
    ToAdd = 0,
    Added = 1,
    AlreadyMember = 2,
    Error = 3,
}

export interface CopyGroupResult {
    groupEmail: string,
    groupName: string,
    status: CopyGroupStatus,
    error?: string,
}

export interface CopyUserGroupsResult {
    sourceEmail: string,
    targetEmail: string,
    groups: CopyGroupResult[],
}

// Utilitat: marcar com a pagats els autoritzats dels esdeveniments gratuïts.
export interface PaidFreeEventPerson {
    eventCode: string,
    eventName: string,
    personName: string,
    documentId: string,
    groupName?: string,
}

export interface SkippedFreeEvent {
    eventCode: string,
    eventName: string,
    reason: string,
}

export interface PayFreeAuthorizedEventsResult {
    eventsReviewed: number,
    paid: PaidFreeEventPerson[],
    skippedEvents: SkippedFreeEvent[],
}

export interface SetEventPeoplePaidVm {
    // Marcats com a pagats.
    paid: number,
    // Deixats com estaven perquè els falta l'autorització del curs.
    skippedNotAuthorized: number,
}

export interface EventPayment {
    id: number
    documentId: string,
    fullName: string,
    amipa: boolean,
    price: number,
    group: string,
    paid: boolean,
    quantity: number,
    datePaid?: Date,
    authorized: boolean,
}

export interface EventSummaryVm {
    id: number
    code: string
    name: string
    description?: string
    date: string,
    publishDate: string,
    unpublishDate?: string,
    type: EventType,
    groups: SelectorOption[]
    events: EventSummary[]
}

export interface EventSummary {
    id: number
    documentId: string,
    fullName: string,
    groupName: string,
    groupId: number,
    paid: boolean,
    quantity?: number,
    schoolAlert?: string,
    authorized: boolean,
}

export enum JobType {
    MOVE_PEOPLE_GOOGLE_WORKSPACE = 1,
    SUSPEND_GOOGLE_WORKSPACE = 2,
    UPDATE_GROUP_MEMBERS_WORKSPACE = 3,
}

export enum JobStatus {
    PENDING = 0,
    RUNNING = 1,
    FINISHED = 2,
}

export interface GetJobsResponse {
    jobs: Job[]
}

export interface Job {
    id: number,
    type: JobType
    status: JobStatus,
    logId?: number,
    start: string,
    end?: string
}

export interface GetLogResponse {
    data: string
}

export interface OuGroupRelationRow {
    id: number
    groupName: string,
    groupMail: string
    oldOu: string
    activeOu: string
}

export interface OuGroupRelation {
    id: number
    groupId: number
    groupMail: string
    oldOu: string
    activeOu: string
    updatePassword: boolean
    changePasswordNextSignIn: boolean
}

export interface OuGroupRelationPage {
    ouGroupRelation: OuGroupRelation
    groups: Selector
}

export interface PersonPaymentsVm {
    personName: string,
    documentId: string,
    coursePayments: CoursePayment[]
}

export interface CoursePayment {
    courseId: number,
    courseName: string,
    payments: PersonPayment[],
}

export interface PersonPayment {
    eventPersonId: number,
    eventId: number
    eventName: string
    amount: number
    manualPayment: boolean
    paidDate?: string
}