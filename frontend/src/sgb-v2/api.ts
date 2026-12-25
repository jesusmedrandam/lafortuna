import {offlineRequest,OfflineUnavailableError,setOfflineApiBase,offlineUserId,updateOfflineAccessToken,
  type OfflineTransportResponse,type OfflineTransportRequest} from './offline/runtime';

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

export const API_URL = (configuredApiUrl || (import.meta.env.PROD
  ? 'https://appsgb.onrender.com' : 'http://localhost:3000')).replace(/\/$/, '');
setOfflineApiBase(API_URL);

export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
  isSuperadmin: boolean;
  profilePhoto?:string|null;
}

export interface UserProfileInput {displayName:string;profilePhoto?:string|null}
export function updateUserProfile(token:string,input:UserProfileInput){
  return request<SessionUser>('/auth/profile',{method:'PATCH',headers:bearer(token),body:JSON.stringify(input)});
}
export function changeUserPassword(token:string,currentPassword:string,newPassword:string){
  return request<{changed:boolean}>('/auth/password',{method:'POST',headers:bearer(token),
    body:JSON.stringify({currentPassword,newPassword})});
}

export function requestUserEmailChange(token:string,email:string,currentPassword:string){
  return request<{accepted:boolean;expiresAt:string}>('/auth/email',{method:'POST',headers:bearer(token),body:JSON.stringify({email,currentPassword})});
}
export function confirmUserEmailChange(token:string){
  return request<{changed:boolean}>('/auth/email/confirm',{method:'POST',body:JSON.stringify({token})});
}
export interface UserSession {id:string;deviceName:string;current:boolean;createdAt:string;lastSeenAt:string;expiresAt:string}
export function getUserSessions(token:string){return request<UserSession[]>('/auth/sessions',{headers:bearer(token)});}
export function closeUserSession(token:string,id:string){return request<{closed:number;currentSessionClosed:boolean}>(
  `/auth/sessions/${encodeURIComponent(id)}`,{method:'DELETE',headers:bearer(token)});}
export function closeOtherUserSessions(token:string){return request<{closed:number;currentSessionClosed:boolean}>(
  '/auth/sessions/revoke-others',{method:'POST',headers:bearer(token)});}

export interface ActiveContext {
  propertyId: string;
  roleId: string;
}

export interface SessionPayload {
  accessToken: string;
  accessExpiresAt: string;
  user: SessionUser;
  activeContext: ActiveContext | null;
}

export interface PropertyAccess {
  id: string;
  name: string;
  timezone: string;
  isOwner: boolean;
  roles: Array<{ id: string; code: string; name: string; permissions: string[] }>;
  enabledModules: string[];
  enabledSpecies: string[];
}

export interface SessionOverview {
  supportMode?:boolean;
  supportAccountId?:string|null;
  memberProperties?:PropertyAccess[];
  supportOwner?: {id:string;name:string;email:string}|null;
  user: SessionUser;
  activeContext: ActiveContext | null;
  properties: PropertyAccess[];
  enabledUserModules: string[];
  ownedAccount: null | { id: string; name: string; status: string; maxProperties: number; usedProperties: number };
}

export interface PropertyInformation {name:string;ownerName:string;areaValue:number;areaUnitCode:'HECTARE'|'SQUARE_METER';address:string}
export interface PropertySettings {
  property:PropertyInformation&{id:string;timezone:string};
  canViewModules:boolean;
  account: { id: string; name: string; maxProperties: number; usedProperties: number };
  canCreate: boolean;
  canManageModules: boolean;
  modules: Array<{
    code: string; name: string; isCore: boolean; accountEnabled: boolean;
    propertyEnabled: boolean; enabled: boolean;
  }>;
}

export type EditableCatalogCode = 'BREEDS' | 'COLORS' | 'GRASS_TYPES' |
  'HEALTH_CONDITION_TYPES' | 'AGROCHEMICAL_CATEGORIES' | 'MEDIA_TAGS' |
  'MOVEMENT_REASONS' | 'TREATMENT_TYPES' | 'ADMINISTRATION_ROUTES' | 'BUYERS' | 'SALE_PRODUCTS';
export interface CatalogItem {
  id: string;
  version?:number;
  catalogCode: EditableCatalogCode;
  name: string;
  speciesCode: string | null;
  systemDefined: boolean;
  itemCode?:string|null;
  active: boolean;
}
export interface CatalogReference {
  species: Array<{ code: string; name: string; rulesetCode: string; rulesetVersion: number }>;
  units: Array<{ contextCode: string; code: string; name: string; symbol: string; isDefault: boolean }>;
}

export interface Animal {
  id: string;
  name: string;
  description: string | null;
  earTagCode: string | null;
  sex: 'FEMALE' | 'MALE';
  speciesCode: 'BOVINE';
  birthDate: string | null;
  entryDate: string;
  initialWeight: number | null;
  initialWeightUnitCode: string | null;
  availabilityStatusCode: string;
  profilePhotoUrl?:string|null;
  activePregnancyId?:string|null;
  hasReproductiveHistory?:boolean;
  transferredOutAt?:string|null;lastBirthOn?:string|null;lastLossOn?:string|null;
  registeredBirthDate?:string|null;
  primaryOwnerName?:string|null;
  classification: {code:string;name:string}|null;
  version: number;
  breed?: { id: string; name: string } | null;
  breeds: Array<{ id: string; name: string }>;
  owners: Array<{ id: string; name: string; percent: number; isPrimary: boolean }>;
  colors?: Array<{ id: string; name: string }>;
  brands: Array<{ id: string; name: string }>;
  mother?: { animalId: string | null; name: string } | null;
  father?: { animalId: string | null; name: string } | null;
  group?: { id: string; name: string } | null;
  location?: { id: string; name: string; kind: 'PASTURE' | 'CORRAL' } | null;
}

export interface LivestockBrand { id: string; name: string; active: boolean; owner_ids?: string[] }
export interface LivestockOwner { id: string; name: string; kind: string; active: boolean }

export interface AnimalList { items: Animal[]; page: number; hasMore: boolean; total:number }
export interface AnimalSummary {
  total:number;classifications:Array<{code:string;label:string;count:number}>;
  groups:Array<{name:string;count:number}>;sex:Array<{sex:'FEMALE'|'MALE';count:number}>;
}
export interface AnimalClassificationPolicy {
  accountId?:string;canManageRules?:boolean;
  femaleAdultMonths:number;maleAdultMonths:number;
  names:{VACA:string;VACONA:string;TERNERA:string;TORO:string;TORETE:string;TERNERO:string};
}

export interface LivestockGroup {
  id: string; name: string; description: string | null; active: boolean;
  version: number; animalCount: number;
  location: { id: string; name: string; kind: 'PASTURE' | 'CORRAL' } | null;
}
export interface PhysicalLocation {
  id: string; name: string; kind: 'PASTURE' | 'CORRAL'; description: string | null;
  active: boolean; group: { id: string; name: string } | null;
  version: number; area: number | null; areaUnitCode: string | null;
  pastureUse: string | null; capacityEstimate: number | null; waterAvailable: boolean | null;
  lastRestDate: string | null; floorMaterial: string | null; covered: boolean | null;
  currentAnimalCount?: number;
  occupationHistory?: LocationOccupation[];
  grasses: Array<{ name: string; catalogItemId?:string|null;percent: number | null; area: number | null;
    areaUnitCode: string | null; sowingDate: string | null; notes: string | null }>;
}

export interface LocationOccupation {
  startedOn: string; endedOn: string | null; animalCount: number;
  restStartedOn: string | null;
}

export interface RegistrationResult {
  userId: string;
  accountId: string | null;
  propertyId: string | null;
  invitationId: string | null;
  verificationRequired: true;
  verificationExpiresAt: string;
  verificationDelivery: 'SENT' | 'UNAVAILABLE' | 'FAILED';
  verificationToken?: string;
}

export interface InvitationPreview {
  id: string;
  email: string;
  expiresAt: string;
  property: { id: string; name: string };
  accountName: string;
  invitedBy: string;
  existingUser: boolean;
  roles: Array<{ id: string; code: string; name: string }>;
  employment: null | {
    jobTitle: string;
    payAmount: number | null;
    currency: string;
    frequency: string | null;
    notes: string | null;
  };
}

export interface PropertyTeam {
  canManage: boolean;
  members: Array<{
    id: string;
    userId: string;
    displayName: string;
    email: string;
    status: 'ACTIVE' | 'SUSPENDED';
    jobTitle: string | null;
    joinedAt: string | null;
    isOwner: boolean;
    isSelf: boolean;
    roles: Array<{ id: string; code: string; name: string }>;
    payment: null | { amount: number; currency: string; frequency: string | null };
  }>;
  invitations: Array<{
    id: string;
    email: string;
    expiresAt: string;
    jobTitle: string | null;
    roles: Array<{ id: string; code: string; name: string }>;
  }>;
  assignableRoles: Array<{ id: string; code: string; name: string; description: string | null }>;
  quota: { used: number; limit: number | null };
}

export interface AdministrativeAccountSummary {
  id: string;
  name: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'DISABLED';
  maxProperties: number;
  createdAt: string;
  owner: { id: string; name: string; email: string };
  propertyCount: number;
  collaboratorCount: number;
}

export interface PlatformOverview {
  page?:number;hasMore?:boolean;
  totals: { users: number; accounts: number; properties: number; managedAnimals: number };
  accounts: AdministrativeAccountSummary[];
}

