/**
 * Máy chủ ghi điểm cho trang "Ôn tập công chứng" (Google Apps Script gắn với 1 Google Sheet).
 * Trang tính "BaiDat": mỗi dòng là 1 lần thi đạt, được 1 điểm trên bảng xếp hạng của bài đó.
 * Bài 1 đạt khi đúng từ 50%, Bài 2 đạt khi đúng từ 70% số câu (Thông tư 17/2026/TT-BTP).
 * Xóa dòng nào trong trang tính thì bảng xếp hạng bớt điểm đó.
 */
const CAU_TOI_THIEU = 40;   // phải giống CAU_KY trong index.html
const DIEM_DAT = {1: 0.5, 2: 0.7};
const SO_CAU_TOI_DA = {1: 3500, 2: 1500};
const COT = ['Thời gian', 'Tên', 'Bài', 'Đề mẫu', 'Đúng', 'Số câu', 'Mã bài', 'Mã máy'];

function doGet() { return tra_({ok: true, ds: xepHang_()}); }

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return tra_({ok: false, loi: 'Dữ liệu không đọc được'}); }
  const ten = String(d.ten || '').normalize('NFC').trim().replace(/\s+/g, ' ');
  const ma = String(d.ma || ''), may = String(d.may || '');
  const de = String(d.de || ''), b = Number(d.b), dung = Number(d.ok), tot = Number(d.tot);
  const hopLe = ten.length >= 2 && ten.length <= 30 && /^[\p{L}\p{M}\p{N} ._-]+$/u.test(ten) && /\p{L}/u.test(ten)
    && /^[a-z0-9]{8,40}$/.test(ma) && /^[a-z0-9]{8,40}$/.test(may) && (b === 1 || b === 2)
    && (de === '' || new RegExp('^' + b + '-\\d{1,2}-' + tot + '$').test(de))
    && Number.isInteger(dung) && Number.isInteger(tot) && dung >= 0 && dung <= tot
    && tot >= CAU_TOI_THIEU && tot <= SO_CAU_TOI_DA[b] && dung / tot >= DIEM_DAT[b];
  if (!hopLe) return tra_({ok: true, tinh: false, ds: xepHang_()});   // không tính, nhưng không bắt trang gửi lại

  const khoa = LockService.getScriptLock();
  if (!khoa.tryLock(15000)) return tra_({ok: false, loi: 'Máy chủ đang bận'});
  try {
    const s = trang_(), v = s.getDataRange().getValues().slice(1), t = khoaTen_(ten), nay = Date.now();
    const trung = v.some(r => String(r[6]) === ma
      || (de && soDe_(r[3]) === soDe_(de) && khoaTen_(r[1]) === t));
    // chống gửi dồn: mỗi máy tối đa 30 lần đạt trong 24 giờ
    const nhieu = v.filter(r => String(r[7]) === may && nay - new Date(r[0]).getTime() < 864e5).length >= 30;
    if (!trung && !nhieu) {
      const hang = s.getLastRow() + 1;
      s.getRange(hang, 2, 1, 7).setNumberFormats([['@', '0', '@', '0', '0', '@', '@']]);
      s.getRange(hang, 1, 1, 8).setValues([[new Date(), ten, b, de, dung, tot, ma, may]]);
      SpreadsheetApp.flush();
    }
    return tra_({ok: true, tinh: !trung && !nhieu, ds: xepHang_()});
  } finally { khoa.releaseLock(); }
}

// Trả về {1: [{ten, dat}], 2: [{ten, dat}]}
function xepHang_() {
  const m = {1: {}, 2: {}};
  trang_().getDataRange().getValues().slice(1).forEach(r => {
    const k = khoaTen_(r[1]), bai = m[Number(r[2])];
    if (!k || !bai) return;
    const x = bai[k] = bai[k] || {ten: String(r[1]), dat: 0, luc: 0};
    x.dat++;
    x.luc = Math.max(x.luc, new Date(r[0]).getTime() || 0);
  });
  // nhiều điểm hơn xếp trên; bằng nhau thì ai tới số điểm đó trước xếp trên
  const xep = o => Object.values(o).sort((a, b) => b.dat - a.dat || a.luc - b.luc).slice(0, 200).map(x => ({ten: x.ten, dat: x.dat}));
  return {1: xep(m[1]), 2: xep(m[2])};
}

function soDe_(de) { return String(de).split('-').slice(0, 2).join('-'); }   // "1-3-40" -> "1-3": đổi số câu vẫn là đề 3
function khoaTen_(t) { return String(t).normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('vi'); }
function trang_() {
  const f = SpreadsheetApp.getActiveSpreadsheet();
  let s = f.getSheetByName('BaiDat');
  if (!s) { s = f.insertSheet('BaiDat'); s.appendRow(COT); s.setFrozenRows(1); }
  return s;
}
function tra_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
