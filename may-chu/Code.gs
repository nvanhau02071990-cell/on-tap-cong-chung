/**
 * Máy chủ ghi điểm cho trang "Ôn tập công chứng" (Google Apps Script gắn với 1 Google Sheet).
 * Trang tính "Dat": mỗi dòng là 1 bài thi đạt. Xóa dòng nào trong Sheet thì bảng xếp hạng bớt bài đó.
 */
const CAU_TOI_THIEU = 40;   // phải giống số trong index.html
const DIEM_DAT = {1: 0.5, 2: 0.7};
const SO_CAU_TOI_DA = {1: 3000, 2: 1500};
const COT = ['Thời gian', 'Tên', 'Bài', 'Đề mẫu', 'Đúng', 'Số câu', 'Mã bài', 'Mã máy'];

function doGet() { return tra_({ok: true, ds: xepHang_()}); }

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return tra_({ok: false, loi: 'Dữ liệu không đọc được'}); }
  const ten = String(d.ten || '').normalize('NFC').trim().replace(/\s+/g, ' ');
  const ma = String(d.ma || ''), may = String(d.may || ''), de = String(d.de || '');
  const b = Number(d.b), dung = Number(d.ok), tot = Number(d.tot);
  const hopLe = ten.length >= 2 && ten.length <= 30 && /^[\p{L}\p{M}\p{N} ._-]+$/u.test(ten) && /\p{L}/u.test(ten)
    && /^[a-z0-9]{8,40}$/.test(ma) && /^[a-z0-9]{8,40}$/.test(may) && (de === '' || /^[12]-\d{1,2}-\d{1,4}$/.test(de))
    && DIEM_DAT[b] && Number.isInteger(dung) && Number.isInteger(tot) && dung >= 0 && dung <= tot
    && tot >= CAU_TOI_THIEU && tot <= SO_CAU_TOI_DA[b] && dung / tot >= DIEM_DAT[b];
  if (!hopLe) return tra_({ok: true, tinh: false, ds: xepHang_()});   // không tính, nhưng không bắt trang gửi lại

  const khoa = LockService.getScriptLock();
  if (!khoa.tryLock(15000)) return tra_({ok: false, loi: 'Máy chủ đang bận'});
  try {
    const s = trang_(), v = s.getDataRange().getValues().slice(1), t = khoaTen_(ten), nay = Date.now();
    const trung = v.some(r => String(r[6]) === ma || (de && String(r[3]) === de && khoaTen_(r[1]) === t));
    // chống gửi dồn: mỗi máy tối đa 20 bài đạt trong 24 giờ
    const nhieu = v.filter(r => String(r[7]) === may && nay - new Date(r[0]).getTime() < 864e5).length >= 20;
    if (!trung && !nhieu) {
      const hang = s.getLastRow() + 1;
      s.getRange(hang, 2, 1, 7).setNumberFormats([['@', '0', '@', '0', '0', '@', '@']]);
      s.getRange(hang, 1, 1, 8).setValues([[new Date(), ten, b, de, dung, tot, ma, may]]);
      SpreadsheetApp.flush();
    }
    return tra_({ok: true, tinh: !trung && !nhieu, ds: xepHang_()});
  } finally { khoa.releaseLock(); }
}

function xepHang_() {
  const m = {};
  trang_().getDataRange().getValues().slice(1).forEach(r => {
    const k = khoaTen_(r[1]);
    if (!k) return;
    const x = m[k] = m[k] || {ten: String(r[1]), dat: 0, luc: 0};
    x.dat++;
    x.luc = Math.max(x.luc, new Date(r[0]).getTime() || 0);
  });
  // nhiều bài đạt hơn xếp trên; bằng nhau thì ai tới mốc đó trước xếp trên
  return Object.values(m).sort((a, b) => b.dat - a.dat || a.luc - b.luc).slice(0, 200).map(x => ({ten: x.ten, dat: x.dat}));
}

function khoaTen_(t) { return String(t).normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('vi'); }
function trang_() {
  const f = SpreadsheetApp.getActiveSpreadsheet();
  let s = f.getSheetByName('Dat');
  if (!s) { s = f.insertSheet('Dat'); s.appendRow(COT); s.setFrozenRows(1); }
  return s;
}
function tra_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