export interface AccountDetails {
  account: AdministrativeAccountSummary;
  properties: Array<{
    id: string;
    name: string;
    status: string;
    timezone: string;
    createdAt: string;
    memberCount: number;
    animalCount: number;
  }>;
  quotas: Array<{
    code: string;
    name: string;
    description: string;
    unit: 'BYTES' | 'COUNT';
    limitValue: number | null;
    usedValue: number;
    warningPercent: number;
  }>;
  modules: Array<{
    code: string;
    name: string;
    description: string | null;
    isCore: boolean;
    enabled: boolean;
  }>;
}

interface ApiEnvelope<T> {
  ok: boolean;
  data: T;
}

interface ApiErrorEnvelope {
  ok: false;
  error?: { code?: string; message?: string;retryAfterSeconds?:number;
    fields?: Array<{path:string;message:string}> };
}

function validationDetail(path:string,reason:string){
  const names:Record<string,string>={name:'Nombre',kind:'Tipo',animalId:'Animal',
    detectedOn:'Fecha de detección',description:'Descripción',medicineId:'Medicamento',
    defaultUnitCode:'Unidad de dosis',treatmentCatalogItemId:'Tipo de tratamiento',
    administrationRoute:'Vía de administración',selectionMode:'Selección de animales',
    groupId:'Grupo',appliedOn:'Fecha',dose:'Dosis',unitCode:'Unidad',
    locationId:'Potrero',startedOn:'Fecha de inicio',finishedOn:'Fecha de finalización',
    activities:'Actividades',applicationUnit:'Unidad de aplicación',
    applicationCount:'Cantidad de aplicaciones',tankCapacityLiters:'Capacidad del tanque',
    areaType:'Área intervenida',partialPercent:'Porcentaje',productId:'Producto',
    quantityPerApplication:'Cantidad por aplicación',products:'Productos',
    operators:'Operadores',function:'Función',category:'Categoría',
    formulatedBy:'Formulado por',activeIngredient:'Principio activo',
    withdrawalMilkDays:'Retiro de leche',withdrawalMeatDays:'Retiro de carne',
    expectedVersion:'Versión del registro'};
  const parts=path.split('.');const key=parts.at(-1)??'';
  const field=names[key]??key;
  const index=parts.findIndex(part=>/^\d+$/.test(part));
  const item=index>0?` (${names[parts[index-1]??'']??parts[index-1]} ${Number(parts[index])+1})`:'';
  const detail=reason.startsWith('Invalid input: expected number')?'ingresa un número válido':
    reason.startsWith('Invalid input: expected string')?'ingresa un valor':
    reason.startsWith('Invalid input: expected uuid')||reason.startsWith('Invalid UUID')
      ?'selecciona un registro válido':
    reason.startsWith('Invalid ISO date')?'ingresa una fecha válida':
    reason.startsWith('Invalid option:')?'selecciona una opción válida':
    reason.startsWith('Too small:')?'el valor es demasiado corto o pequeño':
    reason.startsWith('Too big:')?'supera el límite permitido':reason;
  return field?`${field}${item}: ${detail}`:detail;
}

export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    readonly retryAt:number=0,
  ) {
    super(message);
  }
}

function nativeAuthentication(path:string,body:string):Promise<Response>{
  return new Promise((resolve,reject)=>{
    const id=crypto.randomUUID();
    const cleanup=()=>{window.clearTimeout(timer);window.removeEventListener('sgb-native-auth-response',receive);};
    const receive=(event:Event)=>{const result=(event as CustomEvent<{id:string;status:number;body:string}>).detail;
      if(result?.id!==id)return;cleanup();if(!result.status){reject(new Error('Network unavailable'));return;}
      resolve(new Response(result.status===204?null:result.body,{status:result.status,headers:{'content-type':'application/json'}}));};
    const timer=window.setTimeout(()=>{cleanup();reject(new Error('Authentication timeout'));},45_000);
    window.addEventListener('sgb-native-auth-response',receive);
    try{window.SGBAndroid!.requestAuthentication!(id,path,body);}catch(reason){cleanup();reject(reason);}
  });
}

function uploadResponse(path:string,init:OfflineTransportRequest):Promise<Response>{
  return new Promise((resolve,reject)=>{
    const xhr=new XMLHttpRequest();xhr.open(init.method??'POST',`${API_URL}${path}`);xhr.withCredentials=true;xhr.timeout=60_000;
    new Headers(init.headers).forEach((value,key)=>xhr.setRequestHeader(key,value));
    xhr.upload.onprogress=event=>{if(event.lengthComputable)init.onUploadProgress?.(event.loaded,event.total);};
    xhr.onload=()=>resolve(new Response(xhr.status===204?null:xhr.responseText,{status:xhr.status,headers:{'etag':xhr.getResponseHeader('etag')??''}}));
    xhr.onerror=xhr.ontimeout=()=>reject(new Error('Upload interrupted'));
    xhr.send(init.body as XMLHttpRequestBodyInit|null);
  });
}

async function networkRequest<T>(path: string, init: OfflineTransportRequest = {}, canRenew=true): Promise<OfflineTransportResponse<T>> {
  let response: Response;
  try {
    // Header names are case-insensitive. Sending both content-type and Content-Type
    // joins their values with a comma; express.json then ignores the JSON body.
    const headers = new Headers(init.headers);
    if (init.body && !headers.has('content-type')) headers.set('content-type', 'application/json');
    response = window.SGBAndroid?.requestAuthentication&&API_URL==='https://appsgb.onrender.com'
      &&['/auth/login','/auth/refresh','/auth/logout'].includes(path)
      ? await nativeAuthentication(path,typeof init.body==='string'?init.body:'')
      : init.onUploadProgress&&typeof XMLHttpRequest!=='undefined'?await uploadResponse(path,{...init,headers}):await fetch(`${API_URL}${path}`, {
      ...init,
      credentials: 'include',
      headers,
      signal:init.signal??AbortSignal.timeout(30_000),
    });
  } catch {
    throw new ApiRequestError(
      'No fue posible conectar con el servidor. Revisa tu conexión e inténtalo nuevamente.',
      0,
      'NETWORK_ERROR',
    );
  }

  if(response.status===401&&canRenew&&new Headers(init.headers).has('authorization')){
    const userId=offlineUserId();const failedToken=new Headers(init.headers).get('authorization');
    const renewed=lastRenewed?.user.id===userId&&failedToken!==`Bearer ${lastRenewed.accessToken}`?lastRenewed:await refreshSession();
    if(!userId||renewed.user.id!==userId||!updateOfflineAccessToken(userId,renewed.accessToken))
      throw new ApiRequestError('La sesión cambió. Vuelve a abrir el contenido.',401,'SESSION_CHANGED');
    window.dispatchEvent(new CustomEvent('sgb-v2-session-renewed',{detail:renewed}));
    const headers=new Headers(init.headers);headers.set('authorization',`Bearer ${renewed.accessToken}`);
    return networkRequest<T>(path,{...init,headers},false);
  }

  const etag=response.headers.get('etag');
  if(response.status===304)return {data:undefined as T,etag,notModified:true};
  const text = await response.text();
  let body:ApiEnvelope<T>|ApiErrorEnvelope|null=null;
  try{body=text?JSON.parse(text):null;}catch{
    if(response.ok)throw new ApiRequestError('El servidor devolvió una respuesta incompleta. Intenta actualizar nuevamente.',response.status,'INVALID_SERVER_RESPONSE');
  }
  if (!response.ok) {
    const failure = body as ApiErrorEnvelope | null;
    const fields=failure?.error?.fields;
    const details=failure?.error?.code==='VALIDATION_ERROR'&&fields?.length
      ? [...new Set(fields.slice(0,3).map(issue=>validationDetail(issue.path,issue.message)))].join('; ')
      : '';
    throw new ApiRequestError(
      details || failure?.error?.message || 'No fue posible completar la solicitud.',
      response.status,
      failure?.error?.code || 'REQUEST_FAILED',
      response.status===429?Date.now()+Math.max(1,Number(failure?.error?.retryAfterSeconds)||Number(response.headers.get('retry-after'))||60)*1000:0,
    );
  }

  if (response.status === 204) return {data:undefined as T,etag,notModified:false};
  return {data:(body as ApiEnvelope<T>).data,etag,notModified:false};
}

async function request<T>(path:string,init:RequestInit={}):Promise<T>{
  try{return await offlineRequest<T>(path,init,networkRequest);}
  catch(error){
    if(error instanceof OfflineUnavailableError)throw new ApiRequestError(error.message,error.status,error.code);
    throw error;
  }
}

export async function login(email: string, password: string, deviceId: string) {
  lastRenewed=null;
  const payload=await request<SessionPayload>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password, deviceId, deviceName: 'Navegador web' }),
  });
  lastRenewed=payload;return payload;
}

