import type { CommunityAddon, PublishResponse, AddonDetails } from '../src/community/contract';
import { runChecks, toCheckResponse, type CheckedAddon } from './checks';
import { listingFields } from './listing';
import { parseDetails, parseReport, tokenOf } from './details';
import { isoAt, submissionsConfig, type Deps } from './env';
import { Fail } from './errors';
import { bearerToken, clientIp, clientNetwork, json, noContent, readJsonObject } from './http';
import {
  addReport,
  deleteAddon,
  findById,
  insertAddon,
  isUniqueViolation,
  findConflicts,
  publishCounts,
  toCommunityAddon,
  updateDetails,
  type AddonRow,
} from './repo';
import { newManageKey, safeEqual, sha256Hex, verifyTurnstile, visitorKey } from './security';

const DAY_MS = 24 * 60 * 60 * 1000;
export const PER_VISITOR_PER_DAY = 5;
export const TOTAL_PER_DAY = 100;
export const REPORTS_TO_HIDE = 3;

export const configured = (deps: Deps) => {
  const config = submissionsConfig(deps.env);
  if (!config) throw new Fail('SUBMISSIONS_DISABLED');
  return config;
};

const selfHostOf = (request: Request): string => new URL(request.url).hostname;

function detailColumns(details: AddonDetails, license: string) {
  return {
    author: details.author,
    license,
    description_es: details.description.es ?? null,
    description_en: details.description.en ?? null,
    category: details.category,
    languages: JSON.stringify(details.languages),
  };
}

export async function check(deps: Deps, request: Request): Promise<Response> {
  const { db } = configured(deps);
  const body = await readJsonObject(request);
  if (typeof body.url !== 'string') throw new Fail('URL_INVALID', 'url is required');
  const checked = await runChecks(deps, db, body.url, selfHostOf(request));
  return json(toCheckResponse(checked));
}

function rowFor(
  checked: CheckedAddon,
  details: AddonDetails,
  extra: { visitor: string; manageKeyHash: string; nowIso: string },
): AddonRow {
  const { manifest } = checked;
  const listed = listingFields(manifest, checked.installUrl);
  return {
    id: manifest.id,
    name: manifest.name,
    version: manifest.version,
    ...detailColumns(details, listed.license ?? (details.license as string)),
    license_locked: listed.license ? 1 : 0,
    install_url: checked.installUrl,
    resources: listed.resources,
    catalog_names: listed.catalogNames,
    configuration_required: listed.configurationRequired,
    configure_url: listed.configureUrl,
    status: 'visible',
    manage_key_hash: extra.manageKeyHash,
    visitor_key: extra.visitor,
    published_at: extra.nowIso,
    updated_at: extra.nowIso,
    last_checked_at: extra.nowIso,
    failing_since: null,
    reviewed_at: null,
  };
}

export async function publish(deps: Deps, request: Request): Promise<Response> {
  const { db, secret } = configured(deps);
  const body = await readJsonObject(request);
  if (typeof body.url !== 'string') throw new Fail('URL_INVALID', 'url is required');
  if (body.acceptedResponsibility !== true) {
    throw new Fail('FIELDS_INVALID', 'acceptedResponsibility must be true', []);
  }
  const rawDetails = body.details;
  parseDetails(rawDetails, true);
  const ip = clientIp(request);
  await verifyTurnstile(deps, secret, tokenOf(body), ip);

  const nowMs = deps.now();
  const nowIso = isoAt(nowMs);
  const visitor = await visitorKey(clientNetwork(request), secret);
  const counts = await publishCounts(db, visitor, isoAt(nowMs - DAY_MS));
  if (counts.mine >= PER_VISITOR_PER_DAY || counts.total >= TOTAL_PER_DAY) {
    throw new Fail('RATE_LIMITED');
  }

  const checked = await runChecks(deps, db, body.url, selfHostOf(request));
  const details = parseDetails(
    rawDetails,
    listingFields(checked.manifest, checked.installUrl).license !== null,
  );
  const manageKey = newManageKey();
  const row = rowFor(checked, details, {
    visitor,
    manageKeyHash: await sha256Hex(manageKey),
    nowIso,
  });
  try {
    await insertAddon(db, row, nowIso);
  } catch (err) {
    if (!isUniqueViolation(err)) throw err;
    const { byId, byUrl } = await findConflicts(db, row.id, row.install_url);
    if (byId) throw new Fail(byId.status === 'removed' ? 'REMOVED' : 'ID_TAKEN');
    throw new Fail(byUrl?.status === 'removed' ? 'REMOVED' : 'URL_TAKEN');
  }
  const response: PublishResponse = { addon: toCommunityAddon(row), manageKey };
  return json(response, 201);
}

async function authorize(deps: Deps, request: Request, id: string): Promise<AddonRow> {
  const { db } = configured(deps);
  const row = await findById(db, id);
  if (!row || row.status === 'removed' || row.status === 'hidden') throw new Fail('NOT_FOUND');
  const token = bearerToken(request);
  if (!token || !safeEqual(await sha256Hex(token), row.manage_key_hash)) {
    throw new Fail('MANAGE_KEY_INVALID');
  }
  return row;
}

export async function update(deps: Deps, request: Request, id: string): Promise<Response> {
  const row = await authorize(deps, request, id);
  const body = await readJsonObject(request);
  const details = parseDetails(body.details, row.license_locked === 1);
  const license = row.license_locked === 1 ? row.license : (details.license as string);
  const nowIso = isoAt(deps.now());
  const columns = detailColumns(details, license);
  await updateDetails(configured(deps).db, id, columns, nowIso);
  const addon: CommunityAddon = toCommunityAddon({ ...row, ...columns, updated_at: nowIso });
  return json({ addon });
}

export async function remove(deps: Deps, request: Request, id: string): Promise<Response> {
  await authorize(deps, request, id);
  await deleteAddon(configured(deps).db, id);
  return noContent();
}

export async function report(deps: Deps, request: Request, id: string): Promise<Response> {
  const { db, secret } = configured(deps);
  const input = parseReport(await readJsonObject(request));
  const ip = clientIp(request);
  await verifyTurnstile(deps, secret, input.token, ip);
  const row = await findById(db, id);
  if (!row || row.status === 'removed' || row.status === 'hidden') throw new Fail('NOT_FOUND');
  const visitor = await visitorKey(clientNetwork(request), secret);
  await addReport(
    db,
    row,
    { visitor, reason: input.reason, note: input.note },
    isoAt(deps.now()),
    REPORTS_TO_HIDE,
  );
  return json({}, 202);
}
