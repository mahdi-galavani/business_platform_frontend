import { existsSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { catalog } from '../src/app/core/catalog.ts';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const projectDir = resolve(scriptDir, '..');
const candidates = [
  resolve(projectDir, '../business_platform_backend/src/main/java/com/weecan/platform'),
  resolve(projectDir, '../../backend/src/main/java/com/weecan/platform')
];
const root = candidates.find(path => existsSync(resolve(path, 'web/controller/AcademyController.java')));
if (!root) throw new Error('Could not locate the backend Java source tree.');
const controllers = ['AcademyController.java', 'InventoryController.java', 'OrderController.java',
  'PurchasingController.java', 'FinanceController.java', 'CrmController.java',
  'CmsController.java', 'LearningController.java', 'AssessmentController.java',
  'NotificationController.java'].map(file => 'web/controller/' + file);
const normalize = path => path.replace(/^\/api\/v1\/tenant/, '').replace(/\{[^}]+\}/g, '{}');
const mappings = [];
const records = new Map();
function splitFields(source) {
  let depth = 0, start = 0;
  const fields = [];
  for (let i = 0; i <= source.length; i++) {
    const c = source[i];
    if (c === '<') depth++;
    if (c === '>') depth--;
    if ((c === ',' && depth === 0) || i === source.length) {
      const field = source.slice(start, i).trim().match(/([\w]+)\s*$/)?.[1];
      if (field) fields.push(field);
      start = i + 1;
    }
  }
  return fields;
}
function collectRecords(file) {
  const source = readFileSync(resolve(root, file), 'utf8');
  const owner = file.split('/').at(-1).replace('.java', '');
  for (const match of source.matchAll(/public record\s+(\w+)\s*\(([\s\S]*?)\)\s*\{/g))
    records.set(owner + '.' + match[1], splitFields(match[2]));
}
const serviceFiles = {
  'web/controller/AcademyController.java': 'service/academy/AcademyService.java',
  'web/controller/InventoryController.java': 'service/commerce/InventoryService.java',
  'web/controller/OrderController.java': 'service/commerce/OrderService.java',
  'web/controller/PurchasingController.java': 'service/purchasing/PurchasingService.java',
  'web/controller/FinanceController.java': 'service/finance/FinanceService.java',
  'web/controller/CrmController.java': 'service/crm/CrmService.java',
  'web/controller/LearningController.java': 'service/lms/LearningService.java',
  'web/controller/AssessmentController.java': 'service/lms/AssessmentService.java',
  'web/controller/NotificationController.java': 'service/notifications/NotificationService.java'
};
for (const file of new Set([...controllers, ...Object.values(serviceFiles), 'service/commerce/OrderService.java', 'service/cms/CmsService.java']))
  collectRecords(file);
for (const file of controllers) {
  const source = readFileSync(resolve(root, file), 'utf8');
  const base = source.match(/@RequestMapping\("([^"]+)"\)/)?.[1] ?? '';
  const service = serviceFiles[file] ? readFileSync(resolve(root, serviceFiles[file]), 'utf8') : '';
  const resources = new Set([...service.matchAll(/case\s+((?:"[^"]+"\s*,?\s*)+)\s*->/g)]
    .flatMap(m => [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1])));
  for (const match of source.matchAll(/@(?:[\w.]+\.)?(Get|Post|Put|Delete|Patch)Mapping\(\s*(?:value\s*=\s*)?"([^"]+)"/g)) {
    const rest = source.slice(match.index + match[0].length);
    const signature = rest.slice(0, rest.search(/\)\s*\{/));
    const bodyType = signature.match(/@RequestBody\s+([\w.]+)/)?.[1];
    const owner = file.split('/').at(-1).replace('.java', '');
    const bodyKey = bodyType?.includes('.') ? bodyType : owner + '.' + bodyType;
    mappings.push({ method: match[1].toUpperCase(), path: normalize(base + match[2]), resources,
      bodyType, fields: records.get(bodyKey) });
  }
}
function matches(mapping, method, path) {
  if (mapping.method !== method) return false;
  const pattern = mapping.path.split('/'), actual = normalize(path).split('/');
  return pattern.length === actual.length && pattern.every((part, i) => {
    if (part !== '{}') return part === actual[i];
    if (i > 0 && pattern[i - 1] !== '{}' && actual[i] !== '{}' && mapping.resources.size)
      return mapping.resources.has(actual[i]);
    return true;
  });
}
const missing = [];
let checkedBodies = 0;
const unchecked = [];
for (const section of Object.values(catalog)) {
  for (const resource of section.resources) {
    for (const [method, path] of [['GET', resource.path], ...(resource.actions ?? []).map(a => [a.method, a.path])]) {
      if (!mappings.some(m => matches(m, method, path))) missing.push(section.title + ' — ' + method + ' ' + path);
    }
    for (const action of resource.actions ?? []) {
      const mapping = mappings.find(m => matches(m, action.method, action.path));
      if (!mapping) continue;
      const sent = action.fields.filter(f => !f.path).map(f => f.key);
      if (action.array) continue;
      if (mapping.fields) {
        checkedBodies++;
        const unknown = sent.filter(f => !mapping.fields.includes(f));
        const absent = mapping.fields.filter(f => !sent.includes(f));
        if (unknown.length || absent.length)
          missing.push(action.method + ' ' + action.path + ' — extra: ' + unknown.join(',') + ' missing: ' + absent.join(','));
      } else if (!mapping.bodyType && sent.length) {
        missing.push(action.method + ' ' + action.path + ' — unexpected body fields: ' + sent.join(','));
      } else if (mapping.bodyType) {
        unchecked.push(action.method + ' ' + action.path + ' (' + mapping.bodyType + ')');
      }
    }
  }
}
if (missing.length) {
  console.error('Business routes not found in Spring controllers:\n' + missing.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Business workspace routes match Spring controller mappings. DTO field sets checked: ' + checkedBodies);
  if (unchecked.length) console.log('DTOs requiring manual review:\n' + unchecked.join('\n'));
}