export function register(input: {
  displayName: string;
  propertyName?: string;
  propertyInformation?:PropertyInformation;
  email: string;
  password: string;
  invitationToken?: string;
}) {
  return request<RegistrationResult>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function getInvitationPreview(token: string) {
  return request<InvitationPreview>(`/invitations/preview/${encodeURIComponent(token)}`);
}

export function acceptInvitation(accessToken: string, token: string) {
  return request<{ propertyId: string; propertyName: string; membershipId: string; roleId: string }>(
    '/invitations/accept', {
      method: 'POST', headers: { authorization: `Bearer ${accessToken}` }, body: JSON.stringify({ token }),
    },
  );
}

export function verifyEmail(token: string) {
  return request<{ verified: true }>('/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
}

export function resendVerification(email: string) {
  return request<{ accepted: true; verificationToken?: string }>('/auth/resend-verification', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function requestPasswordReset(email:string){
  return request<{accepted:true}>('/auth/forgot-password',{
    method:'POST',body:JSON.stringify({email}),
  });
}
export function resetPassword(token:string,password:string){
  return request<{reset:true}>('/auth/reset-password',{
    method:'POST',body:JSON.stringify({token,password}),
  });
}

let refreshInFlight:Promise<SessionPayload>|null=null;
let lastRenewed:SessionPayload|null=null;
let refreshBlocked:ApiRequestError|null=null;
export function refreshSession():Promise<SessionPayload> {
  if(refreshBlocked&&Date.now()<refreshBlocked.retryAt)return Promise.reject(refreshBlocked);
  if(!refreshInFlight)refreshInFlight=request<SessionPayload>('/auth/refresh',{method:'POST'}).then(payload=>{
    refreshBlocked=null;lastRenewed=payload;return payload;
  }).catch(reason=>{if(reason instanceof ApiRequestError&&reason.status===429)refreshBlocked=reason;throw reason;}).finally(()=>{refreshInFlight=null;});
  return refreshInFlight;
}

export function getSessionOverview(accessToken: string) {
  return request<SessionOverview>('/auth/me', {
    headers: { authorization: `Bearer ${accessToken}` },
  });
}

export function changeContext(accessToken: string, propertyId: string, roleId: string) {
  return request<{ propertyId: string; roleId: string }>('/auth/context', {
    method: 'POST',
    headers: { authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ propertyId, roleId }),
  });
}

export async function logout(accessToken: string | null) {
  lastRenewed=null;
  await request<never>('/auth/logout', {
    method: 'POST',
    headers: accessToken ? { authorization: `Bearer ${accessToken}` } : {},
  });
}

const bearer = (accessToken: string) => ({ authorization: `Bearer ${accessToken}` });

export function getPropertyTeam(accessToken: string) {
  return request<PropertyTeam>('/property-team', { headers: bearer(accessToken) });
}

export function getPropertySettings(accessToken: string) {
  return request<PropertySettings>('/property-settings', { headers: bearer(accessToken) });
}

export function getCatalogReference(accessToken: string) {
  return request<CatalogReference>('/catalogs/reference', { headers: bearer(accessToken) });
}

export type AnimalFilters = Partial<Record<'sex'|'status'|'groupId'|'locationId'|'ownerId'|
  'breedId'|'colorId'|'brandId'|'birthFrom'|'birthTo',string>>;
export function getAnimals(accessToken: string, page = 1, search = '',classification='',
  filters:AnimalFilters={}) {
  const query = new URLSearchParams({ page: String(page), search });
  if(classification)query.set('classification',classification);
  for(const [key,value] of Object.entries(filters))if(value)query.set(key,value);
  return request<AnimalList>(`/animals?${query}`, { headers: bearer(accessToken) });
}
export interface WeighingRecord {
  id:string;animalId:string;animalName:string;earTagCode:string|null;
  weighedOn:string;weight:number;unitCode:'KILOGRAM'|'POUND';weightKg:number;
  method:string|null;notes:string|null;version:number;voidedAt:string|null;createdAt:string;
}
export interface AnimalStatusEvent {
  id:string;animalId:string;animalName:string;earTagCode:string|null;
  fromStatus:string;toStatus:string;action:'REPORT_MISSING'|'MARK_FOUND'|'RECORD_DEATH'|'RECORD_EXIT';
  reason:string|null;exitReasonCode:string|null;occurredAt:string;createdAt:string;
  registeredBy:string;
}
export interface CommerceLine {id:string;animalId:string|null;animalName:string|null;productId:string|null;
  productName:string|null;quantity:number;unit:string;unitPrice:number;
  animalEffect:string|null}
export interface CommerceRecord {id:string;kind:'SALE'|'PURCHASE';tradedOn:string;buyerId:string|null;
  counterpartyName:string;counterpartyContact:string|null;destination:string|null;
  currency:'USD';notes:string|null;total:number;status:'ACTIVE'|'CANCELLED';
  cancellationReason:string|null;createdAt:string;registeredBy:string;lines:CommerceLine[]}
export interface CommerceInput {kind:'SALE'|'PURCHASE';tradedOn:string;buyerId?:string;
  counterpartyName?:string;
  counterpartyContact:string|null;destination:string|null;notes:string|null;
  lines:Array<{animalId?:string;productId?:string;productName?:string;quantity:number;unit:string;
    unitPrice:number;animalEffect?:'KEEP_CURRENT_PROPERTY'|'EXIT_CURRENT_PROPERTY'}>}
export function getCommerce(token:string){return request<CommerceRecord[]>('/commerce',
  {headers:bearer(token)});}
export function getCommerceAnimals(token:string){return request<Array<{id:string;name:string;
  earTagCode:string|null;status:string}>>('/commerce/animals',{headers:bearer(token)});}
export function createCommerce(token:string,input:CommerceInput){
  return request<CommerceRecord>('/commerce',{method:'POST',headers:bearer(token),body:JSON.stringify(input)});
}
export interface AgendaItem {id:string;kind:'TASK'|'EVENT';activityType:string;title:string;
  instructions:string|null;scheduledAt:string;reminderAt:string|null;
  visibility:'PRIVATE'|'SELECTED'|'ALL';status:'PENDING'|'COMPLETED'|'CANCELLED';
  createdBy:string;createdAt:string;createdByName:string;myResponse:'PENDING'|'ACCEPTED'|'DECLINED'|null;
  users:Array<{id:string;name:string;response:string}>;
  animals:Array<{id:string;name:string;earTagCode:string|null}>}
export interface AgendaOptions {users:Array<{id:string;name:string}>;
  animals:Array<{id:string;name:string;earTagCode:string|null}>;
  tasks:boolean;events:boolean}
export type AgendaInput={kind:'TASK'|'EVENT';activityType:string;title:string;
  instructions:string|null;scheduledAt:string;reminderAt:string|null;
  visibility:'PRIVATE'|'SELECTED'|'ALL';userIds:string[];animalIds:string[]};
export function getAgenda(token:string){return request<AgendaItem[]>('/agenda',{headers:bearer(token)});}
export function getAgendaOptions(token:string){return request<AgendaOptions>('/agenda/options',
  {headers:bearer(token)});}
export function createAgenda(token:string,input:AgendaInput){return request<AgendaItem>('/agenda',
  {method:'POST',headers:bearer(token),body:JSON.stringify(input)});}
export function actOnAgenda(token:string,id:string,action:'ACCEPT'|'DECLINE'|'COMPLETE'|'CANCEL'){
  return request<AgendaItem>(`/agenda/${encodeURIComponent(id)}/action`,{
    method:'POST',headers:bearer(token),body:JSON.stringify({action})});
}
export interface FinanceAccount {id:string;name:string;kind:'CASH'|'BANK'|'WALLET'|'CREDIT_CARD'|'OTHER';
  openingBalance:number;balance:number;active:boolean;createdAt:string}
export interface FinanceMovement {id:string;kind:'INCOME'|'EXPENSE'|'TRANSFER';
  sourceAccountId:string|null;destinationAccountId:string|null;
  sourceAccountName:string|null;destinationAccountName:string|null;
  amount:number;occurredOn:string;category:string|null;concept:string;notes:string|null;
  cancelledAt:string|null;cancellationReason:string|null;createdAt:string}
export type FinanceScope='property'|'personal';
export function getFinanceAccounts(token:string,scope:FinanceScope){return request<FinanceAccount[]>(
  `/finances/${scope}/accounts`,{headers:bearer(token)});}
export function getFinanceMovements(token:string,scope:FinanceScope){return request<FinanceMovement[]>(
  `/finances/${scope}/movements`,{headers:bearer(token)});}
export function createFinanceAccount(token:string,scope:FinanceScope,input:{name:string;
  kind:FinanceAccount['kind'];openingBalance:number}){return request<FinanceAccount>(
    `/finances/${scope}/accounts`,{method:'POST',headers:bearer(token),body:JSON.stringify(input)});}
export function updateFinanceAccount(token:string,scope:FinanceScope,id:string,input:{name:string;
  kind:FinanceAccount['kind'];active:boolean}){return request<FinanceAccount>(
    `/finances/${scope}/accounts/${encodeURIComponent(id)}`,{
      method:'PATCH',headers:bearer(token),body:JSON.stringify(input)});}
export function createFinanceMovement(token:string,scope:FinanceScope,input:{
  kind:FinanceMovement['kind'];sourceAccountId:string|null;destinationAccountId:string|null;
  amount:number;occurredOn:string;category:string|null;concept:string;notes:string|null}){
  return request<FinanceMovement>(`/finances/${scope}/movements`,{
    method:'POST',headers:bearer(token),body:JSON.stringify(input)});}
export function cancelFinanceMovement(token:string,scope:FinanceScope,id:string,reason:string){
  return request<FinanceMovement>(`/finances/${scope}/movements/${encodeURIComponent(id)}/cancel`,{
    method:'POST',headers:bearer(token),body:JSON.stringify({reason})});}
export function cancelCommerce(token:string,id:string,reason:string){
  return request<CommerceRecord>(`/commerce/${encodeURIComponent(id)}/cancel`,{
    method:'POST',headers:bearer(token),body:JSON.stringify({reason})});
}
export interface AppNotification {id:string;kind:string;title:string;message:string;
  agendaItemId:string|null;externalTransferId?:string|null;propertyId:string;propertyName:string;
  readAt:string|null;createdAt:string}
export function getNotifications(token:string){return request<AppNotification[]>('/notifications',
  {headers:bearer(token)});}
export function readNotification(token:string,id:string){return request<{read:true}>(
  `/notifications/${encodeURIComponent(id)}/read`,{method:'POST',headers:bearer(token)});}
export function readAllNotifications(token:string){return request<{read:true}>(
  '/notifications/read-all',{method:'POST',headers:bearer(token)});}
export type AnimalStatusInput={animalId:string;action:AnimalStatusEvent['action'];
  reason:string|null;occurredAt:string;expectedVersion:number;exitReasonCode?:string};
export function getAnimalStatusEvents(token:string,animalId?:string){
  return request<AnimalStatusEvent[]>(`/animal-status${animalId?`?animalId=${encodeURIComponent(animalId)}`:''}`,
    {headers:bearer(token)});
}
export interface AnimalStatusOption {id:string;name:string;earTagCode:string|null;
  status:'ACTIVE'|'MISSING'|'INACTIVE';version:number}
export function getAnimalStatusOptions(token:string){
  return request<AnimalStatusOption[]>('/animal-status/options',{headers:bearer(token)});
}
export function createAnimalStatusEvent(token:string,input:AnimalStatusInput){
  return request<AnimalStatusEvent>('/animal-status',{
    method:'POST',headers:bearer(token),body:JSON.stringify(input)});
}
export interface AuditRecord {
  id:string;occurredAt:string;action:string;entityType:string;entityId:string|null;
  reason:string|null;beforeData:unknown;afterData:unknown;ipAddress:string|null;
  userAgent:string|null;actorName:string|null;
  actorDisplayName?:string|null;actorUserId?:string|null;superadminAccess?:boolean;
}
export interface AuditPage {items:AuditRecord[];page:number;hasMore:boolean}
export function getAudit(token:string,page=1,action=''){
  const query=new URLSearchParams({page:String(page)});if(action)query.set('action',action);
  return request<AuditPage>(`/audit?${query}`,{headers:bearer(token)});
}
export interface WeighingInput {
  animalId:string;weighedOn:string;weight:number;unitCode:'KILOGRAM'|'POUND';
  method:string|null;notes:string|null;expectedVersion?:number;
}
export function getWeighings(token:string,animalId?:string){
  const query=animalId?`?animalId=${encodeURIComponent(animalId)}`:'';
  return request<WeighingRecord[]>(`/weighings${query}`,{headers:bearer(token)});
}
export function getWeighingOptions(token:string){
  return request<Array<{id:string;name:string;earTagCode:string|null}>>('/weighings/options',
    {headers:bearer(token)});
}
export function createWeighing(token:string,input:WeighingInput){
  return request<WeighingRecord>('/weighings',{method:'POST',headers:bearer(token),body:JSON.stringify(input)});
}
export function updateWeighing(token:string,id:string,input:WeighingInput){
  return request<WeighingRecord>(`/weighings/${encodeURIComponent(id)}`,
    {method:'PUT',headers:bearer(token),body:JSON.stringify(input)});
}
export function voidWeighing(token:string,id:string,expectedVersion:number){
  return request<WeighingRecord>(`/weighings/${encodeURIComponent(id)}/void`,
    {method:'POST',headers:bearer(token),body:JSON.stringify({expectedVersion})});
}
export function getAnimalSummary(accessToken:string){return request<AnimalSummary>('/animals/summary',{
  headers:bearer(accessToken)});}
export function getAnimalClassificationPolicy(accessToken:string){
  return request<AnimalClassificationPolicy>('/animals/classification',{headers:bearer(accessToken)});
}
export function updateAnimalClassificationPolicy(accessToken:string,input:AnimalClassificationPolicy){
  return request<AnimalClassificationPolicy>('/animals/classification',{
    method:'PUT',headers:bearer(accessToken),body:JSON.stringify(input)});
}

export function getAnimal(accessToken: string, id: string) {
  return request<Animal>(`/animals/${encodeURIComponent(id)}`, { headers: bearer(accessToken) });
}

export function createAnimal(accessToken: string, input: {
  name: string; sex: Animal['sex']; speciesCode: 'BOVINE';
  groupId: string; mother?:ParentSelection;father?:ParentSelection;
  description?: string | null;
  earTagCode?: string; birthDate?: string; entryDate?: string;
  initialWeight?: number; initialWeightUnitCode?: string;
  breedId?: string | null; breedIds?: string[]; colorIds?: string[];
  brandIds?: string[];
  owners?: Array<{ partyId: string; percent: number; isPrimary: boolean }>;
}) {
  return request<Animal>('/animals', {
    method: 'POST', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}

export function updateAnimalDescription(accessToken: string, id: string, input: {
  description: string | null; expectedVersion: number;
}) {
  return request<Animal>(`/animals/${encodeURIComponent(id)}/description`, {
    method: 'PATCH', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}

export type AnimalDetailsInput=Pick<Animal,'name'|'description'|'sex'|'earTagCode'|'birthDate'|'entryDate'|'initialWeight'|'initialWeightUnitCode'>
  &{groupId:string;expectedVersion:number};
export function updateAnimalDetails(accessToken:string,id:string,input:AnimalDetailsInput){
  return request<Animal>(`/animals/${encodeURIComponent(id)}/details`,{
    method:'PATCH',headers:bearer(accessToken),body:JSON.stringify(input)});
}

export function listGroups(accessToken: string) {
  return request<LivestockGroup[]>('/groups', { headers: bearer(accessToken) });
}

export function createGroup(accessToken: string, input: {
  name: string; description: string | null;locationId:string;
}) {
  return request<LivestockGroup>('/groups', {
    method: 'POST', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}

export function updateGroup(accessToken: string, id: string, input: {
  name: string; description: string | null; expectedVersion: number;
}) {
  return request<LivestockGroup>(`/groups/${encodeURIComponent(id)}`, {
    method: 'PATCH', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}

export function setGroupState(accessToken: string, id: string, input: {
  active: boolean; expectedVersion: number;locationId?:string;
}) {
  return request<LivestockGroup>(`/groups/${encodeURIComponent(id)}/state`, {
    method: 'PATCH', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}

export function listLocations(accessToken: string) {
  return request<PhysicalLocation[]>('/locations', { headers: bearer(accessToken) });
}

export interface LocationInput {
  kind: 'PASTURE' | 'CORRAL'; name: string; description: string | null;
  area?: number | null; areaUnitCode?: string | null; pastureUse?: string | null;
  capacityEstimate?: number | null; waterAvailable?: boolean | null;
  lastRestDate?: string | null; floorMaterial?: string | null; covered?: boolean | null;
  grasses?: Array<{ name: string; catalogItemId?:string|null;percent?: number | null; area?: number | null;
    areaUnitCode?: string | null; sowingDate?: string | null; notes?: string | null }>;
}
export function createLocation(accessToken: string, input: LocationInput) {
  return request<PhysicalLocation>('/locations', {
    method: 'POST', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}

export function updateLocation(accessToken: string, id: string, input: LocationInput & { expectedVersion: number }) {
  return request<PhysicalLocation>(`/locations/${encodeURIComponent(id)}`, {
    method: 'PATCH', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}

export function updateAnimalCatalogs(accessToken: string, id: string, input: {
  breedIds: string[]; colorIds: string[]; expectedVersion: number;
}) {
  return request<Animal>(`/animals/${encodeURIComponent(id)}/catalogs`, {
    method: 'PATCH', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}

export function listOwners(accessToken: string) {
  return request<LivestockOwner[]>('/owners', { headers: bearer(accessToken) });
}
export function listAccountUsers(accessToken: string) {
  return request<Array<{ id: string; name: string }>>('/owners/users', { headers: bearer(accessToken) });
}
export function createOwner(accessToken: string, input:
  { kind: 'USER'; userId: string } | { kind: 'EXTERNAL_PERSON' | 'ORGANIZATION'; name: string }) {
  return request<LivestockOwner>('/owners', {
    method: 'POST', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}
export function updateBrandOwners(accessToken: string, id: string, ownerIds: string[]) {
  return request<{ ownerIds: string[] }>(`/animal-brands/${encodeURIComponent(id)}/owners`, {
    method: 'PUT', headers: bearer(accessToken), body: JSON.stringify({ ownerIds }),
  });
}
export function updateAnimalOwners(accessToken: string, id: string, input: {
  owners: Array<{ partyId: string; percent: number; isPrimary: boolean }>;
  expectedVersion: number;
}) {
  return request<Animal>(`/animals/${encodeURIComponent(id)}/owners`, {
    method: 'PUT', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}
export function listBrands(accessToken: string) {
  return request<LivestockBrand[]>('/animal-brands', { headers: bearer(accessToken) });
}

export function createBrand(accessToken: string, name: string, ownerIds: string[]) {
  return request<LivestockBrand>('/animal-brands', {
    method: 'POST', headers: bearer(accessToken), body: JSON.stringify({ name, ownerIds }),
  });
}

export function setBrandActive(accessToken: string, id: string, active: boolean) {
  return request<LivestockBrand>(`/animal-brands/${encodeURIComponent(id)}`, {
    method: 'PATCH', headers: bearer(accessToken), body: JSON.stringify({ active }),
  });
}

export function updateAnimalBrands(accessToken: string, id: string, input: {
  brandIds: string[]; expectedVersion: number;
}) {
  return request<Animal>(`/animals/${encodeURIComponent(id)}/brands`, {
    method: 'PATCH', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}

export type ParentSelection = { animalId: string } | { reportedName: string } | null;

export function updateAnimalParents(accessToken: string, id: string, input: {
  mother: ParentSelection; father: ParentSelection; expectedVersion: number;
}) {
  return request<Animal>(`/animals/${encodeURIComponent(id)}/parents`, {
    method: 'PATCH', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}

export function listCatalogItems(accessToken: string, code: EditableCatalogCode) {
  return request<CatalogItem[]>(`/catalogs/${code}/items`, { headers: bearer(accessToken) });
}

export function createCatalogItem(accessToken: string, code: EditableCatalogCode, name: string) {
  return request<CatalogItem>(`/catalogs/${code}/items`, {
    method: 'POST', headers: bearer(accessToken), body: JSON.stringify({ name,
      speciesCode:code==='BUYERS'||code==='SALE_PRODUCTS'?null:'BOVINE' }),
  });
}

export function setCatalogItemActive(accessToken: string, code: EditableCatalogCode, id: string, active: boolean) {
  return request<CatalogItem>(`/catalogs/${code}/items/${encodeURIComponent(id)}`, {
    method: 'PATCH', headers: bearer(accessToken), body: JSON.stringify({ active }),
  });
}
export function updateCatalogItem(accessToken:string,code:EditableCatalogCode,id:string,input:{name:string;active:boolean;expectedVersion:number}){
  return request<CatalogItem>(`/catalogs/${code}/items/${encodeURIComponent(id)}`,{method:'PATCH',headers:bearer(accessToken),body:JSON.stringify(input)});
}

export interface ReproductionHeat {
  id: string; cowId: string; cowName: string; bullId: string | null;
  startsOn: string; endsOn: string | null; isFalse: boolean;
  notes: string | null; cancelled: boolean; hasPregnancy?:boolean;
}
export interface ReproductionPregnancy {
  id: string; cowId: string; cowName: string; heatId: string | null;
  serviceId: string | null;
  fatherId: string | null; externalFather: string | null;
  conceptionMethod: string; confirmationMethod: string;
  conceptionOn?:string|null; confirmedOn: string; expectedBirthOn: string | null;
  gestationDays: number | null; status: 'CONFIRMED' | 'BORN' | 'LOST' | 'CANCELLED' | 'TRANSFERRED';
  notes: string | null;
}
export type OutcomeMode = 'TRACKED'|'DIRECT'|'HISTORICAL';
export interface ReproductionBirth {
  id: string; pregnancyId: string|null; entryMode?:OutcomeMode; motherId: string; motherName: string;
  occurredOn: string; liveCount: number; stillbornCount: number; notes: string | null;
  kind?:'NORMAL'|'ASSISTED'|'CAESAREAN'|'UNKNOWN';
  calves: Array<BirthCalfInput & {id:string}>;
}
export interface ReproductionLoss {
  approximateDate?:boolean; cause?:string|null; estimatedMonths?:number|null;
  id: string; pregnancyId: string|null; entryMode?:OutcomeMode; cowId: string; cowName: string;
  occurredOn: string; notes: string;
}
export interface ReproductionRecords {
  heats: ReproductionHeat[]; pregnancies: ReproductionPregnancy[];
  births: ReproductionBirth[]; losses: ReproductionLoss[];
  services: ReproductionService[];
  cycleBoundaries?:Array<{cowId:string;lastBirthOn:string|null;lastLossOn:string|null}>;
}
export interface ReproductionService {
  id: string; cowId: string; cowName: string; heatId: string | null;
  fatherId: string | null; externalFather: string | null;
  donorId: string | null; externalDonor: string | null;
  kind: 'INSEMINATION' | 'EMBRYO_TRANSFER'; occurredOn: string;
  materialCode: string | null; quality: string | null; technician: string | null;
  supplier: string | null; notes: string | null; cancelled: boolean; hasPregnancy: boolean;
}
export interface ReproductionCandidate { motherId?:string|null; hasBirth?:boolean; id: string; name: string; sex: Animal['sex'];birthDate?:string|null;activePregnancyId?:string|null }
export interface ReproductionSettings {
  enabledSections?:string[];
  accountId?:string;canManageRules?:boolean;
  daysAfterBirthHeat: number; daysAfterBirthPregnancy: number;
  daysAfterLossHeat: number; daysAfterLossPregnancy: number;
  minimumCowMonths: number; minimumBullMonths: number;
  allowSecondHeat: boolean; allowFalseHeatInPregnancy: boolean;
  useLastValidHeat: boolean;
  maxMilkingDays: number;
}
export function getReproductionSettings(accessToken: string) {
  return request<ReproductionSettings>('/reproduction/settings', { headers: bearer(accessToken) });
}
export function getAnimalParentRules(accessToken:string){
  return request<Pick<ReproductionSettings,'minimumCowMonths'|'minimumBullMonths'>>('/animals/parent-age-rules',{headers:bearer(accessToken)});
}
export function updateReproductionSettings(accessToken: string, input: ReproductionSettings) {
  return request<ReproductionSettings>('/reproduction/settings', {
    method: 'PUT', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}
export async function getReproduction(accessToken: string):Promise<ReproductionRecords> {
  const records=await request<Partial<ReproductionRecords>>('/reproduction', { headers: bearer(accessToken) });
  return {heats:records.heats??[],services:records.services??[],pregnancies:records.pregnancies??[],
    births:records.births??[],losses:records.losses??[],cycleBoundaries:records.cycleBoundaries??[]};
}
export async function getReproductionCandidates(accessToken: string,requiredAnimalId?:string) {
  const candidates=await request<ReproductionCandidate[]>('/reproduction/candidates', { headers: bearer(accessToken) });
  if(requiredAnimalId&&!candidates.some(row=>row.id===requiredAnimalId)){
    const animal=await getAnimal(accessToken,requiredAnimalId);
    if(animal.speciesCode==='BOVINE'&&animal.availabilityStatusCode==='ACTIVE')return [...candidates,animal];
  }
  return candidates;
}
export function createHeat(accessToken: string, input: {
  cowId: string; bullId?: string | null; startsOn: string; endsOn?: string | null;
  isFalse: boolean; notes?: string | null;
  trueHeatId?:string;
}) {
  return request<ReproductionHeat>('/reproduction/heats', {
    method: 'POST', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}
export function createService(accessToken: string, input: {
  cowId: string; heatId?: string | null; fatherId?: string | null;
  externalFather?: string | null; donorId?: string | null; externalDonor?: string | null;
  kind: 'INSEMINATION' | 'EMBRYO_TRANSFER'; occurredOn: string;
  materialCode?: string | null; quality?: string | null; technician?: string | null;
  supplier?: string | null; notes?: string | null;
}) {
  return request<ReproductionService>('/reproduction/services', {
    method: 'POST', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}
export function cancelService(accessToken: string, id: string) {
  return request<{ id: string; cancelled: boolean }>(`/reproduction/services/${encodeURIComponent(id)}/cancel`, {
    method: 'POST', headers: bearer(accessToken),
  });
}
export function createPregnancy(accessToken: string, input: {
  cowId: string; heatId?: string | null; fatherId?: string | null;
  serviceId?: string | null;useLastHeat?:boolean;
  externalFather?: string | null; conceptionMethod: string; confirmationMethod: string;
  confirmedOn: string; gestationDays?: number | null; notes?: string | null;
}) {
  return request<ReproductionPregnancy>('/reproduction/pregnancies', {
    method: 'POST', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}
export interface BirthCalfInput {name:string;sex:Animal['sex'];earTagCode?:string;description?:string|null;
  groupId:string;initialWeight?:number;initialWeightUnitCode?:string;breedIds?:string[];colorIds?:string[];
  owners?:Array<{partyId:string;percent:number;isPrimary:boolean}>;birthCondition?:'ALIVE'|'WEAK'|'UNKNOWN';}
export function recordBirth(accessToken: string, input: {
  pregnancyId?: string; cowId?:string; entryMode?:OutcomeMode; occurredOn: string;
  existingCalfIds?:string[];kind?:ReproductionBirth['kind'];calves:BirthCalfInput[];
  stillbornCount: number; notes?: string | null;
}) {
  return request<ReproductionBirth>('/reproduction/births', {
    method: 'POST', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}
export function recordLoss(accessToken: string, input: {
  approximateDate?:boolean; cause?:string|null; estimatedMonths?:number|null;
  pregnancyId?: string; cowId?:string; entryMode?:OutcomeMode; occurredOn: string; notes: string;
}) {
  return request<ReproductionLoss>('/reproduction/losses', {
    method: 'POST', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}
export function cancelPregnancy(accessToken: string, id: string) {
  return request<{ id: string; status: string }>(`/reproduction/pregnancies/${encodeURIComponent(id)}/cancel`, {
    method: 'POST', headers: bearer(accessToken),
  });
}
export function cancelHeat(accessToken: string, id: string) {
  return request<{ id: string; cancelled: boolean }>(`/reproduction/heats/${encodeURIComponent(id)}/cancel`, {
    method: 'POST', headers: bearer(accessToken),
  });
}

export interface MilkLactation {
  id:string; cowId:string; cowName:string; birthId:string; startedOn:string;
  endedOn:string|null; inMilking:boolean; notes:string|null;
}
export interface MilkRecord {
  id:string; cowId:string; cowName:string; lactationId:string|null;
  producedOn:string; shift:string; liters:number; source:string;
  externalReference:string|null; notes:string|null;
}
export interface TankRecord {
  id:string; producedOn:string; shift:string; liters:number; source:string;
  externalReference:string|null; notes:string|null;
}
export interface ProductionRecords {
  lactations:MilkLactation[]; milk:MilkRecord[]; tanks:TankRecord[];
  births:Array<{id:string;cowId:string;cowName:string;occurredOn:string}>;
  cows:Array<{id:string;name:string;inMilking:boolean;lactationId:string|null}>;
}
export function getProduction(accessToken:string) {
  return request<ProductionRecords>('/production',{headers:bearer(accessToken)});
}
export function createLactation(accessToken:string,input:{birthId:string;endedOn?:string|null;
  inMilking:boolean;notes?:string|null}) {
  return request<MilkLactation>('/production/lactations',{
    method:'POST',headers:bearer(accessToken),body:JSON.stringify(input),
  });
}
export function finishLactation(accessToken:string,id:string,endedOn:string) {
  return request<MilkLactation>(`/production/lactations/${encodeURIComponent(id)}/finish`,{
    method:'POST',headers:bearer(accessToken),body:JSON.stringify({endedOn}),
  });
}
export function setLactationMilking(accessToken:string,id:string,inMilking:boolean) {
  return request<MilkLactation>(`/production/lactations/${encodeURIComponent(id)}/milking`,{
    method:'PUT',headers:bearer(accessToken),body:JSON.stringify({inMilking}),
  });
}
export function setCowMilking(accessToken:string,id:string,inMilking:boolean) {
  return request<{cowId:string;inMilking:boolean}>(`/production/cows/${encodeURIComponent(id)}/milking`,{
    method:'PUT',headers:bearer(accessToken),body:JSON.stringify({inMilking}),
  });
}
export type MilkShift='MORNING'|'AFTERNOON'|'NIGHT'|'SINGLE';
export function recordMilk(accessToken:string,input:{cowId?:string;lactationId?:string;producedOn:string;
  shift:MilkShift;liters:number;source:'MANUAL'|'SENSOR';externalReference?:string|null;
  notes?:string|null}) {
  return request<MilkRecord>('/production/milk',{
    method:'POST',headers:bearer(accessToken),body:JSON.stringify(input),
  });
}
export function recordTank(accessToken:string,input:{producedOn:string;
  shift:MilkShift;liters:number;source:'MANUAL'|'SENSOR';externalReference?:string|null;
  notes?:string|null}) {
  return request<TankRecord>('/production/tanks',{
    method:'POST',headers:bearer(accessToken),body:JSON.stringify(input),
  });
}

export interface MovementRecord {
  id:string;kind:'UBICACION'|'GRUPO'|'PROPIEDAD'|'COMBINADO';
  selectionMode:'GRUPO'|'MANUAL';status:'BORRADOR'|'COMPLETADO'|'CANCELADO';version:number;
  sourcePropertyId:string;sourcePropertyName:string;destinationPropertyId:string;destinationPropertyName:string;
  sourceGroupId:string;sourceGroupName:string;destinationGroupId:string;destinationGroupName:string;
  sourceLocationId:string|null;sourceLocationName:string|null;
  destinationLocationId:string|null;destinationLocationName:string|null;
  movementOn:string;reason:string;notes:string|null;createdAt:string;
  appliedAt:string|null;cancelledAt:string|null;
  animals:Array<{id:string;name:string;sourceGroupId:string;sourceLocationId:string|null;
    destinationGroupId:string;destinationLocationId:string|null}>;
}
export interface MovementOptions {
  properties:Array<{id:string;name:string}>;
  groups:Array<{id:string;name:string;propertyId:string;locationId:string|null;locationName:string|null}>;
  locations:Array<{id:string;name:string;kind:'PASTURE'|'CORRAL';propertyId:string}>;
  animals:Array<{id:string;name:string;earTagCode:string|null;groupId:string|null;locationId:string|null}>;
}
export interface MovementInput {
  kind:MovementRecord['kind'];selectionMode:MovementRecord['selectionMode'];
  sourceGroupId:string;destinationPropertyId:string;destinationGroupId:string;
  destinationLocationId?:string|null;movementOn:string;reason:string;notes?:string|null;
  animalIds:string[];expectedVersion?:number;
}
export function getMovements(accessToken:string){
  return request<MovementRecord[]>('/movements',{headers:bearer(accessToken)});
}
export function getMovementOptions(accessToken:string){
  return request<MovementOptions>('/movements/options',{headers:bearer(accessToken)});
}
export function createMovement(accessToken:string,input:MovementInput){
  return request<MovementRecord>('/movements',{
    method:'POST',headers:bearer(accessToken),body:JSON.stringify(input),
  });
}
export function updateMovement(accessToken:string,id:string,input:MovementInput){
  return request<MovementRecord>(`/movements/${encodeURIComponent(id)}`,{
    method:'PUT',headers:bearer(accessToken),body:JSON.stringify(input),
  });
}
export function applyMovement(accessToken:string,id:string){
  return request<MovementRecord>(`/movements/${encodeURIComponent(id)}/apply`,{
    method:'POST',headers:bearer(accessToken),
  });
}
export function cancelMovement(accessToken:string,id:string){
  return request<MovementRecord>(`/movements/${encodeURIComponent(id)}/cancel`,{
    method:'POST',headers:bearer(accessToken),
  });
}

export interface HealthMedicine {
  id:string;version?:number;name:string;kind:'VACUNA'|'DESPARASITACION'|'ENFERMEDAD'|'OTRO';
  treatmentCatalogItemId?:string|null;
  activeIngredient:string|null;defaultUnitCode:string;suggestedDose:string|null;
  indications:string|null;withdrawalMilkDays:number;withdrawalMeatDays:number;active:boolean;
  administrationRoutes?:string[];
  doseAmount?:number|null;doseWeight?:number|null;doseWeightUnitCode?:'KILOGRAM'|'POUND'|null;
  doseClassificationRanges?:Array<{classificationCode:string;min:number;max:number}>;
}
export interface HealthOptions {
  animals:Array<{id:string;name:string;earTagCode:string|null;groupId:string|null;groupName:string|null;
    locationId:string|null;locationName:string|null;profilePhotoUrl:string|null;
    weightKg?:number|null;weightOn?:string|null;weightSource?:'WEIGHING'|'INITIAL';classificationCode?:string|null}>;
  groups:Array<{id:string;name:string}>;
  units:Array<{code:string;name:string;symbol:string}>;
  administrationRoutes?:CatalogItem[];
  classifications?:Array<{code:string;name:string}>;
}
export interface HealthAnimalInput {
  animalId:string;selected:boolean;dose:number;unitCode:string;notes?:string|null;conditionId?:string|null;
}
export interface HealthCondition {
  id:string;animalId:string;animalName:string;kind:string|null;detectedOn:string;
  description:string;status:'POR_RESOLVER'|'EN_TRATAMIENTO'|'RESUELTA';
  resolvedOn:string|null;version:number;treatmentCount:number;
}
export interface HealthConditionInput {
  animalId:string;kind:string;detectedOn:string;description:string;expectedVersion?:number;
}
export function getHealthConditions(accessToken:string){return request<HealthCondition[]>(
  '/health-records/conditions',{headers:bearer(accessToken)});}
export function createHealthCondition(accessToken:string,input:HealthConditionInput){
  return request<HealthCondition>('/health-records/conditions',{
    method:'POST',headers:{...bearer(accessToken),'Content-Type':'application/json'},body:JSON.stringify(input)});}
export function updateHealthCondition(accessToken:string,id:string,input:HealthConditionInput){
  return request<HealthCondition>(`/health-records/conditions/${encodeURIComponent(id)}`,{
    method:'PUT',headers:{...bearer(accessToken),'Content-Type':'application/json'},body:JSON.stringify(input)});}
export function resolveHealthCondition(accessToken:string,id:string,input:{resolvedOn:string;expectedVersion:number}){
  return request<HealthCondition>(`/health-records/conditions/${encodeURIComponent(id)}/resolve`,{
    method:'POST',headers:{...bearer(accessToken),'Content-Type':'application/json'},body:JSON.stringify(input)});}
export interface HealthCampaignInput {
  medicineId:string;administrationRoute:string;
  selectionMode:'TODOS'|'GRUPO'|'MANUAL';groupId?:string|null;appliedOn:string;
  responsible?:string|null;notes?:string|null;animals:HealthAnimalInput[];expectedVersion?:number;
}
export interface HealthCampaign extends Omit<HealthCampaignInput,'animals'> {
  id:string;medicineName:string;kind:HealthMedicine['kind'];groupName:string|null;
  status:'BORRADOR'|'COMPLETADO'|'CANCELADO';version:number;
  animals:Array<HealthAnimalInput&{name:string}>;createdAt:string;appliedAt:string|null;
  cancelledAt:string|null;activeIngredient?:string|null;withdrawalMilkDays?:number;withdrawalMeatDays?:number;
}
export function getHealthMedicines(accessToken:string){return request<HealthMedicine[]>(
  '/health-records/medicines',{headers:bearer(accessToken)});}
export function createHealthMedicine(accessToken:string,input:Omit<HealthMedicine,'id'|'active'>){
  // The dedicated endpoint prevents an older API from accepting and dropping the dose fields.
  return request<HealthMedicine>(input.doseClassificationRanges?.length?'/health-records/medicines/classification':'/health-records/medicines/structured',{
    method:'POST',headers:{...bearer(accessToken),'Content-Type':'application/json'},body:JSON.stringify(input)});}
export function getCatalogMedicines(accessToken:string){return request<HealthMedicine[]>(
  '/catalogs/medicines',{headers:bearer(accessToken)});}
export function createCatalogMedicine(accessToken:string,input:Omit<HealthMedicine,'id'|'active'>){
  return request<HealthMedicine>(input.doseClassificationRanges?.length?'/catalogs/medicines/classification':'/catalogs/medicines',{
    method:'POST',headers:{...bearer(accessToken),'Content-Type':'application/json'},body:JSON.stringify(input)});}
export function updateCatalogMedicine(accessToken:string,id:string,input:Omit<HealthMedicine,'id'|'active'|'version'>,active:boolean,expectedVersion:number){
  return request<HealthMedicine>(`/catalogs/medicines/${encodeURIComponent(id)}`,{method:'PATCH',headers:bearer(accessToken),
    body:JSON.stringify({medicine:input,active,expectedVersion})});
}
export function getHealthConditionTreatments(accessToken:string,id:string){return request<HealthCampaign[]>(
  `/health-records/conditions/${encodeURIComponent(id)}/treatments`,{headers:bearer(accessToken)});}
export function getHealthOptions(accessToken:string){return request<HealthOptions>(
  '/health-records/options',{headers:bearer(accessToken)});}
export function getHealthCampaigns(accessToken:string){return request<HealthCampaign[]>(
  '/health-records/campaigns',{headers:bearer(accessToken)});}
export function createHealthCampaign(accessToken:string,input:HealthCampaignInput){
  return request<HealthCampaign>('/health-records/campaigns',{
    method:'POST',headers:{...bearer(accessToken),'Content-Type':'application/json'},body:JSON.stringify(input)});}
export function updateHealthCampaign(accessToken:string,id:string,input:HealthCampaignInput){
  return request<HealthCampaign>(`/health-records/campaigns/${encodeURIComponent(id)}`,{
    method:'PUT',headers:{...bearer(accessToken),'Content-Type':'application/json'},body:JSON.stringify(input)});}
export function applyHealthCampaign(accessToken:string,id:string){
  return request<HealthCampaign>(`/health-records/campaigns/${encodeURIComponent(id)}/apply`,{
    method:'POST',headers:bearer(accessToken)});}
export function cancelHealthCampaign(accessToken:string,id:string){
  return request<HealthCampaign>(`/health-records/campaigns/${encodeURIComponent(id)}/cancel`,{
    method:'POST',headers:bearer(accessToken)});}

export interface CleaningProduct {id:string;version?:number;name:string;category:string|null;active:boolean;
  activeIngredient:string|null;formulatedBy:string|null;description:string|null}
export interface CleaningOptions {
  categories?:CatalogItem[];
  locations:Array<{id:string;name:string;areaValue:number|null;areaUnitCode:string|null}>;
  units:Array<{code:string;name:string;symbol:string}>;
}
export interface CleaningInput {
  locationId:string;startedOn:string;finishedOn?:string|null;
  activities:Array<'FUMIGACION'|'TALA_SELECTIVA'|'DESBROCE'|'OTRA'>;
  applicationUnit?:'TANQUES'|'BOMBADAS'|null;applicationCount?:number|null;
  tankCapacityLiters?:number|null;areaType:'TOTAL'|'PARCIAL';partialPercent?:number|null;
  notes?:string|null;
  products:Array<{productId:string;unitCode:string;quantityPerApplication:number;notes?:string|null}>;
  operators:Array<{name:string;function?:string|null;notes?:string|null}>;
  expectedVersion?:number;
}
export interface CleaningRecord extends CleaningInput {
  id:string;locationName:string;areaValue:number|null;areaUnitCode:string|null;
  status:'BORRADOR'|'COMPLETADO'|'CANCELADO';version:number;
  products:Array<CleaningInput['products'][number]&{productName:string;totalQuantity:number}>;
  createdAt:string;completedAt:string|null;cancelledAt:string|null;activeIngredient?:string|null;withdrawalMilkDays?:number;withdrawalMeatDays?:number;
}
export function getCleanings(accessToken:string){return request<CleaningRecord[]>(
  '/cleanings',{headers:bearer(accessToken)});}
export function getCleaningOptions(accessToken:string){return request<CleaningOptions>(
  '/cleanings/options',{headers:bearer(accessToken)});}
export function getCleaningProducts(accessToken:string,catalog=false){return request<CleaningProduct[]>(
  catalog?'/catalogs/products':'/cleanings/products',{headers:bearer(accessToken)});}
export function createCleaningProduct(accessToken:string,input:{name:string;category?:string|null;
  activeIngredient?:string|null;formulatedBy?:string|null;description?:string|null},catalog=false){
  return request<CleaningProduct>(catalog?'/catalogs/products':'/cleanings/products',{
    method:'POST',headers:{...bearer(accessToken),'Content-Type':'application/json'},body:JSON.stringify(input)});}
export function updateCleaningProduct(accessToken:string,id:string,input:Omit<CleaningProduct,'id'|'version'>&{expectedVersion:number},catalog=false){
  return request<CleaningProduct>(`${catalog?'/catalogs':'/cleanings'}/products/${encodeURIComponent(id)}`,{
    method:'PATCH',headers:bearer(accessToken),body:JSON.stringify(input)});
}
export function createCleaning(accessToken:string,input:CleaningInput){return request<CleaningRecord>(
  '/cleanings',{method:'POST',headers:{...bearer(accessToken),'Content-Type':'application/json'},
    body:JSON.stringify(input)});}
export function updateCleaning(accessToken:string,id:string,input:CleaningInput){
  return request<CleaningRecord>(`/cleanings/${encodeURIComponent(id)}`,{
    method:'PUT',headers:{...bearer(accessToken),'Content-Type':'application/json'},body:JSON.stringify(input)});}
export function applyCleaning(accessToken:string,id:string){return request<CleaningRecord>(
  `/cleanings/${encodeURIComponent(id)}/apply`,{method:'POST',headers:bearer(accessToken)});}
export function cancelCleaning(accessToken:string,id:string){return request<CleaningRecord>(
  `/cleanings/${encodeURIComponent(id)}/cancel`,{method:'POST',headers:bearer(accessToken)});}

export interface ActivityInput {
  kind:'HERRAJE'|'DESCORNE'|'OTRA';title:string;occurredOn:string;
  description?:string|null;brandId?:string|null;animalIds:string[];expectedVersion?:number;
}
export interface ActivityRecord extends Omit<ActivityInput,'animalIds'> {
  id:string;brandName:string|null;status:'BORRADOR'|'COMPLETADA'|'CANCELADA';
  version:number;animals:Array<{id:string;name:string;earTagCode:string|null}>;
  createdAt:string;appliedAt:string|null;cancelledAt:string|null;activeIngredient?:string|null;withdrawalMilkDays?:number;withdrawalMeatDays?:number;
}
export interface ActivityOptions {
  animals:Array<{id:string;name:string;earTagCode:string|null}>;
  brands:Array<{id:string;name:string}>;
}
export function getActivities(accessToken:string){return request<ActivityRecord[]>(
  '/activities',{headers:bearer(accessToken)});}
export function getActivityOptions(accessToken:string){return request<ActivityOptions>(
  '/activities/options',{headers:bearer(accessToken)});}
export function createActivity(accessToken:string,input:ActivityInput){return request<ActivityRecord>(
  '/activities',{method:'POST',headers:{...bearer(accessToken),'Content-Type':'application/json'},
    body:JSON.stringify(input)});}
export function updateActivity(accessToken:string,id:string,input:ActivityInput){
  return request<ActivityRecord>(`/activities/${encodeURIComponent(id)}`,{
    method:'PUT',headers:{...bearer(accessToken),'Content-Type':'application/json'},
    body:JSON.stringify(input)});}
export function applyActivity(accessToken:string,id:string){return request<ActivityRecord>(
  `/activities/${encodeURIComponent(id)}/apply`,{method:'POST',headers:bearer(accessToken)});}
export function cancelActivity(accessToken:string,id:string){return request<ActivityRecord>(
  `/activities/${encodeURIComponent(id)}/cancel`,{method:'POST',headers:bearer(accessToken)});}

export function createAccountProperty(accessToken: string, input: PropertyInformation) {
  return request<{ accountId: string; propertyId: string; roleId: string }>('/property-settings/properties', {
    method: 'POST', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}

export function createOwnAccount(accessToken: string, input: PropertyInformation) {
  return request<{ accountId: string; propertyId: string; roleId: string }>('/my-account', {
    method: 'POST', headers: bearer(accessToken), body: JSON.stringify(input),
  });
}

export function updatePropertyModule(accessToken: string, moduleCode: string, enabled: boolean) {
  return request<{ code: string; enabled: boolean }>(
    `/property-settings/modules/${encodeURIComponent(moduleCode)}`, {
      method: 'PUT', headers: bearer(accessToken), body: JSON.stringify({ enabled }),
    },
  );
}

export function createPropertyInvitation(accessToken: string, input: {
  email: string;
  roleIds: string[];
  jobTitle?: string;
  payAmount?: number | null;
  payFrequency?: 'HOURLY' | 'DAILY' | 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY' | 'OTHER' | null;
  employmentNotes?: string;
}) {
  return request<{ id: string; expiresAt: string; delivery: 'SENT' | 'UNAVAILABLE' | 'FAILED' }>(
    '/property-team/invitations', {
      method: 'POST', headers: bearer(accessToken), body: JSON.stringify(input),
    },
  );
}

export function revokePropertyInvitation(accessToken: string, invitationId: string) {
  return request<{ revoked: true }>(`/property-team/invitations/${invitationId}`, {
    method: 'DELETE', headers: bearer(accessToken),
  });
}

export function updateMembershipStatus(
  accessToken: string,
  membershipId: string,
  status: 'ACTIVE' | 'SUSPENDED' | 'ENDED',
) {
  return request<{ status: string }>(`/property-team/members/${membershipId}/status`, {
    method: 'PATCH', headers: bearer(accessToken), body: JSON.stringify({ status }),
  });
}

export function getPlatformOverview(accessToken: string,search='',page=1) {
  return request<PlatformOverview>(`/superadmin/overview?${new URLSearchParams({search,page:String(page)})}`, { headers: bearer(accessToken) });
}

export function beginPropertySupport(token:string,accountId:string,propertyId:string){
  return request<ActiveContext>('/superadmin/support-context',{method:'POST',headers:bearer(token),
    body:JSON.stringify({accountId,propertyId})});
}
export function endPropertySupport(token:string){
  return request<void>('/superadmin/support-context',{method:'DELETE',headers:bearer(token)});
}

export function getAdministrativeAccount(accessToken: string, accountId: string) {
  return request<AccountDetails>(`/superadmin/accounts/${accountId}`, { headers: bearer(accessToken) });
}

export function updateAdministrativeAccount(
  accessToken: string,
  accountId: string,
  input: { status?: AdministrativeAccountSummary['status']; maxProperties?: number },
) {
  return request<{ status: string; maxProperties: number }>(`/superadmin/accounts/${accountId}`, {
    method: 'PATCH',
    headers: bearer(accessToken),
    body: JSON.stringify(input),
  });
}

export function updateAdministrativeQuota(
  accessToken: string,
  accountId: string,
  quotaCode: string,
  limitValue: number | null,
) {
  return request(`/superadmin/accounts/${accountId}/quotas/${quotaCode}`, {
    method: 'PUT',
    headers: bearer(accessToken),
    body: JSON.stringify({ limitValue }),
  });
}

export function updateAdministrativeModule(
  accessToken: string,
  accountId: string,
  moduleCode: string,
  enabled: boolean,
) {
  return request(`/superadmin/accounts/${accountId}/modules/${moduleCode}`, {
    method: 'PUT',
    headers: bearer(accessToken),
    body: JSON.stringify({ enabled }),
  });
}

export type SystemCatalogCode='BREEDS'|'COLORS'|'GRASS_TYPES'|'HEALTH_CONDITION_TYPES'|
  'AGROCHEMICAL_CATEGORIES'|'MEDIA_TAGS'|'MOVEMENT_REASONS'|'TREATMENT_TYPES';
export interface SystemCatalogItem {id:string;catalogCode:SystemCatalogCode;name:string;
  itemCode:string|null;active:boolean;speciesCode:string|null;systemDefined:true}
export function getSystemCatalog(token:string,code:SystemCatalogCode){
  return request<SystemCatalogItem[]>(`/superadmin/catalogs/${code}/items`,{headers:bearer(token)});
}
export function createSystemCatalogItem(token:string,code:SystemCatalogCode,name:string){
  return request<SystemCatalogItem>(`/superadmin/catalogs/${code}/items`,{
    method:'POST',headers:bearer(token),body:JSON.stringify({name})});
}
export function updateSystemCatalogItem(token:string,code:SystemCatalogCode,id:string,
  input:{name?:string;active?:boolean}){
  return request<SystemCatalogItem>(`/superadmin/catalogs/${code}/items/${encodeURIComponent(id)}`,{
    method:'PATCH',headers:bearer(token),body:JSON.stringify(input)});
}

export interface MediaItem {
  id:string;storage_object_id:string;entity_type:string;entity_id:string;entity_name:string|null;
  relation_code:string;description:string|null;captured_on:string|null;
  tags:Array<{id:string;name:string}>;
  kind:'IMAGE'|'VIDEO';byteSize:number;created_at:string;url:string;thumbnailUrl:string|null;
  recordDetails?:{title:string;date:string;notes:string|null;lines:string[]}|null;
  recordType?:string|null;
}
export interface MediaUsage {storedBytes:number;reservedBytes:number;limitBytes:number}
export function getMedia(accessToken:string,entityType?:string,entityId?:string){
  const params=entityType&&entityId?`?${new URLSearchParams({entityType,entityId})}`:'';
  return request<MediaItem[]>(`/media${params}`,{
  headers:bearer(accessToken)});}
export function getMediaUsage(accessToken:string){return request<MediaUsage>('/media/usage',{
  headers:bearer(accessToken)});}
export function deleteMedia(accessToken:string,id:string){return request<void>(`/media/${id}`,{
  method:'DELETE',headers:bearer(accessToken)});}
export function deleteMediaObject(accessToken:string,id:string){return request<{deletedFromProvider:boolean}>(
  `/media/objects/${id}`,{method:'DELETE',headers:bearer(accessToken)});}
export interface MediaDetailsInput {
  capturedOn:string|null;description:string|null;tagIds:string[];
  animalIds:string[];expectedAttachmentIds:string[];
}
export function updateMediaDetails(accessToken:string,id:string,input:MediaDetailsInput){
  return request<{attachmentIds:string[]}>(`/media/objects/${encodeURIComponent(id)}`,{
    method:'PATCH',headers:bearer(accessToken),body:JSON.stringify(input)});
}
export async function uploadMedia(accessToken:string,input:{file:File;animalIds?:string[];
  entityType?:string;entityId?:string;relationCode?:'GENERAL'|'PROFILE'|'COVER';
  tagIds?:string[];description?:string;capturedOn?:string}){
  const {file}=input;const first=input.animalIds?.[0];
  const params=new URLSearchParams({entityType:input.entityType??'ANIMAL',
    entityId:input.entityId??first??'',relationCode:input.relationCode??'GENERAL'});
  if(input.animalIds?.length)params.set('animalIds',input.animalIds.join(','));
  if(input.tagIds?.length)params.set('tagIds',input.tagIds.join(','));
  if(input.description)params.set('description',input.description);
  if(input.capturedOn)params.set('capturedOn',input.capturedOn);
  return request<{id:string;attachmentIds:string[]}>(`/media?${params}`,{
    method:'POST',headers:{authorization:`Bearer ${accessToken}`,
      'content-type':file.type||'application/octet-stream',
      'x-media-kind':file.type.startsWith('video/')?'VIDEO':'IMAGE'},body:file});
}

export function updatePropertyInformation(token:string,input:PropertyInformation){return request<PropertyInformation>('/property-settings/information',{method:'PATCH',headers:bearer(token),body:JSON.stringify(input)});}

export function finishHeat(token:string,id:string,endsOn:string){return request<{id:string;endsOn:string}>(
  `/reproduction/heats/${encodeURIComponent(id)}/finish`,{method:'POST',headers:bearer(token),body:JSON.stringify({endsOn})});}

export interface PreviousAnimalEvent {id:string;module:string;title:string;date:string;notes:string|null;lines:string[];sourcePropertyName:string}
export interface ReceivedAnimalHistory {sourcePropertyName:string;receivedAt:string;sourceProfile:Animal;history:PreviousAnimalEvent[]}
export type ExternalTransferVisibility='HIDDEN'|'COLLABORATORS'|'PUBLIC';
export interface ExternalTransferSettings {enabled:boolean;canManage:boolean;canRequest:boolean;canManageVisibility:boolean;
 visibility:ExternalTransferVisibility;visibleUntil:string|null;effectiveVisibility:ExternalTransferVisibility}
export interface ExternalTransferDestination {id:string;name:string;ownerName:string}
export interface ExternalTransfer {id:string;status:'PENDING'|'ACCEPTED'|'REJECTED'|'CANCELLED';version:number;
 sourcePropertyId:string;sourcePropertyName:string;destinationPropertyId:string;destinationPropertyName:string;
 movementOn:string;reason:string;notes:string|null;decisionReason:string|null;
 animals:Array<{sourceAnimalId:string;destinationAnimalId:string|null;profile:Animal|null;history:PreviousAnimalEvent[];
 media:MediaItem[];processes:{pregnancy:boolean;conditions:number;milking:boolean}}>}
export function getExternalTransferSettings(token:string){return request<ExternalTransferSettings>('/external-transfers/settings',{headers:bearer(token)});}
export function setExternalTransferSettings(token:string,enabled:boolean){return request<ExternalTransferSettings>('/external-transfers/settings',{method:'PATCH',headers:bearer(token),body:JSON.stringify({enabled})});}
export function setExternalTransferVisibility(token:string,input:{visibility:ExternalTransferVisibility;durationDays:number|null}){
 return request<ExternalTransferSettings>('/external-transfers/visibility',{method:'PATCH',headers:bearer(token),body:JSON.stringify(input)});}
export function getExternalTransfers(token:string){return request<ExternalTransfer[]>('/external-transfers',{headers:bearer(token)});}
export function lookupExternalDestination(token:string,email:string){return request<ExternalTransferDestination[]>('/external-transfers/lookup',{method:'POST',headers:bearer(token),body:JSON.stringify({email})});}
export function createExternalTransfer(token:string,input:{destinationPropertyId:string;animalIds:string[];movementOn:string;reason:string;notes:string|null}){
 return request<ExternalTransfer>('/external-transfers',{method:'POST',headers:bearer(token),body:JSON.stringify(input)});}
export function respondExternalTransfer(token:string,id:string,action:'accept'|'reject'|'cancel'|'refresh',input:{expectedVersion:number;groupId?:string;reason?:string;earTags?:Array<{animalId:string;earTagCode:string|null}>}){
 return request<ExternalTransfer>(`/external-transfers/${encodeURIComponent(id)}/${action}`,{method:'POST',headers:bearer(token),body:JSON.stringify(input)});}
export function getReceivedAnimalHistory(token:string,id:string){return request<ReceivedAnimalHistory|null>(`/animals/${encodeURIComponent(id)}/received-history`,{headers:bearer(token)});}
