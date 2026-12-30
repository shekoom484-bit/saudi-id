import { completeId, formatSaudiId, parseSaudiId } from '../dist/index.js';

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const input = $<HTMLInputElement>('id');
const status = $('status');
const facts = $('facts');
const arabic = (value: string | number) =>
  String(value).replace(/[0-9]/g, (digit) => String.fromCodePoint(0x0660 + Number(digit)));

const MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];

function render(): void {
  const info = parseSaudiId(input.value);
  if (!info.valid) {
    status.textContent = `غير صالح — ${info.reason ?? 'سبب غير معروف'}`;
    status.className = 'status bad';
    facts.innerHTML = '';
    return;
  }

  status.textContent = info.type === 'citizen' ? 'رقم هوية وطنية صالح' : 'رقم إقامة صالح';
  status.className = 'status ok';

  const items = [`<span class="fact">النوع: <b>${info.type === 'citizen' ? 'مواطن' : 'مقيم'}</b></span>`];
  items.push(`<span class="fact">بالصيغة: <b dir="ltr">${formatSaudiId(input.value)}</b></span>`);
  if (info.birthDate) {
    const { year, month, day } = info.birthDate;
    items.push(`<span class="fact">تاريخ الميلاد: <b>${arabic(day)} ${MONTHS[month - 1]} ${arabic(year)} هـ</b></span>`);
  } else {
    items.push('<span class="fact">تاريخ الميلاد غير مقروء</span>');
  }
  facts.innerHTML = items.join('');
}

$('sample').addEventListener('click', () => {
  const prefix = Math.random() < 0.5 ? '1' : '2';
  const year = String(Math.random() < 0.5 ? 50 + Math.floor(Math.random() * 45) : Math.floor(Math.random() * 30)).padStart(2, '0');
  const month = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0');
  const day = String(1 + Math.floor(Math.random() * 28)).padStart(2, '0');
  const serial = String(Math.floor(Math.random() * 100)).padStart(2, '0');
  input.value = completeId(prefix + year + month + day + serial);
  render();
});

input.addEventListener('input', render);
render();
